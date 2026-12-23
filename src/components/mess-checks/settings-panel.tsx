"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatClock, MEAL_LABELS, MEALS, MESS_LABELS, type Meal, type Timings } from "@/config/mess";
import { CHECKED_MESSES, dayLabel, MAX_MEMBERS, stageApplies, type CheckItem, type CheckSettings, type CheckStage } from "@/config/mess-checks";
import { PRIORITIES, type Priority } from "@/config/routing";
import { addCheckItem, addClosure, addMember, removeClosure, removeMember, retireCheckItem, saveBasics, saveStage } from "@/lib/mess-checks/actions";
import type { ActionResult } from "@/lib/tickets/actions";

export interface Member { user_id: string; full_name: string; roll_no: string; room: string | null }
export interface Closure { closed_date: string; reason: string | null }

const selectClass = "h-9 rounded-lg border border-input-border bg-input-bg px-2 text-sm text-text";
const card = "space-y-3 rounded-lg border border-border bg-surface p-4";

function useSave() {
  const [pending, start] = useTransition();
  const run = (action: () => Promise<ActionResult>, after?: () => void) =>
    start(async () => {
      const res = await action();
      if (!res.ok) return void toast.error(res.error);
      toast.success("Saved.");
      after?.();
    });
  return { pending, run };
}

/** "HH:MM" minus some minutes, as a clock time. */
function before(hhmm: string, minutes: number) {
  const [h, m] = hhmm.split(":").map(Number);
  const t = (((h * 60 + m - minutes) % 1440) + 1440) % 1440;
  return formatClock(`${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`);
}

function Members({ members }: { members: Member[] }) {
  const [roll, setRoll] = useState("");
  const { pending, run } = useSave();
  return (
    <section className={card}>
      <h2 className="font-extrabold text-text">Committee members ({members.length} of {MAX_MEMBERS})</h2>
      <ul className="divide-y divide-border">
        {members.map((m) => (
          <li key={m.user_id} className="flex items-center justify-between gap-2 py-2">
            <p className="text-sm font-bold text-text">{m.full_name} <span className="font-normal text-text-muted">{m.roll_no}{m.room ? ` · room ${m.room}` : ""}</span></p>
            <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => run(() => removeMember(m.user_id))}>Remove</Button>
          </li>
        ))}
        {!members.length && <li className="py-2 text-sm text-text-muted">Nobody yet. Checks start counting as soon as you add a member.</li>}
      </ul>
      {members.length < MAX_MEMBERS && (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => addMember(roll), () => setRoll("")); }}>
          <Input value={roll} onChange={(e) => setRoll(e.target.value)} placeholder="Student roll number" aria-label="Student roll number" inputMode="numeric" />
          <Button type="submit" disabled={pending || !roll.trim()}><Plus /> Add</Button>
        </form>
      )}
    </section>
  );
}

function Basics({ settings }: { settings: CheckSettings }) {
  const [mess, setMess] = useState(settings.mess);
  const [meals, setMeals] = useState<Meal[]>(settings.meals);
  const { pending, run } = useSave();
  return (
    <section className={card}>
      <h2 className="font-extrabold text-text">What gets checked</h2>
      {/* Nothing to choose while there is only one mess. */}
      {CHECKED_MESSES.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor="check-mess">Mess</Label>
          <select id="check-mess" className={selectClass} value={mess} onChange={(e) => setMess(e.target.value as typeof mess)}>
            {CHECKED_MESSES.map((m) => <option key={m} value={m}>{MESS_LABELS[m]}</option>)}
          </select>
        </div>
      )}
      <div className="flex flex-wrap gap-4">
        {MEALS.map((m) => (
          <label key={m} className="flex items-center gap-2 text-sm font-semibold text-text">
            <input type="checkbox" className="size-4 accent-primary" checked={meals.includes(m)} onChange={(e) => setMeals((x) => (e.target.checked ? [...x, m] : x.filter((y) => y !== m)))} />
            {MEAL_LABELS[m]}
          </label>
        ))}
      </div>
      <Button type="button" disabled={pending} onClick={() => run(() => saveBasics({ mess, meals }))}>Save</Button>
    </section>
  );
}

