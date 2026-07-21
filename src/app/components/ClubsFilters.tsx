import React from "react";

// const DISTRICTS = [
//   { cp: "31000", label: "Toulouse Centre" },
//   { cp: "31100", label: "Rives Gauches" },
//   { cp: "31200", label: "Nord" },
//   { cp: "31300", label: "Ouest" },
//   { cp: "31400", label: "Sud-Est" },
//   { cp: "31500", label: "Est" },
// ] as const;

type Props = {
  q: string;
  setQ: (v: string) => void;
  allCity: boolean;
  setAllCity: (v: boolean) => void;
  togglePostal: (cp: string) => void;
  countsByCP: Map<string, number>;
  onSubmit: () => void;
};

export default function ClubsFilters({
  q,
  setQ,
  allCity,
  setAllCity,
  // togglePostal,
  // countsByCP,
  onSubmit,
}: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="form"
    >
      <div className="input-wrapper">
        <label>Recherche (nom, activité ...)</label>
        <input
          name="sport-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ex: football, danse…"
          className="text-input"
        />
      </div>

      <div className="checkbox-wrapper">
        <input
          id="all"
          type="checkbox"
          checked={allCity}
          onChange={(e) => setAllCity(e.target.checked)}
        />
        <label htmlFor="all">Toute la Ville</label>
      </div>

      {/*{!allCity && (*/}
      {/*    <div>*/}
      {/*        <div className="text-sm font-medium mb-1">Codes postaux</div>*/}
      {/*        <div className="flex flex-wrap gap-2">*/}
      {/*            {DISTRICTS.map((d) => {*/}
      {/*                const active = (countsByCP.get(d.cp) ?? 0) > 0; // petite aide visuelle*/}
      {/*                const count = countsByCP.get(d.cp) ?? 0;*/}
      {/*                return (*/}
      {/*                    <button*/}
      {/*                        key={d.cp}*/}
      {/*                        type="button"*/}
      {/*                        onClick={() => togglePostal(d.cp)}*/}
      {/*                        className={`px-3 py-1 rounded-full border ${*/}
      {/*                            active ? 'bg-black text-white' : 'bg-white'*/}
      {/*                        }`}*/}
      {/*                        title={d.cp}*/}
      {/*                    >*/}
      {/*                        {d.label} {count ? `(${count})` : ''}*/}
      {/*                    </button>*/}
      {/*                );*/}
      {/*            })}*/}
      {/*        </div>*/}
      {/*    </div>*/}
      {/*)}*/}

      <button className="submit-btn">
        <a href="#club-list">Chercher</a>
      </button>
    </form>
  );
}
