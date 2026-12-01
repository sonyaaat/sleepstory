// Converts database rows to the core types and back. JSON columns are strings (SQLite).

import type { HabitTrial as HabitTrialRow, Night as NightRow, Patient as PatientRow, Prisma } from "@prisma/client";
import { HabitTrialSchema, type HabitTrial } from "@/core/habit-trials";
import { NightSchema, type Night } from "@/core/schema";
import type { IsiAnswers, Screening } from "@/core/questionnaires";
import type { Medication } from "@/core/medications";
import type { DemoPatient, UsualDay } from "./demo-data";

const json = <T,>(s: string | null): T | null => (s ? (JSON.parse(s) as T) : null);

export function nightFromRow(row: NightRow): Night {
  return NightSchema.parse({
    ...row,
    habits: JSON.parse(row.habits),
    wokeReasons: JSON.parse(row.wokeReasons),
    providerNotes: JSON.parse(row.providerNotes),
    medicines: JSON.parse(row.medicines),
  });
}

export function nightToRow(n: Night): Omit<Prisma.NightUncheckedCreateInput, "patientId"> {
  return {
    ...n,
    habits: JSON.stringify(n.habits),
    wokeReasons: JSON.stringify(n.wokeReasons),
    providerNotes: JSON.stringify(n.providerNotes),
    medicines: JSON.stringify(n.medicines),
  };
}

export function trialFromRow(row: HabitTrialRow): HabitTrial {
  return HabitTrialSchema.parse({
    id: row.id,
    card: row.card,
    startDate: row.startDate,
    plan: row.plan,
    source: row.source,
    checks: JSON.parse(row.checks),
    outcome: row.outcome,
    endedOn: row.endedOn,
    hard: row.hard,
  });
}

/** For creating a row; the database makes the id. */
export function trialToRow(t: HabitTrial): Omit<Prisma.HabitTrialUncheckedCreateInput, "patientId" | "id"> {
  return {
    card: t.card,
    startDate: t.startDate,
    plan: t.plan,
    source: t.source,
    checks: JSON.stringify(t.checks),
    outcome: t.outcome,
    endedOn: t.endedOn,
    hard: t.hard,
  };
}

export interface PatientView {
  id: string;
  isMain: boolean;
  name: string;
  age: number;
  providerName: string;
  visitDate: string;
  consentAt: Date | null;
  usualDay: UsualDay | null;
  isiBaseline: IsiAnswers | null;
  isiPrevisit: IsiAnswers | null;
  screening: Screening | null;
  discuss: string | null;
  sharedAt: Date | null;
  watchConnected: boolean;
  medications: Medication[];
}

export function patientFromRow(row: PatientRow): PatientView {
  return {
    ...row,
    usualDay: json<UsualDay>(row.usualDay),
    isiBaseline: json<IsiAnswers>(row.isiBaseline),
    isiPrevisit: json<IsiAnswers>(row.isiPrevisit),
    screening: json<Screening>(row.screening),
    medications: json<Medication[]>(row.medications) ?? [],
  };
}

export function patientToRow(p: DemoPatient) {
  return {
    isMain: p.isMain,
    name: p.name,
    age: p.age,
    providerName: p.providerName,
    visitDate: p.visitDate,
    consentAt: p.consentAt,
    usualDay: JSON.stringify(p.usualDay),
    isiBaseline: p.isiBaseline && JSON.stringify(p.isiBaseline),
    isiPrevisit: p.isiPrevisit && JSON.stringify(p.isiPrevisit),
    screening: p.screening && JSON.stringify(p.screening),
    discuss: p.discuss,
    sharedAt: p.sharedAt,
    watchConnected: p.watchConnected,
    medications: JSON.stringify(p.medications),
  };
}
