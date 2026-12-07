// Demo sessions (DEMO-03, DEMO-05, DEMO-06): each tester gets their own copy of the data.
// Server-only: uses the request cookies.

import "server-only";
import { cookies } from "next/headers";
import { todayISO } from "@/core/time";
import { prisma } from "./client";
import { extraPatients, mayaPatient, type DemoPatient } from "./demo-data";
import { nightToRow, patientToRow, trialToRow } from "./mappers";

export const SESSION_COOKIE = "sleepstory_session";
export type SessionKind = "maya" | "self";

async function insertPatients(sessionId: string, patients: DemoPatient[]) {
  for (const p of patients) {
    await prisma.patient.create({
      data: {
        ...patientToRow(p),
        sessionId,
        nights: { create: p.nights.map((n) => ({ ...nightToRow(n), source: "seed" })) },
        trials: { create: p.trials.map(trialToRow) },
      },
    });
  }
}

/** Seed data for a session. "self" starts with no patient of its own: onboarding creates it (DEMO-02). */
async function seed(sessionId: string, kind: SessionKind, today: string) {
  const extras = extraPatients(today);
  await insertPatients(sessionId, kind === "maya" ? [mayaPatient(today), ...extras] : extras);
}

export async function createSession(kind: SessionKind) {
  const today = todayISO();
  const session = await prisma.session.create({ data: { kind, today } });
  await seed(session.id, kind, today);
  (await cookies()).set(SESSION_COOKIE, session.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  await logEvent(session.id, "session_started", { kind });
  return session;
}

/** The current tester's session, or null if they haven't started one. */
export async function currentSession() {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const session = await prisma.session.findUnique({ where: { id } });
  // A tester who started as themselves keeps a real diary, so their "today" is the real date.
  // Maya's stays on the morning her made-up 8 weeks lead up to.
  return session?.kind === "self" ? { ...session, today: todayISO() } : session;
}

/** Back to the start screen (DEMO-02): this browser forgets its session. The rows stay for the session log. */
export async function endSession() {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (id && (await prisma.session.findUnique({ where: { id } }))) await logEvent(id, "session_left");
  jar.delete(SESSION_COOKIE);
}

/** Restores this tester's demo data to the start (DEMO-06). */
export async function resetSession(sessionId: string) {
  const session = await prisma.session.findUniqueOrThrow({ where: { id: sessionId } });
  const today = todayISO();
  await prisma.patient.deleteMany({ where: { sessionId } });
  await prisma.session.update({ where: { id: sessionId }, data: { today } });
  await seed(sessionId, session.kind as SessionKind, today);
  await logEvent(sessionId, "session_reset");
}

/** Session log for evaluation (DEMO-11). */
export async function logEvent(sessionId: string, type: string, data: Record<string, unknown> = {}) {
  await prisma.event.create({ data: { sessionId, type, data: JSON.stringify(data) } });
}
