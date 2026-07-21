import Link from "next/link";
import { buildOdsDetailsUrl, buildOdsUrl } from "@/app/lib/ods";
import ClubDetails from "@/app/components/ClubDetails";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function pick(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function toDisplayEntries(record: Record<string, unknown>) {
  return Object.entries(record)
    .filter(([key]) => key !== "_debug")
    .sort(([a], [b]) => a.localeCompare(b, "fr"));
}

function stringifyValue(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  return JSON.stringify(value);
}

async function getClubById(recordId: string) {
  try {
    const url = buildOdsDetailsUrl(recordId);
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const raw = await res.json();
    const results = (raw?.results ?? raw?.records ?? []) as Array<
      Record<string, unknown>
    >;
    if (!results.length) return null;

    const item = results[0];
    const fields = (item?.fields as Record<string, unknown> | undefined) ?? {};
    return { ...fields, ...item };
  } catch {
    return null;
  }
}

async function getClubByNameAndPostal(name: string, postalCode?: string) {
  if (!name.trim()) return null;
  try {
    const url = buildOdsUrl({
      q: name,
      postals: postalCode ? [postalCode] : undefined,
      limit: 15,
      offset: 0,
    });
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const raw = await res.json();
    const results = (raw?.results ?? raw?.records ?? []) as Array<
      Record<string, unknown>
    >;
    if (!results.length) return null;

    const exact = results.find((item) => {
      const fields = (item.fields as Record<string, unknown> | undefined) ?? {};
      const itemName = String(item.asso_nom ?? fields.asso_nom ?? "").trim();
      const itemPostal = String(item.uf_cp ?? fields.uf_cp ?? "").trim();
      const nameMatches = itemName.toLowerCase() === name.trim().toLowerCase();
      const postalMatches = !postalCode || itemPostal === postalCode;
      return nameMatches && postalMatches;
    });

    const item = exact ?? results[0];
    const fields = (item?.fields as Record<string, unknown> | undefined) ?? {};
    return { ...fields, ...item };
  } catch {
    return null;
  }
}

export default async function ClubDetailsPage({
  params,
  searchParams = Promise.resolve({}),
}: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const id = decodeURIComponent(resolvedParams.id ?? "");
  const fallbackName = pick(resolvedSearchParams.name) || "Club";
  const fallbackPostal = pick(resolvedSearchParams.postalCode);
  let record = id && !id.startsWith("club-") ? await getClubById(id) : null;
  if (!record) {
    record = await getClubByNameAndPostal(fallbackName, fallbackPostal);
  }

  const entries = record ? toDisplayEntries(record) : [];

  return (
    <main className="maindetails">
      {!record && (
        <p>Aucune donnée trouvée pour ce club dans l’API Open Data.</p>
      )}

      {!!record && <ClubDetails entries={entries} />}
    </main>
  );
}
