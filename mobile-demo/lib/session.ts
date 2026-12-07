// Browser version of src/db/session.ts: the same functions, backed by the phone's storage instead of a
// database and a cookie. Keep it in step with the real file.

import { todayISO } from "@/core/time";
import { seedPatients } from "./seed";
import { STATE_VERSION, getState, setState, type StoredPatient, type StoredSession } from "./store";

export type SessionKind = "maya" | "self";

function newId() {
  try {
    return crypto.randomUUID();
  } catch {
    return Math.random().toString(36).slice(2);
  }
}

/** Seed data for a session. "self" starts with no patient of its own: onboarding creates it (DEMO-02). */
function seed(kind: SessionKind, today: string): StoredPatient[] {
  return seedPatients(today)
    .filter((p) => kind === "maya" || !p.isMain)
    .map((p) => ({ ...p, consentAt: p.consentAt?.toISOString() ?? null, sharedAt: p.sharedAt?.toISOString() ?? null }));
}

const toSession = (s: StoredSession) => ({ id: s.id, kind: s.kind, today: s.today, createdAt: new Date(s.createdAt) });

export async function createSession(kind: SessionKind) {
  const today = todayISO();
  const session: StoredSession = { id: newId(), kind, today, createdAt: new Date().toISOString() };
  setState({ v: STATE_VERSION, session, patients: seed(kind, today) });
  await logEvent(session.id, "session_started", { kind });
  return toSession(session);
}

/** The tester's session, or null if they haven't started one. */
export async function currentSession() {
  const s = getState().session;
  if (!s) return null;
  // A tester who started as themselves keeps a real diary, so their "today" is the real date.
  return toSession(s.kind === "self" ? { ...s, today: todayISO() } : s);
}

/** Back to the start screen (DEMO-02): the phone forgets this demo and its entries. */
export async function endSession() {
  setState({ v: STATE_VERSION, session: null, patients: [] });
}

/** Restores this tester's demo data to the start (DEMO-06). */
export async function resetSession(sessionId: string) {
  const s = getState().session;
  if (s?.id !== sessionId) return;
  const today = todayISO();
  setState({ v: STATE_VERSION, session: { ...s, today }, patients: seed(s.kind, today) });
  await logEvent(sessionId, "session_reset");
}

/** The session log (DEMO-11) goes to the team's database in the real app; a phone has nowhere to send it. */
export async function logEvent(sessionId: string, type: string, data: Record<string, unknown> = {}) {
  void [sessionId, type, data];
}
