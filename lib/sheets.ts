import { Lead, QuizResult } from "@/lib/types";

export type SheetsConfig = {
  webAppUrl: string;
  token: string;
};

function getSheetsConfig(): SheetsConfig | null {
  const webAppUrl = process.env.SHEETS_WEBAPP_URL?.trim() || "";
  const token = process.env.SHEETS_TOKEN?.trim() || "";
  if (!webAppUrl || !token) return null;
  return { webAppUrl, token };
}

export function isSheetsConfigured(): boolean {
  return Boolean(getSheetsConfig());
}

async function callSheets<T>(
  action: string,
  method: "GET" | "POST",
  payload?: Record<string, unknown>,
): Promise<T> {
  const config = getSheetsConfig();
  if (!config) {
    throw new Error("sheets_not_configured");
  }

  const url = new URL(config.webAppUrl);
  url.searchParams.set("action", action);
  url.searchParams.set("token", config.token);

  const res = await fetch(url.toString(), {
    method,
    headers: { "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(payload || {}) : undefined,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  } & T;

  if (!data.ok) {
    throw new Error(data.error || "sheets_error");
  }

  return data;
}

export async function appendLead(lead: Lead): Promise<void> {
  await callSheets("append_lead", "POST", { lead });
}

export async function listLeads(): Promise<Lead[]> {
  const data = await callSheets<{ leads?: Lead[] }>("list_leads", "GET");
  return data.leads || [];
}

export async function appendResult(result: QuizResult): Promise<void> {
  await callSheets("append_result", "POST", { result });
}

export async function listResults(): Promise<QuizResult[]> {
  const data = await callSheets<{ results?: QuizResult[] }>("list_results", "GET");
  return data.results || [];
}
