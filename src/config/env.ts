import { z } from "zod";

/**
 * Environment contract. Read env vars only through this module (AGENTS.md).
 * Parsed once at module load so a misconfiguration fails the build, not a request.
 */
const envSchema = z.object({
  NOVA_DATA_SOURCE: z.enum(["mock"]).default("mock"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse({
  NOVA_DATA_SOURCE: process.env.NOVA_DATA_SOURCE || undefined,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
});
