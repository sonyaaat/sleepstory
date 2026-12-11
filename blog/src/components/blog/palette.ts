// One meaning per colour across the post. The colours themselves live in index.css (the palette block).
// Class names are written out in full so Tailwind can find them.

export type Family = "honey" | "lavender" | "dusk" | "sea" | "berry";

export const FAMILY_CLASS: Record<Family, { solid: string; on: string; soft: string; line: string; ink: string; note: string; border: string }> = {
  honey: { solid: "bg-honey", on: "text-honey-on", soft: "bg-honey-soft", line: "ring-honey-line", ink: "text-honey-ink", note: "bg-honey-note", border: "border-honey" },
  lavender: { solid: "bg-lavender", on: "text-lavender-on", soft: "bg-lavender-soft", line: "ring-lavender-line", ink: "text-lavender-ink", note: "bg-lavender-note", border: "border-lavender" },
  dusk: { solid: "bg-dusk", on: "text-dusk-on", soft: "bg-dusk-soft", line: "ring-dusk-line", ink: "text-dusk-ink", note: "bg-dusk-note", border: "border-dusk" },
  sea: { solid: "bg-sea", on: "text-sea-on", soft: "bg-sea-soft", line: "ring-sea-line", ink: "text-sea-ink", note: "bg-sea-note", border: "border-sea" },
  berry: { solid: "bg-berry", on: "text-berry-on", soft: "bg-berry-soft", line: "ring-berry-line", ink: "text-berry-ink", note: "bg-berry-note", border: "border-berry" },
};

/** Where a piece of evidence or feedback came from, and its colour everywhere it appears. */
export type SourceKind = "interview" | "partner" | "literature" | "peer" | "demoday" | "ta";
export const SOURCE_TONE: Record<SourceKind, Family> = {
  interview: "honey", // patients, in their own words
  partner: "dusk", // community partners
  literature: "lavender", // research
  peer: "sea", // classmates who tested
  demoday: "berry", // Demo Day visitors
  ta: "lavender", // our teaching team
};

/** A filled chip: solid colour with its icon or number on top. */
export const solid = (f: Family) => `${FAMILY_CLASS[f].solid} ${FAMILY_CLASS[f].on}`;
/** A tinted chip or highlight: soft colour with coloured text. */
export const tint = (f: Family) => `${FAMILY_CLASS[f].soft} ${FAMILY_CLASS[f].ink}`;
