import { permanentRedirect } from "next/navigation";

/** Folded into Receipts (graded games). */
export default function TrackRecordPage() {
  permanentRedirect("/receipts#graded");
}
