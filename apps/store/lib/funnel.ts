import "server-only";
import { cookies } from "next/headers";
import { after } from "next/server";
import { countStep, type FunnelStep } from "@kit/db";
import store from "@/store.config";
import { isAdmin } from "./auth";
import { db } from "./db";

/** Remembers only how far this cart got, so each step is counted once. */
const COOKIE = "cart-step";

function count(...steps: FunnelStep[]) {
  after(async () => {
    try {
      for (const step of steps) await countStep(db(), store.country.timeZone, step);
    } catch (error) {
      // Statistics must never get in the way of an order.
      console.error("Could not count a sales step", error);
    }
  });
}

/** Counts a cart's progress. Carts started by signed-in staff are left out. */
export async function reachStep(step: FunnelStep) {
  const jar = await cookies();
  const reached = jar.get(COOKIE)?.value;
  const remember = (value: string) =>
    jar.set(COOKIE, value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 30, path: "/" });
  if (step === "cart") {
    if (await isAdmin()) return jar.delete(COOKIE);
    remember("cart");
    count("cart");
  } else if (step === "checkout" && reached === "cart") {
    remember("checkout");
    count("checkout");
  } else if (step === "order" && reached) {
    jar.delete(COOKIE);
    // The browser reports the checkout step itself, and may have failed to.
    if (reached === "cart") count("checkout", "order");
    else count("order");
  }
}
