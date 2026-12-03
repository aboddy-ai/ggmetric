import { permanentRedirect } from "next/navigation";

/** Delays are a filter on Highlights. */
export default function DelaysPage() {
  permanentRedirect("/highlights?type=delay");
}
