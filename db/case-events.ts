/** A case-file status paragraph. It is not an event unless the file gives it both a date and a type. */
export function eventFromStatusNote(note: {
  text?: string | null;
  date?: string | null;
  type?: string | null;
}): { date: string; type: string; text: string } | null {
  const text = note.text?.trim() ?? "";
  const date = note.date?.trim() ?? "";
  const type = note.type?.trim() ?? "";
  if (!text || !date || !type) return null;
  return { date, type, text };
}

/** True when a timeline row is the studio's current-status paragraph, not a dated event. */
export function isStudioStatusNote(text: string, studioNow: string | null | undefined): boolean {
  const note = studioNow?.replace(/\s+/g, " ").trim() ?? "";
  const value = text.replace(/\s+/g, " ").trim();
  if (!note || value.length < 40) return false;
  return note === value || note.startsWith(value) || value.startsWith(note);
}
