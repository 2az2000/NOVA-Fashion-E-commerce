import type { Locale } from "@/config/i18n";
import type messages from "@/messages/en.json";

/** Type-safe locales and message keys for next-intl (en.json is the source catalogue). */
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
