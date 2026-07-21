import Link from "next/link";

function makeFallbackId(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return `club-${Math.abs(hash).toString(36)}`;
}

export default function ClubItem({ rec }: { rec: any }) {
  const clubName: string = rec.asso_nom ?? rec.fields?.asso_nom ?? "";
  const discipline: string = rec.discipline ?? rec.fields?.discipline ?? "";
  const postalCode: string = String(rec.uf_cp ?? rec.fields?.uf_cp ?? "");
  const address: string = String(
    rec.rue_libelle ?? rec.fields?.rue_libelle ?? "",
  );
  const district: string = String(rec.quartiers ?? rec.fields?.quartiers ?? "");
  const site: string = String(
    rec.pers_internet ?? rec.fields?.pers_internet ?? "",
  );
  const rawId =
    rec.id ??
    rec.recordid ??
    rec.fields?.id ??
    rec.fields?.recordid ??
    rec.fields?.uid;
  const clubId = rawId
    ? String(rawId)
    : makeFallbackId(`${clubName}|${postalCode}|${address}`);
  const detailsParams = new URLSearchParams({
    name: clubName,
    postalCode,
  });
  const detailsHref = `/club/${encodeURIComponent(clubId)}?${detailsParams.toString()}`;

  return (
    <li className="club-item">
      <div className="club-data">
        <Link href={detailsHref} className="details-link">
          <div className="title club-name">{clubName}</div>
          <span className="discipline-label">{discipline}</span>
          {address && (
            <address className="club-address">
              <p>
                {address} – {district}
              </p>
              <span className="postal-code">{postalCode}</span>
            </address>
          )}
        </Link>
      </div>
    </li>
  );
}
