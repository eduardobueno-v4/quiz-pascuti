import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { isSheetsConfigured, listLeads, listResults } from "@/lib/sheets";
import { Lead, QuizResult } from "@/lib/types";

type Summary = {
  totalLeads: number;
  totalResults: number;
  leadsLast24h: number;
  leadsLast7d: number;
  avgScore: number;
};

function countByWindow(items: { createdAt: string }[], windowMs: number): number {
  const now = Date.now();
  return items.filter((item) => {
    const ts = Date.parse(item.createdAt);
    return Number.isFinite(ts) && now - ts <= windowMs;
  }).length;
}

function calcSummary(leads: Lead[], results: QuizResult[]): Summary {
  const totalResults = results.length;
  const avgScore =
    totalResults === 0
      ? 0
      : Number(
          (
            results.reduce((sum, item) => sum + Number(item.scoreGeral || 0), 0) /
            totalResults
          ).toFixed(2),
        );

  return {
    totalLeads: leads.length,
    totalResults,
    leadsLast24h: countByWindow(leads, 24 * 60 * 60 * 1000),
    leadsLast7d: countByWindow(leads, 7 * 24 * 60 * 60 * 1000),
    avgScore,
  };
}

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (auth) return auth;

  if (!isSheetsConfigured()) {
    return Response.json({
      ok: true,
      configured: false,
      leads: [],
      results: [],
      summary: calcSummary([], []),
    });
  }

  try {
    const [leads, results] = await Promise.all([listLeads(), listResults()]);

    return Response.json({
      ok: true,
      configured: true,
      leads,
      results,
      summary: calcSummary(leads, results),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "sheets_error";
    return Response.json({ ok: false, error: message }, { status: 503 });
  }
}
