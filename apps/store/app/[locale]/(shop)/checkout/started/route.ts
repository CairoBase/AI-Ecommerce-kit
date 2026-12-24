import { readCart } from "@/lib/cart";
import { reachStep } from "@/lib/funnel";

/** The checkout page calls this once it is open. Pages cannot set cookies while they are shown. */
export async function POST() {
  if ((await readCart()).length > 0) await reachStep("checkout");
  return new Response(null, { status: 204 });
}
