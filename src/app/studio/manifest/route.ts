import { shots } from "@/features/studio/shots";

/** DEV-ONLY: shot list consumed by scripts/render-concepts.mjs. */
export function GET() {
  if (process.env.NODE_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }
  return Response.json(
    shots.map(({ id, output, width, height, kind }) => ({ id, output, width, height, kind })),
  );
}
