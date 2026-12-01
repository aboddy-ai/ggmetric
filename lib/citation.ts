/** One sentence a reader can paste. `{url}` is filled with the permalink in the browser. */

export function citationLine(input: { subject: string; detail: string }): string {
  const subject = input.subject.replaceAll('"', "'");
  return `GGMetric, "${subject}," ${input.detail}. {url}`;
}
