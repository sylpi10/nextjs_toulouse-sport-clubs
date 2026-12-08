"use client";

import { MapToulouse } from "@/app/components/CityMap";
import ClubList from "@/app/components/ClubList";
import ClubsFilters from "@/app/components/ClubsFilters";
import { useClubsQuery } from "@/app/hooks/useClubsQuery";

export default function Page() {
  const {
    query,
    setQuery,
    setAllCity,
    togglePostal,
    resetPagination,
    data,
    loading,
    error,
    countsByCP,
    fetchData,
  } = useClubsQuery();

  const setQ = (v: string) => setQuery((q) => ({ ...q, q: v }));

  return (
    <main className="main home-main">
      <section className="container">
        <h1 className="main-title">
          Trouve un club de sport <em>dans ton quartier</em>
        </h1>

        <div className="search-wrapper">
          <ClubsFilters
            q={query.q}
            setQ={setQ}
            allCity={query.allCity}
            setAllCity={setAllCity}
            togglePostal={(cp) => {
              togglePostal(cp);
            }}
            countsByCP={countsByCP}
            onSubmit={() => {
              resetPagination();
              fetchData();
            }}
          />

          <div className="map-wrapper">
            <MapToulouse
              countsByCP={countsByCP}
              selectedPostals={query.selectedPostals}
              allCity={query.allCity}
              onToggleCP={(cp) => {
                // même logique que ton ancien bouton :
                togglePostal(cp); // force allCity=false dans le hook
                // si tu veux : resetPagination(); // optionnel si ton hook le fait déjà dans togglePostal
              }}
            />
          </div>
        </div>

        <ClubList
          data={data as any}
          query={query}
          loading={loading}
          onPrev={() =>
            setQuery((q) => ({
              ...q,
              offset: Math.max(0, q.offset - q.limit),
            }))
          }
          onNext={() => setQuery((q) => ({ ...q, offset: q.offset + q.limit }))}
        />

        {error && <p className="">Erreur: {String(error.message || error)}</p>}
      </section>

      <hr />
      <p className="data-source">
        Source: Open Data Toulouse Métropole (API v2.1)
      </p>
    </main>
  );
}
