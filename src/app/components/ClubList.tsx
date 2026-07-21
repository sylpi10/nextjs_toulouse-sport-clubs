"use client";

import React, { useEffect, useRef, useState } from "react";
import ClubItem from "@/app/components/ClubItem";
import { ClubsQuery } from "../hooks/useClubsQuery";

type Props = {
  data: {
    results?: any[];
    total_count?: number;
    offset?: number;
    limit?: number;
  };
  query: ClubsQuery;
  loading: boolean;
  onPrev?: () => void;
  onNext?: () => void;
};

export default function ClubList({
  data,
  query,
  loading,
  onPrev,
  onNext,
}: Props) {
  const [isFixed, setIsFixed] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (!wrapperRef.current) return;
      const { top } = wrapperRef.current.getBoundingClientRect();
      setIsFixed(top <= 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const total = data.total_count ?? data.results?.length ?? 0;
  const offset = data.offset ?? 0;
  const limit = (data.limit ?? total) || 50;

  const canPrev = offset > 0;
  const canNext = offset + limit < total;

  const queriedSport = query.q ? query.q : "Tous sports ";
  const postalQueried =
    query.selectedPostals.length > 6 || query.selectedPostals.length === 0
      ? "Toute la ville"
      : query.selectedPostals.join(", ");

  return (
    <div
      ref={wrapperRef}
      className={`result-wrapper ${isFixed ? "fixed-active" : ""}`}
      id="club-list"
    >
      <div className={`result-count ${isFixed ? "fixed" : ""}`}>
        <p>
          <span className="">{total}</span> résultats pour:{" "}
          <span className="queried-sport"> {queriedSport}</span>
          dans <span className="queried-postals">{postalQueried}</span>
        </p>
        <div className="pagination-btns">
          <button
            disabled={!canPrev}
            onClick={onPrev}
            className="pagination-btn"
          >
            Précédent
          </button>
          <button
            disabled={!canNext}
            onClick={onNext}
            className="pagination-btn"
          >
            Suivant
          </button>
          <span className="counter">
            {" "}
            ({canNext ? offset + limit : total} / {total})
          </span>
        </div>
      </div>

      <ul className="clubs-list">
        {(data.results ?? []).map((r, index) => (
          <ClubItem key={index} rec={r} />
        ))}
        {loading && <li className="loader">Chargement…</li>}
      </ul>
    </div>
  );
}
