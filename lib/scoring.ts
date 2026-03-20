import { SENSORIAL_CLASSIFICATIONS } from "@/lib/constants";
import { FichaTecnica, QuizAnswer, ScoreResult, SensorialClassification } from "@/lib/types";

const SCORE_WEIGHTS = {
  sabor: 0.25,
  docura: 0.25,
  acidez: 0.2,
  retrogosto: 0.15,
  corpo: 0.15,
} as const;

export function calculateAttributeScore(resposta: number, ficha: number): number {
  const diff = Math.abs(resposta - ficha);
  return Math.max(0, 100 - (diff / 10) * 100);
}

export function getSensorialClassification(
  score: number,
  classes: SensorialClassification[] = SENSORIAL_CLASSIFICATIONS,
): SensorialClassification {
  const roundedScore = Math.max(0, Math.min(100, Math.round(score)));

  return (
    classes.find(
      (classification) =>
        roundedScore >= classification.min && roundedScore <= classification.max,
    ) ?? classes[0]
  );
}

export function calculateDescriptorBonus(
  selectedDescriptors: string[],
  fichaDescriptors: string[],
): number {
  const normalizedFicha = new Set(fichaDescriptors.map((item) => item.toLowerCase()));
  const matches = selectedDescriptors.filter((item) =>
    normalizedFicha.has(item.toLowerCase()),
  ).length;
  return matches * 2;
}

export function calculateScore(
  answers: QuizAnswer,
  fichaTecnica: FichaTecnica,
): ScoreResult {
  const atributoScores = {
    sabor: calculateAttributeScore(answers.saborIntensity, fichaTecnica.sabor.intensity),
    docura: calculateAttributeScore(answers.docuraIntensity, fichaTecnica.docura.intensity),
    acidez: calculateAttributeScore(answers.acidezIntensity, fichaTecnica.acidez.intensity),
    retrogosto: calculateAttributeScore(
      answers.retrogostoIntensity,
      fichaTecnica.retrogosto.intensity,
    ),
    corpo: calculateAttributeScore(answers.corpoIntensity, fichaTecnica.corpo.intensity),
  };

  const weightedScore =
    atributoScores.sabor * SCORE_WEIGHTS.sabor +
    atributoScores.docura * SCORE_WEIGHTS.docura +
    atributoScores.acidez * SCORE_WEIGHTS.acidez +
    atributoScores.retrogosto * SCORE_WEIGHTS.retrogosto +
    atributoScores.corpo * SCORE_WEIGHTS.corpo;

  const descriptorBonus = calculateDescriptorBonus(
    answers.saborDescriptors,
    fichaTecnica.sabor.descriptors,
  );

  const scoreGeral = Math.min(100, weightedScore + descriptorBonus);
  const classificacao = getSensorialClassification(scoreGeral);

  return {
    scoreGeral: Number(scoreGeral.toFixed(2)),
    classificacao,
    descriptorBonus,
    atributoScores,
  };
}
