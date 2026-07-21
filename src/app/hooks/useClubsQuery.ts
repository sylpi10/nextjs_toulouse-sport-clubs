"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ODSResponse } from "@/app/types/ods";

export type ClubsQuery = {
  q: string;
  allCity: boolean;
  selectedPostals: string[];
  limit: number;
  offset: number;
};

const DEFAULT_QUERY: ClubsQuery = {
  q: "",
  allCity: true,
  selectedPostals: [],
  limit: 50,
  offset: 0,
};

export function useClubsQuery(initial: Partial<ClubsQuery> = {}) {
  const [query, setQuery] = useState<ClubsQuery>({
    ...DEFAULT_QUERY,
    ...initial,
  });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ODSResponse>({});
  const [error, setError] = useState<Error | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const paramsString = useMemo(() => {
    const p = new URLSearchParams();
    if (query.q.trim()) p.set("q", query.q.trim());
    if (!query.allCity)
      query.selectedPostals.forEach((cp) => p.append("postals", cp));
    p.set("limit", String(query.limit));
    p.set("offset", String(query.offset));
    return p.toString();
  }, [query]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch(`/api/clubs?${paramsString}`, {
        signal: controller.signal,
      });
      const odsUrl = response.headers.get("x-ods-url");
      if (odsUrl) console.log("[ODS URL from header]", odsUrl);
      const json: ODSResponse & { _debug?: { ods_url?: string } } =
        await response.json();
      if (json?._debug?.ods_url)
        console.log("[ODS URL from body]", json._debug.ods_url);

      // Standardise offset/limit côté client si l’API ne les renvoie pas
      (json as any).offset = (json as any).offset ?? query.offset;
      (json as any).limit = (json as any).limit ?? query.limit;

      setData(json);
    } catch (e: any) {
      if (e?.name !== "AbortError") setError(e);
    } finally {
      setLoading(false);
    }
  }, [paramsString, query.q, query.offset, query.limit]);

  useEffect(() => {
    fetchData();
    // cleanup: abort on unmount
    return () => abortRef.current?.abort();
  }, [fetchData]);

  const resetPagination = useCallback(() => {
    setQuery((q) => ({ ...q, offset: 0 }));
  }, []);

  const setAllCity = useCallback((checked: boolean) => {
    setQuery((q) => ({
      ...q,
      allCity: checked,
      selectedPostals: checked ? [] : q.selectedPostals,
      offset: 0,
    }));
  }, []);

  const togglePostal = useCallback((cp: string) => {
    setQuery((q) => {
      const has = q.selectedPostals.includes(cp);
      const selectedPostals = has
        ? q.selectedPostals.filter((x) => x !== cp)
        : [...q.selectedPostals, cp];
      return { ...q, allCity: false, selectedPostals, offset: 0 };
    });
  }, []);

  const countsByCP = useMemo(() => {
    const m = new Map<string, number>();
    (data.results ?? []).forEach((rec: any) => {
      const f = rec.fields || {};
      const cp = (f.uf_cp || "").toString();
      if (!cp) return;
      m.set(cp, (m.get(cp) ?? 0) + 1);
    });
    return m;
  }, [data.results]);

  return {
    query,
    setQuery,
    setAllCity,
    togglePostal,
    resetPagination,
    data,
    loading,
    error,
    countsByCP,
    fetchData, // dispo si tu veux forcer un refresh
  };
}
