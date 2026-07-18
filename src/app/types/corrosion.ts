export type CorrosionType =
  | 'Uniforme'
  | 'Pitting'
  | 'Galvânica'
  | 'Intergranular'
  | 'Por frestas'
  | 'Sob tensão'
  | 'Erosão'
  | 'Fadiga';

export type Severity = 'Baixa' | 'Moderada' | 'Alta' | 'Crítica';

export type Status = 'Aberta' | 'Em inspeção' | 'Em tratamento' | 'Concluída';

export type EquipmentType =
  | 'Tubulação'
  | 'Tanque'
  | 'Vaso de pressão'
  | 'Trocador de calor'
  | 'Bomba'
  | 'Válvula'
  | 'Estrutura metálica'
  | 'Reator';

export interface CorrosionIssue {
  id: string;
  title: string;
  description: string;
  equipment: EquipmentType;
  location: string;
  material: string;
  corrosionType: CorrosionType;
  severity: Severity;
  status: Status;

  // Medições técnicas
  thickness?: number; // mm
  originalThickness?: number; // mm
  corrosionRate?: number; // mm/ano
  affectedArea?: number; // m²

  // Proteção e tratamento
  protectionMethod: string;
  coatingCondition: string;
  treatment?: string;

  // Fatores ambientais
  temperature?: number; // °C
  humidity?: number; // %
  chemicalExposure?: string;

  // Imagens e anexos
  images?: string[];

  // Datas
  inspectionDate?: string;
  nextInspection?: string;
  createdAt: string;
  updatedAt?: string;

  // PCM
  riskLevel?: 'Baixo' | 'Médio' | 'Alto' | 'Muito Alto';
  recommendations?: string;
}
