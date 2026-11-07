import { env } from "@/config/env";

import { createMockCatalogRepository } from "./mock-catalog-repository";
import { createMockContentRepository, createMockProductRepository } from "./mock-repositories";
import type { Repositories } from "./types";

let instance: Repositories | null = null;

/**
 * Repository factory — the only place that knows which data source is active.
 * Adding the API: implement `createApiProductRepository()` etc. and branch on
 * `env.NOVA_DATA_SOURCE === "api"` here. No UI changes required.
 */
export function getRepositories(): Repositories {
  if (instance) return instance;
  switch (env.NOVA_DATA_SOURCE) {
    case "mock":
      instance = {
        products: createMockProductRepository(),
        content: createMockContentRepository(),
        catalog: createMockCatalogRepository(),
      };
      return instance;
  }
}

export type { CatalogRepository, Repositories } from "./types";
export { DataSourceError } from "./types";
