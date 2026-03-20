import { randomUUID } from "crypto";
import { appendResult } from "@/lib/sheets";
import { QuizResult } from "@/lib/types";

type ResultPayload = Partial<QuizResult> & {
  answers?: Record<string, unknown>;
  atributoScores?: Record<string, unknown>;
};

function normalizeResult(input: ResultPayload): QuizResult {
  const now = new Date().toISOString();

  const answersJson = input.answers ? JSON.stringify(input.answers) : input.answersJson;
  const atributoScoresJson = input.atributoScores
    ? JSON.stringify(input.atributoScores)
    : input.atributoScoresJson;

  return {
    id: input.id || randomUUID(),
    leadId: input.leadId || "",
    scoreGeral: Number(input.scoreGeral ?? 0),
    classificacao: String(input.classificacao || ""),
    descriptorBonus: Number(input.descriptorBonus ?? 0),
    createdAt: input.createdAt || now,
    answersJson,
    atributoScoresJson,
  };
}

function validateResult(result: QuizResult): string | null {
  if (!Number.isFinite(result.scoreGeral)) return "score_invalid";
  if (!result.classificacao) return "classificacao_required";
  return null;
}

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as ResultPayload | null;
  if (!payload || typeof payload !== "object") {
    return Response.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const result = normalizeResult(payload);
  const error = validateResult(result);
  if (error) {
    return Response.json({ ok: false, error }, { status: 400 });
  }

  try {
    await appendResult(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "sheets_error";
    return Response.json({ ok: false, error: message }, { status: 503 });
  }

  return Response.json({ ok: true, resultId: result.id });
}