function Stage({ stage, items, meals, timings }: { stage: CheckStage; items: CheckItem[]; meals: Meal[]; timings: Timings }) {
  const [name, setName] = useState(stage.name);
  const [opens, setOpens] = useState(String(stage.opens_min_before));
  const [closes, setCloses] = useState(String(stage.closes_min_before));
  const [label, setLabel] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const { pending, run } = useSave();
  return (
    <section className={card}>
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1"><Label htmlFor={`${stage.id}-name`}>Stage name</Label><Input id={`${stage.id}-name`} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-1"><Label htmlFor={`${stage.id}-opens`}>Opens (min before)</Label><Input id={`${stage.id}-opens`} type="number" value={opens} onChange={(e) => setOpens(e.target.value)} /></div>
        <div className="space-y-1"><Label htmlFor={`${stage.id}-closes`}>Closes (min before)</Label><Input id={`${stage.id}-closes`} type="number" value={closes} onChange={(e) => setCloses(e.target.value)} /></div>
      </div>
      <p className="text-xs text-text-muted">
        {meals.filter((m) => stageApplies(m, stage.id)).map((m) => `${MEAL_LABELS[m]}: ${before(timings[m].start, Number(opens) || 0)} – ${before(timings[m].start, Number(closes) || 0)}`).join(" · ")}
      </p>
      <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(() => saveStage({ id: stage.id, name, opens: Number(opens), closes: Number(closes) }))}>Save timing</Button>
      <ul className="divide-y divide-border border-t border-border">
        {items.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-2 py-2">
            <p className="text-sm font-semibold text-text">{i.label} <span className="font-normal text-text-muted">· {i.priority}</span></p>
            <Button type="button" size="icon" variant="ghost" aria-label={`Remove ${i.label}`} disabled={pending} onClick={() => run(() => retireCheckItem(i.id))}><Trash2 /></Button>
          </li>
        ))}
      </ul>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); run(() => addCheckItem({ stageId: stage.id, label, priority }), () => setLabel("")); }}>
        <Input className="min-w-40 flex-1" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="New item" aria-label={`New item for ${stage.name}`} maxLength={80} />
        <select className={selectClass} value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Ticket priority if it fails">
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <Button type="submit" variant="outline" disabled={pending || label.trim().length < 3}><Plus /> Add</Button>
      </form>
    </section>
  );
}

function Closures({ closures, today }: { closures: Closure[]; today: string }) {
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const { pending, run } = useSave();
  return (
    <section className={card}>
      <h2 className="font-extrabold text-text">Mess closed days</h2>
      <p className="text-sm text-text-muted">Nothing counts as missed on these days.</p>
      <ul className="divide-y divide-border">
        {closures.map((c) => (
          <li key={c.closed_date} className="flex items-center justify-between gap-2 py-2">
            <p className="text-sm font-bold text-text">{dayLabel(c.closed_date)} <span className="font-normal text-text-muted">{c.reason}</span></p>
            <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => run(() => removeClosure(c.closed_date))}>Open again</Button>
          </li>
        ))}
      </ul>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); run(() => addClosure(date, reason), () => { setDate(""); setReason(""); }); }}>
        <Input className="w-40" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} aria-label="Closed date" />
        <Input className="min-w-40 flex-1" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" aria-label="Reason" maxLength={100} />
        <Button type="submit" variant="outline" disabled={pending || !date}>Mark closed</Button>
      </form>
    </section>
  );
}

/** Warden only. */
export function SettingsPanel(props: { settings: CheckSettings; stages: CheckStage[]; items: CheckItem[]; members: Member[]; closures: Closure[]; timings: Timings; today: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
      <div className="space-y-4">
        <Members members={props.members} />
        <Basics settings={props.settings} />
        <Closures closures={props.closures} today={props.today} />
      </div>
      <div className="space-y-4">
        {props.stages.map((s) => (
          <Stage key={s.id} stage={s} meals={props.settings.meals} timings={props.timings} items={props.items.filter((i) => i.stage_id === s.id && !i.retired_at)} />
        ))}
      </div>
    </div>
  );
}
