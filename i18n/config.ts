import { getRequestConfig } from "next-intl/server";

/**
 * Static next-intl request configuration. The app currently supports a single
 * locale (Russian), so the locale is hardcoded rather than resolved from the
 * request.
 */
export default getRequestConfig(async () => ({
  locale: "ru",
  messages: (await import("../messages/ru.json")).default,
}));
