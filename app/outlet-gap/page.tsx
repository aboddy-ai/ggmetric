import { permanentRedirect } from "next/navigation";

/** Folded into Receipts (coming soon). */
export default function OutletGapPage() {
  permanentRedirect("/receipts#coming-soon");
}
