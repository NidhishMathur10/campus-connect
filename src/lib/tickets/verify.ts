import "server-only";
import { MODERATION_MESSAGES, type ModerationResult, type ModerationStatus } from "@/config/moderation";
import { getRoutingRule, HAZARD_WORDS, type Priority, type TicketModule } from "@/config/routing";
import { analyzeComplaint } from "@/lib/ai/analyze";
import type { ComplaintAnalysis, ComplaintLocation } from "@/lib/ai/complaint";
import { deleteStoredPhoto, logModeration } from "@/lib/moderation";
import { downloadComplaintPhoto } from "@/lib/photos";
import type { PhotoAnalysis, Profile } from "@/lib/types";
import { seal, textHash, unseal } from "./seal";

/** What the server itself concluded about one complaint (round 1 or 2 of the report chat). */
export interface SealedAnalysis {
  uid: string;
  module: TicketModule;
  text: string;
  /** Hash of the follow-up reply that was analysed ("" hashed = no reply). */
  answer: string;
  photo: string | null;
  contains_people: boolean;
  questions: string[];
  result: Pick<
    ComplaintAnalysis,
    | "language" | "english_text" | "title" | "summary" | "extracted_issue" | "category" | "priority"
    | "is_safety_hazard" | "is_emergency" | "confidence" | "reasons" | "photo_analysis" | "missing_fields" | "model"
  >;
}

export function sealAnalysis(
  meta: Omit<SealedAnalysis, "result" | "text" | "answer"> & { text: string; answer: string },
  a: ComplaintAnalysis,
): string {
  const data: SealedAnalysis = {
    ...meta,
    text: textHash(meta.text),
    answer: textHash(meta.answer),
    result: {
      language: a.language,
      english_text: a.english_text,
      title: a.title,
      summary: a.summary,
      extracted_issue: a.extracted_issue,
      category: a.category,
      priority: a.priority,
      is_safety_hazard: a.is_safety_hazard,
      is_emergency: a.is_emergency,
      confidence: a.confidence,
      reasons: a.reasons,
      photo_analysis: a.photo_analysis,
      missing_fields: a.missing_fields,
      model: a.model,
    },
  };
  return seal("analysis", data);
}

export const openAnalysis = (token: string | null | undefined) => unseal<SealedAnalysis>("analysis", token);

export interface Submission {
  module: TicketModule;
  original_text: string;
  /** The reply to the AI's follow-up questions ("" if none). */
  answer: string;
  /** Title as shown in the preview (students may edit it). */
  title: string;
  category: string;
  location: ComplaintLocation;
  photo_path: string | null;
  token: string | null;
}

export interface Verdict {
  moderation: ModerationStatus;
  language: string;
  english_text: string | null;
  title: string;
  summary: string;
  priority: Priority;
  is_safety_hazard: boolean;
  is_emergency: boolean;
  photo_path: string | null;
  photo_analysis: PhotoAnalysis | null;
  photo_has_people: boolean;
  /** Null when the AI was unavailable. */
  analysis: (SealedAnalysis["result"] & { questions: string[] }) | null;
}

export type Verification = { ok: true; verdict: Verdict } | { ok: false; error: string };

const DEVANAGARI = /[ऀ-ॿ]/;

/** The student's category may differ from the AI's: same rule as the preview card, from server facts only. */
function priorityFor(module: TicketModule, category: string, a: SealedAnalysis["result"] | null, hazard: boolean): Priority {
  const urgent = module === "security" ? !!a?.is_emergency : hazard;
  if (a && a.category === category && !(module === "security" && urgent)) return a.priority;
  return urgent ? "Urgent" : getRoutingRule(module, category).defaultPriority;
}

/** The friendly message for text the moderator refused. */
function refusal(m: ModerationResult["text"], language: string): string {
  const lang = language === "hi" ? "hi" : "en";
  const lead = m.level === "rephrase" ? MODERATION_MESSAGES.rephrase[lang] : MODERATION_MESSAGES.block[lang];
  return `${lead} ${m.reason}`.trim();
}

/**
 * CLAUDE.md §16: moderation and priority for a new ticket, decided on the server.
 * With a valid token the report chat's analysis is reused (no second AI call); anything that doesn't
 * match it (no token, changed text / reply / photo) is analysed again here. Never logs complaint text.
 */
