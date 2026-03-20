import { FichaTecnica, SensorialClassification } from "@/lib/types";

export const PASCUTI_COLORS = {
  black: "#1A1A1A",
  diamond: "#D4712A",
  navy: "#1B2A4A",
  offWhite: "#F5F5F0",
  olive: "#5A7247",
} as const;

export const FICHA_TECNICA_PLACEHOLDER: FichaTecnica = {
  sabor: {
    intensity: 7,
    descriptors: ["Chocolate", "Caramelo", "Nozes"],
  },
  docura: {
    intensity: 8,
  },
  acidez: {
    intensity: 5,
    tipo: "Frutada/suave",
  },
  retrogosto: {
    intensity: 7,
    qualidade: "Agradavel",
  },
  corpo: {
    intensity: 6,
    textura: "Aveludado/sedoso",
  },
};

export const SAMUEL_GUIDED_TASTING_TIPS = [
  {
    key: "sabor",
    title: "Sabor",
    tip: "Dê um gole curto, espalhe o cafe por toda a boca e repare no primeiro impacto. Pense em familia de sabores: chocolate, caramelo, nozes, frutas ou floral.",
  },
  {
    key: "docura",
    title: "Docura",
    tip: "Sem acucar, perceba a docura natural. Quando a torra esta bem feita, o cafe pode lembrar mel, rapadura ou caramelo, mesmo sem adoçar.",
  },
  {
    key: "acidez",
    title: "Acidez",
    tip: "Acidez nao e defeito e nao e amargor. Observe se aparece um brilho frutado, como citricos ou frutas maduras, trazendo vivacidade para a xicara.",
  },
  {
    key: "retrogosto",
    title: "Retrogosto",
    tip: "Depois de engolir, observe o que fica. Um bom retrogosto permanece por alguns segundos e deixa uma lembranca agradavel do cafe.",
  },
  {
    key: "corpo",
    title: "Sensacao na Boca",
    tip: "Repare na textura: mais leve, mais cremosa ou mais aveludada. O corpo e a sensacao fisica do cafe na boca, nao apenas o sabor.",
  },
] as const;

export const SENSORIAL_CLASSIFICATIONS: SensorialClassification[] = [
  {
    label: "Paladar Iniciante",
    min: 0,
    max: 30,
    feedback:
      "Seu paladar esta comecando a jornada. Continue degustando com atencao que sua percepcao vai evoluir rapido.",
  },
  {
    label: "Paladar Atento",
    min: 31,
    max: 60,
    feedback:
      "Boa base sensorial. Voce ja identifica sinais importantes e esta no caminho para leituras mais precisas.",
  },
  {
    label: "Paladar Apurado",
    min: 61,
    max: 85,
    feedback:
      "Otima leitura de xicara. Seu paladar esta bem calibrado e ja conversa com os criterios tecnicos de degustacao.",
  },
  {
    label: "Paladar de Especialista",
    min: 86,
    max: 100,
    feedback:
      "Percepcao de alto nivel. Sua leitura sensorial esta muito alinhada ao olhar tecnico de um mestre torrador.",
  },
];
