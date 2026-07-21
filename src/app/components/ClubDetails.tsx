import Link from "next/link";
import { log } from "node:console";
import React from "react";

function stringifyValue(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

function prettifyLabel(key: string): string {
  return key
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function toWebsiteUrl(value: string): string {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return `https://${value}`;
}

function isYes(value: unknown): boolean {
  return stringifyValue(value).trim().toLowerCase() === "oui";
}

function parseGeo(value: unknown): { lat: number; lon: number } | null {
  try {
    const raw = typeof value === "string" ? JSON.parse(value) : value;
    const lat = Number((raw as { lat?: number })?.lat);
    const lon = Number((raw as { lon?: number })?.lon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
    return { lat, lon };
  } catch {
    return null;
  }
}

export default function ClubDetails({
  entries,
}: {
  entries: Array<[string, unknown]>;
}): React.JSX.Element {
  const data = Object.fromEntries(entries) as Record<string, unknown>;
  const name = stringifyValue(data.asso_nom) || "Club";
  const discipline = stringifyValue(data.discipline);
  const website = stringifyValue(data.pers_internet);
  const websiteUrl = toWebsiteUrl(website);
  const cp = stringifyValue(data.uf_cp);
  const commune = stringifyValue(data.uf_commune);
  const uf = stringifyValue(data.unite_fonctionnelle);
  const quartier = stringifyValue(data.quartiers);
  const complexe = stringifyValue(data.complexe);
  const numero = stringifyValue(data.numero);
  const rue = stringifyValue(data.rue_libelle);
  const extension = stringifyValue(data.extension);
  const complement = stringifyValue(data.complement);
  const geo = parseGeo(data.geolocalisation);

  const publics = [
    { key: "adultes", label: "Adultes" },
    { key: "seniors", label: "Seniors" },
    { key: "juniors16_20ans", label: "Juniors 16-20" },
    { key: "12_15ans", label: "12-15 ans" },
    { key: "6_12ans", label: "6-12 ans" },
    { key: "3_6ans", label: "3-6 ans" },
    { key: "0_3ans", label: "0-3 ans" },
    { key: "handicapes", label: "Handicap" },
    { key: "corpo", label: "Corpo" },
  ];

  return (
    <div className="club-details-container">
      <div className="main-title-wrapper">
        <Link href="/">← Retour à la recherche</Link>
        <h1 className="main-title">{name}</h1>
      </div>
      <main className="main">
        <div className="club-details-head">
          <div className="infos-wrapper">
            {discipline && <p className="discipline">{discipline}</p>}
            {website && (
              <a
                className="website-link"
                href={websiteUrl}
                target="_blank"
                rel="noreferrer"
              >
                {website}
              </a>
            )}
          </div>
          <address>
            {complexe && <p className="complexe">{complexe}</p>}
            {rue && <p className="quartier">{rue}</p>}
          </address>
        </div>

        <section className="club-details-section ">
          <h4>Publics concernés</h4>
          <div className="public-badges">
            {publics.map((item) => {
              const active = isYes(data[item.key]);
              return (
                <span
                  key={item.key}
                  className={`public-badge ${active ? "is-active" : "is-inactive"}`}
                >
                  {item.label}
                </span>
              );
            })}
          </div>
        </section>

        <section className="club-details-section localisation">
          <h4>Localisation</h4>
          <div className="meta-grid">
            <div>
              <span className="meta-label">Code postal</span>
              <span>{cp || "—"}</span>
            </div>
            <div>
              <span className="meta-label">Commune</span>
              <span>{commune || "—"}</span>
            </div>
            <div>
              <span className="meta-label">Unité fonctionnelle</span>
              <span>{uf || "—"}</span>
            </div>
            <div>
              <span className="meta-label">Quartier</span>
              <span>{quartier || "—"}</span>
            </div>
            <div>
              <span className="meta-label">Complexe</span>
              <span>{complexe || "—"}</span>
            </div>
            <div>
              <span className="meta-label">Adresse</span>
              <span>
                {[numero, rue, extension, complement]
                  .filter(Boolean)
                  .join(" ") || "—"}
              </span>
            </div>
            <div>
              <span className="meta-label">Coordonnées</span>
              {geo ? (
                <a
                  href={`https://www.google.com/maps?q=${geo.lat},${geo.lon}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {geo.lat}, {geo.lon}
                </a>
              ) : (
                <span>—</span>
              )}
            </div>
          </div>
        </section>

        <section className="club-details-section">
          <h4>Donnees administratives</h4>
          <div className="meta-grid">
            <div>
              <span className="meta-label">Affiliation federale</span>
              <span>{stringifyValue(data.affiliation_federale) || "—"}</span>
            </div>
            <div>
              <span className="meta-label">Agrement jeunesse sports</span>
              <span>
                {stringifyValue(data.agrement_jeunesse_sports) || "—"}
              </span>
            </div>
            <div>
              <span className="meta-label">Declaration en prefecture</span>
              <span>
                {stringifyValue(data.declaration_en_prefecture) || "—"}
              </span>
            </div>
            <div>
              <span className="meta-label">Date de validite</span>
              <span>{stringifyValue(data.datevalid) || "—"}</span>
            </div>
          </div>
        </section>

        {/*<section className="club-details-section">
        <h4>Donnees completes API</h4>
        <dl className="raw-grid">
          {entries.map(([key, value]) => (
            <div key={key} className="raw-item">
              <dt>{prettifyLabel(key)}</dt>
              <dd>
                {key.toLowerCase().includes("internet") &&
                typeof value === "string" &&
                value ? (
                  <a
                    href={toWebsiteUrl(value)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {value}
                  </a>
                ) : (
                  stringifyValue(value) || "—"
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>*/}
      </main>
    </div>
  );
}
