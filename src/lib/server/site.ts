import "server-only";

/** The public address, for links in emails and previews. Vercel sets the variable. */
export function siteUrl(): string {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}
