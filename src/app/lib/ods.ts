export const ODS_BASE =
  "https://data.toulouse-metropole.fr/api/explore/v2.1/catalog/datasets/annuaire-des-associations-et-clubs-sportifs/records";

export type BuildUrlArgs = {
  q?: string;
  postals?: string[];
  limit?: number;
  offset?: number;
};

function buildWhere({ q, postals }: { q?: string; postals?: string[] }) {
  const parts: string[] = [];

  // 1️⃣ Recherche plein-texte avec suggest()
  if (q && q.trim()) {
    const terms = q.trim().split(/\s+/);
    // Exemple : suggest(asso_nom, "football") OR suggest(categorie, "football")
    const suggClauses = terms.map((t) => {
      const safe = t.replace(/"/g, '\\"');
      return `suggest(asso_nom, "${safe}") OR suggest(discipline, "${safe}")`;
    });
    // au moins un mot doit apparaître dans au moins un champ
    parts.push(`(${suggClauses.join(" OR ")})`);
  }

  // 2️ CP numérique via uf_cp
  if (postals && postals.length) {
    const nums = postals
      .map((p) => p.trim())
      .filter((p) => /^\d+$/.test(p))
      .map(Number);
    if (nums.length === 1) parts.push(`uf_cp = ${nums[0]}`);
    else if (nums.length > 1) parts.push(`uf_cp IN (${nums.join(",")})`);
  }

  return parts.length ? parts.join(" AND ") : undefined;
}

export function buildOdsUrl({ q, postals, limit, offset }: BuildUrlArgs) {
  const u = new URL(ODS_BASE);
  const where = buildWhere({ q, postals });
  if (where) u.searchParams.set("where", where);
  u.searchParams.set("limit", String(limit ?? 50));
  u.searchParams.set("offset", String(offset ?? 0));
  console.log(u.toString()); // pour debug
  return u.toString();
}

export function buildOdsDetailsUrl(recordId: string) {
  const safe = recordId.replace(/"/g, '\\"');
  const u = new URL(ODS_BASE);
  u.searchParams.set("where", `id = "${safe}" OR recordid = "${safe}"`);
  u.searchParams.set("limit", "1");
  return u.toString();
}
