"use client";

import { useEffect, useMemo, useState } from "react";
import type { Lead, QuizResult } from "@/lib/types";

type Summary = {
  totalLeads: number;
  totalResults: number;
  leadsLast24h: number;
  leadsLast7d: number;
  avgScore: number;
};

type OverviewResponse = {
  ok: boolean;
  configured?: boolean;
  leads?: Lead[];
  results?: QuizResult[];
  summary?: Summary;
  error?: string;
};

const emptySummary: Summary = {
  totalLeads: 0,
  totalResults: 0,
  leadsLast24h: 0,
  leadsLast7d: 0,
  avgScore: 0,
};

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("adminToken") : "";
    if (saved) {
      setToken(saved);
      setTokenInput(saved);
    }
  }, []);

  async function fetchOverview(activeToken: string) {
    setLoading(true);
    setError("");
    setNeedsAuth(false);

    try {
      const res = await fetch("/api/admin/overview", {
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : undefined,
        cache: "no-store",
      });

      if (res.status === 401) {
        setNeedsAuth(true);
        return;
      }

      const data = (await res.json()) as OverviewResponse;
      if (!data.ok) {
        setError(data.error || "Erro ao carregar dados.");
        return;
      }

      setConfigured(Boolean(data.configured));
      setLeads(data.leads || []);
      setResults(data.results || []);
      setSummary(data.summary || emptySummary);
    } catch (err) {
      setError("Erro de conexao.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOverview(token);
  }, [token]);

  const sortedLeads = useMemo(() => {
    return [...leads].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [leads]);

  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [results]);

  function handleSaveToken() {
    setToken(tokenInput.trim());
    if (typeof window !== "undefined") {
      localStorage.setItem("adminToken", tokenInput.trim());
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f3ee] text-[#1a1a1a]">
      <header className="max-w-6xl mx-auto px-6 pt-12 pb-8">
        <p className="text-sm uppercase tracking-[0.3em] text-[#8d6e63] font-semibold">
          Admin
        </p>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-3">
          Leads e desempenho
        </h1>
        <p className="mt-4 text-[#5a4b3d] max-w-2xl">
          Painel ligado ao Google Sheets. Aqui voce acompanha os leads captados e o
          desempenho do quiz.
        </p>
      </header>

      <section className="max-w-6xl mx-auto px-6 pb-6">
        <div className="rounded-2xl border border-[#e7ded3] bg-white p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm text-[#8d6e63]">Status da integracao</p>
              <p className="text-lg font-semibold">
                {configured ? "Configurado" : "Nao configurado"}
              </p>
            </div>
            <button
              className="px-4 py-2 rounded-full border border-[#e7ded3] hover:border-[#8d6e63] transition-colors"
              onClick={() => fetchOverview(token)}
            >
              Atualizar
            </button>
          </div>

          {!configured && (
            <div className="rounded-xl bg-[#fff7ed] border border-[#f3e5d0] p-4 text-sm text-[#7a5a3a]">
              Configure `SHEETS_WEBAPP_URL` e `SHEETS_TOKEN`. Veja o passo a passo em
              `docs/google-sheets.md`.
            </div>
          )}

          {needsAuth && (
            <div className="rounded-xl bg-[#fff1f2] border border-[#f5d0d5] p-4">
              <p className="text-sm text-[#9f1239] font-semibold">
                Admin token necessario
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input
                  className="px-4 py-2 rounded-lg border border-[#f5d0d5] min-w-[260px]"
                  placeholder="ADMIN_TOKEN"
                  value={tokenInput}
                  onChange={(event) => setTokenInput(event.target.value)}
                />
                <button
                  className="px-4 py-2 rounded-full bg-[#9f1239] text-white"
                  onClick={handleSaveToken}
                >
                  Salvar
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-sm text-[#b91c1c]">{error}</p>}
          {loading && <p className="text-sm text-[#8d6e63]">Carregando...</p>}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-6 grid gap-6 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e7ded3] bg-white p-6">
          <p className="text-sm text-[#8d6e63]">Total de leads</p>
          <p className="text-3xl font-black mt-2">{summary.totalLeads}</p>
        </div>
        <div className="rounded-2xl border border-[#e7ded3] bg-white p-6">
          <p className="text-sm text-[#8d6e63]">Leads 24h</p>
          <p className="text-3xl font-black mt-2">{summary.leadsLast24h}</p>
        </div>
        <div className="rounded-2xl border border-[#e7ded3] bg-white p-6">
          <p className="text-sm text-[#8d6e63]">Leads 7d</p>
          <p className="text-3xl font-black mt-2">{summary.leadsLast7d}</p>
        </div>
        <div className="rounded-2xl border border-[#e7ded3] bg-white p-6">
          <p className="text-sm text-[#8d6e63]">Score medio</p>
          <p className="text-3xl font-black mt-2">{summary.avgScore}</p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-12 grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e7ded3] bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-[#efe6db]">
            <h2 className="text-xl font-bold">Leads recentes</h2>
            <p className="text-sm text-[#8d6e63]">Ordenado por data.</p>
          </div>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf6f1] text-[#7a5a3a] sticky top-0">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nome</th>
                  <th className="px-4 py-3 font-semibold">Empresa</th>
                  <th className="px-4 py-3 font-semibold">Telefone</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Data</th>
                </tr>
              </thead>
              <tbody>
                {sortedLeads.length === 0 && (
                  <tr>
                    <td className="px-4 py-6 text-[#8d6e63]" colSpan={5}>
                      Nenhum lead ainda.
                    </td>
                  </tr>
                )}
                {sortedLeads.map((lead) => (
                  <tr key={lead.id} className="border-b border-[#f3ece4]">
                    <td className="px-4 py-3">
                      {lead.nome} {lead.sobrenome}
                    </td>
                    <td className="px-4 py-3">{lead.empresa}</td>
                    <td className="px-4 py-3">{lead.telefone}</td>
                    <td className="px-4 py-3">{lead.email || "-"}</td>
                    <td className="px-4 py-3">
                      {lead.createdAt ? new Date(lead.createdAt).toLocaleString() : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e7ded3] bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-[#efe6db]">
            <h2 className="text-xl font-bold">Resultados do quiz</h2>
            <p className="text-sm text-[#8d6e63]">Ultimas respostas registradas.</p>
          </div>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf6f1] text-[#7a5a3a] sticky top-0">
                <tr>
                  <th className="px-4 py-3 font-semibold">Lead</th>
                  <th className="px-4 py-3 font-semibold">Score</th>
                  <th className="px-4 py-3 font-semibold">Classificacao</th>
                  <th className="px-4 py-3 font-semibold">Data</th>
                </tr>
              </thead>
              <tbody>
                {sortedResults.length === 0 && (
                  <tr>
                    <td className="px-4 py-6 text-[#8d6e63]" colSpan={4}>
                      Nenhum resultado ainda.
                    </td>
                  </tr>
                )}
                {sortedResults.map((result) => (
                  <tr key={result.id} className="border-b border-[#f3ece4]">
                    <td className="px-4 py-3">{result.leadId || "-"}</td>
                    <td className="px-4 py-3">{result.scoreGeral}</td>
                    <td className="px-4 py-3">{result.classificacao}</td>
                    <td className="px-4 py-3">
                      {result.createdAt
                        ? new Date(result.createdAt).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
