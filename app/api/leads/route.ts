import { randomUUID } from "crypto";
import { appendLead } from "@/lib/sheets";
import { Lead } from "@/lib/types";

function normalizeLead(input: Partial<Lead>): Lead {
  const now = new Date().toISOString();

  return {
    id: input.id || randomUUID(),
    nome: (input.nome || "").trim(),
    sobrenome: (input.sobrenome || "").trim(),
    telefone: (input.telefone || "").trim(),
    empresa: (input.empresa || "").trim(),
    email: input.email?.trim() || "",
    createdAt: input.createdAt || now,
  };
}

function validateLead(lead: Lead): string | null {
  if (!lead.nome) return "nome_required";
  if (!lead.sobrenome) return "sobrenome_required";
  if (!lead.telefone) return "telefone_required";
  if (!lead.empresa) return "empresa_required";
  return null;
}

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload !== "object") {
    return Response.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const lead = normalizeLead(payload as Partial<Lead>);
  const error = validateLead(lead);
  if (error) {
    return Response.json({ ok: false, error }, { status: 400 });
  }

  try {
    await appendLead(lead);
  } catch (err) {
    const message = err instanceof Error ? err.message : "sheets_error";
    return Response.json({ ok: false, error: message }, { status: 503 });
  }

  return Response.json({ ok: true, leadId: lead.id });
}