export async function verifySubmission(
  profile: Pick<Profile, "id" | "roll_no">,
  s: Submission,
): Promise<Verification> {
  const sealed = openAnalysis(s.token);
  const trusted =
    sealed &&
    sealed.uid === profile.id &&
    sealed.module === s.module &&
    sealed.text === textHash(s.original_text) &&
    sealed.answer === textHash(s.answer) &&
    sealed.photo === s.photo_path
      ? sealed
      : null;

  if (trusted) {
    const a = trusted.result;
    let title = a.title || s.title;
    let hazard = a.is_safety_hazard;
    // A title the student typed over is new text, so it is moderated too. AI down = keep the AI's title.
    if (s.title !== a.title) {
      const check = await analyzeComplaint({ module: s.module, text: `${s.title}\n${s.original_text}`, location: s.location });
      if (check.ok) {
        const t = check.data.moderation.text;
        if (t.level !== "allow") {
          await logModeration(profile, s.module, check.data.moderation);
          return { ok: false, error: refusal(t, check.data.language) };
        }
        title = s.title;
        hazard ||= check.data.is_safety_hazard;
      }
    }
    return {
      ok: true,
      verdict: {
        moderation: "passed",
        language: a.language,
        english_text: a.english_text,
        title,
        summary: a.summary,
        priority: priorityFor(s.module, s.category, a, hazard),
        is_safety_hazard: hazard,
        is_emergency: a.is_emergency,
        photo_path: s.photo_path,
        photo_analysis: a.photo_analysis,
        photo_has_people: trusted.contains_people,
        analysis: { ...a, questions: trusted.questions },
      },
    };
  }

  // No usable token: do the same check the report chat does.
  const photo = s.photo_path ? await downloadComplaintPhoto(s.photo_path) : null;
  const photoPath = photo ? s.photo_path : null; // a photo that can't be read can't be checked, so it is left off
  const questions = s.answer ? ["Please add any missing details."] : [];
  const result = await analyzeComplaint({
    module: s.module,
    text: s.original_text,
    location: s.location,
    photo,
    followUp: s.answer ? { questions, answer: s.answer } : null,
  });
  const fullText = s.answer ? `${s.original_text}\nStudent added: ${s.answer}` : s.original_text;

  if (!result.ok) {
    console.error("[verifySubmission]", result.error);
    // AI unavailable: never trap a real issue. Staff see "Not moderated".
    const hazard = s.module !== "security" && HAZARD_WORDS.test(fullText);
    return {
      ok: true,
      verdict: {
        moderation: "unchecked",
        language: DEVANAGARI.test(s.original_text) ? "hi" : "en",
        english_text: null,
        title: s.title,
        summary: fullText,
        priority: priorityFor(s.module, s.category, null, hazard),
        is_safety_hazard: hazard,
        is_emergency: false,
        photo_path: photoPath,
        photo_analysis: null,
        // Unknown, so treat a safety photo as showing people (only arc / Dean see it).
        photo_has_people: s.module === "security" && !!photoPath,
        analysis: null,
      },
    };
  }

  const a = result.data;
  const rejectedPhoto = a.moderation.photo && a.moderation.photo.level !== "allow" ? a.moderation.photo : null;
  if (rejectedPhoto && photoPath) await deleteStoredPhoto(photoPath);
  await logModeration(profile, s.module, a.moderation);
  if (a.moderation.text.level !== "allow") return { ok: false, error: refusal(a.moderation.text, a.language) };
  if (rejectedPhoto) {
    return { ok: false, error: "Your photo couldn't be accepted and was removed. Edit the report and submit without it, or add another." };
  }

  return {
    ok: true,
    verdict: {
      moderation: "passed",
      language: a.language,
      english_text: a.english_text,
      title: a.title || s.title,
      summary: a.summary,
      priority: priorityFor(s.module, s.category, a, a.is_safety_hazard),
      is_safety_hazard: a.is_safety_hazard,
      is_emergency: a.is_emergency,
      photo_path: photoPath,
      photo_analysis: a.photo_analysis,
      photo_has_people: !!a.moderation.photo?.contains_people,
      analysis: { ...a, questions },
    },
  };
}
