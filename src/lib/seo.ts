export const SITE_URL = "https://annapurnaenterprises.in";
export const SITE_NAME = "Annapurna Enterprises";
export const HOME_TITLE =
  "Annapurna Enterprises | NGO Supplies & CSR in India";
export const HOME_DESCRIPTION =
  "Annapurna Enterprises supports NGOs and organizations across India with quality relief supplies, CSR programme execution, procurement, and dependable logistics.";

const canonicalAliases: Record<string, string> = {
  "impact-story": "impact-story/flood-relief-assam",
};

export function getCanonicalPath(slug: string) {
  return `/${canonicalAliases[slug] ?? slug}`;
}
