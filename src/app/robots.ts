import type { MetadataRoute } from "next";

/**
 * Search engines may read the home page. Shared reports and delete links ask not to be
 * indexed on the page itself, and a crawler has to open a page to see that, so they are
 * not blocked here.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
