export interface Lead {
  id: string;
  nome: string;
  sobrenome: string;
  telefone: string;
  empresa: string;
  email?: string;
  createdAt: string;
}

export interface QuizResult {
  id: string;
  leadId?: string;
  scoreGeral: number;
  classificacao: string;
  descriptorBonus: number;
  createdAt: string;
  answersJson?: string;
  atributoScoresJson?: string;
}

export interface QuizAnswer {
  saborIntensity: number;
  saborDescriptors: string[];
  docuraIntensity: number;
  acidezIntensity: number;
  acidezTipo?: string;
  retrogostoIntensity: number;
  retrogostoQualidade?: string;
  corpoIntensity: number;
  corpoTextura?: string;
}

export interface FichaTecnica {
  sabor: {
    intensity: number;
    descriptors: string[];
  };
  docura: {
    intensity: number;
  };
  acidez: {
    intensity: number;
    tipo: string;
  };
  retrogosto: {
    intensity: number;
    qualidade: string;
  };
  corpo: {
    intensity: number;
    textura: string;
  };
}

export interface SensorialClassification {
  label: string;
  min: number;
  max: number;
  feedback: string;
}

export interface ScoreResult {
  scoreGeral: number;
  classificacao: SensorialClassification;
  descriptorBonus: number;
  atributoScores: {
    sabor: number;
    docura: number;
    acidez: number;
    retrogosto: number;
    corpo: number;
  };
}
