// src/app/api/clubs/route.ts
import { NextResponse } from "next/server";
import { buildOdsUrl } from "../../lib/ods";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? undefined;
    const postals = searchParams.getAll("postals");
    const limit = Number(searchParams.get("limit") ?? 50);
    const offset = Number(searchParams.get("offset") ?? 0);

    const url = buildOdsUrl({ q, postals, limit, offset });
    console.log("[ODS URL]", url); // <— log serveur

    const res = await fetch(url, { next: { revalidate: 60 } });
    const raw = await res.json();

    const data = {
        total_count: raw.total_count ?? raw.nhits ?? 0,
        results: raw.results ?? raw.records ?? [],
        offset,
        limit,
    };

    // Ajoute l’URL en header + en payload _debug (dev only)
    const resp = NextResponse.json({
        ...data,
        ...(process.env.NODE_ENV !== "production" ? { _debug: { ods_url: url } } : {}),
    });
    resp.headers.set("x-ods-url", url); // lisible côté client si besoin
    return resp;
}
