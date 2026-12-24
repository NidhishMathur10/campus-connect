import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeComplaint } from "@/lib/ai/analyze";
import { AnalyzeRequestSchema, type AnalyzeResponse } from "@/lib/ai/complaint";
import { getCurrentProfile } from "@/lib/auth";
import { logModeration, deleteStoredPhoto } from "@/lib/moderation";
import { downloadComplaintPhoto } from "@/lib/photos";
import { openAnalysis, sealAnalysis } from "@/lib/tickets/verify";
import { textHash } from "@/lib/tickets/seal";

/** POST /api/ai/analyze — CLAUDE.md §6.1 analyzeComplaint for the signed-in student. */
export async function POST(request: Request) {
  const reply = (body: AnalyzeResponse, status = 200) => NextResponse.json(body, { status });

  const { userId, profile } = await getCurrentProfile();
  if (!userId || !profile) return reply({ ok: false, error: "Please log in again." }, 401);

  const parsed = AnalyzeRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return reply({ ok: false, error: z.prettifyError(parsed.error) }, 400);
  }
  const body = parsed.data;
  if (profile.role !== "student") {
    return reply({ ok: false, error: "Only students can report issues." }, 403);
  }

  // Only the first round looks at the photo; round 2 reuses that analysis.
  let photo: { base64: string; mimeType: string } | null = null;
  if (body.photoPath && !body.followUp) {
    if (!body.photoPath.startsWith(`${userId}/`)) {
      return reply({ ok: false, error: "That photo doesn't belong to you." }, 403);
    }
    photo = await downloadComplaintPhoto(body.photoPath);
    // Can't read the photo, so it can't be moderated: same as "AI unavailable" (the ticket is marked "Not moderated").
    if (!photo) return reply({ ok: false, error: "Our AI assistant couldn't read this right now." });
  }

  // Round 2 builds on round 1 as the server saw it, not as the browser reports it.
  const sealed = body.followUp ? openAnalysis(body.previousToken) : null;
  const prior =
    sealed &&
    sealed.uid === userId &&
    sealed.module === body.module &&
    sealed.text === textHash(body.text) &&
    sealed.photo === (body.photoPath ?? null)
      ? sealed
      : null;
  const followUp = body.followUp
    ? { questions: prior?.questions ?? body.followUp.questions, answer: body.followUp.answer }
    : null;

  const result = await analyzeComplaint({
    module: body.module,
    text: body.text,
    location: body.location,
    photo,
    followUp,
    previousPhotoAnalysis: prior ? prior.result.photo_analysis : (body.previousPhotoAnalysis ?? null),
  });

  if (!result.ok) {
    console.error("[api/ai/analyze]", result.error);
    // 200 on purpose: the UI treats this as "AI unavailable, continue manually".
    return reply({ ok: false, error: "Our AI assistant couldn't read this right now." });
  }

  // Moderation came back with the analysis (same Gemini call). Rejected photos are never kept.
  const analysis = result.data;
  const photoLevel = analysis.moderation.photo?.level;
  const photoRemoved = photoLevel === "block" || photoLevel === "privacy";
  if (photoRemoved) {
    analysis.photo_analysis = null; // never keep a description of a rejected photo
    if (body.photoPath) await deleteStoredPhoto(body.photoPath);
  }
  await logModeration(profile, body.module, analysis.moderation);

  // Only text that passed gets a token. A round 2 without a valid round 1 gets none either,
  // so createTicket checks it again.
  if (analysis.moderation.text.level === "allow" && (!followUp || prior)) {
    analysis.is_emergency ||= !!prior?.result.is_emergency;
    analysis.token = sealAnalysis(
      {
        uid: userId,
        module: body.module,
        text: body.text,
        answer: followUp?.answer ?? "",
        photo: photoRemoved ? null : (body.photoPath ?? null),
        contains_people: prior ? prior.contains_people : !!analysis.moderation.photo?.contains_people,
        questions: followUp ? followUp.questions : analysis.follow_up_questions,
      },
      analysis,
    );
  }

  return reply({ ok: true, analysis, photoRemoved });
}
