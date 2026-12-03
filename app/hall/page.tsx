import { permanentRedirect } from "next/navigation";

/** Folded into Receipts (scorecard). */
export default function HallPage() {
  permanentRedirect("/receipts#scorecard");
}
