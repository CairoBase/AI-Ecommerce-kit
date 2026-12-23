import { z } from "zod";
import { getImage } from "@kit/db";
import { db } from "@/lib/db";

// Uploaded pictures never change: a new upload gets a new address.
export async function GET(_: Request, { params }: RouteContext<"/images/[id]">) {
  const id = z.uuid().safeParse((await params).id);
  const image = id.success ? await getImage(db(), id.data) : null;
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image.data), {
    headers: { "Content-Type": image.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
