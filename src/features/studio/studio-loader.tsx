"use client";

import dynamic from "next/dynamic";

const StudioCanvas = dynamic(() => import("./studio-canvas").then((m) => m.StudioCanvas), {
  ssr: false,
  loading: () => <p className="p-8 type-label">Loading studio…</p>,
});

export function StudioLoader({ shotId }: { shotId: string }) {
  return <StudioCanvas shotId={shotId} />;
}
