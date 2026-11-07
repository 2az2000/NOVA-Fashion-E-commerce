import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { shots } from "@/features/studio/shots";
import { StudioLoader } from "@/features/studio/studio-loader";

/** DEV-ONLY concept render studio (docs/3D_PIPELINE.md §8). 404 in production builds. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export function generateStaticParams() {
  return shots.map((shot) => ({ shot: shot.id }));
}

async function Shot({ params }: { params: PageProps<"/studio/[shot]">["params"] }) {
  const { shot } = await params;
  return <StudioLoader shotId={shot} />;
}

export default function StudioPage({ params }: PageProps<"/studio/[shot]">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense fallback={null}>
      <Shot params={params} />
    </Suspense>
  );
}
