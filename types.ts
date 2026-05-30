
export enum Channel {
  TV_REG_LOCAL = 'TV REG Y LOCAL',
  TV_NACIONAL = 'TV NACIONAL',
  RADIO = 'RADIO',
  REVISTAS = 'REVISTAS',
  PUB_EXTERIOR = 'PUB EXTERIOR',
  PERIODICOS = 'PERIODICOS'
}

export interface AdDataPoint {
  year: number;
  month: string;
  monthIdx: number; // 0-11
  date: string; // YYYY-MM
  [Channel.TV_REG_LOCAL]: number;
  [Channel.TV_NACIONAL]: number;
  [Channel.RADIO]: number;
  [Channel.REVISTAS]: number;
  [Channel.PUB_EXTERIOR]: number | null;
  [Channel.PERIODICOS]: number | null;
}

export interface ImputedDataPoint extends AdDataPoint {
  [Channel.PUB_EXTERIOR]: number;
  [Channel.PERIODICOS]: number;
  isImputed_PUB_EXT: boolean;
  isImputed_PER: boolean;
  totalInvestment: number;
}

export interface ForecastPoint {
  date: string;
  actual?: number;
  ets?: number;
  sarima?: number;
}

export interface ModelMetrics {
  name: string;
  mape: number;
  recommendation: string;
}

export interface DecompositionPoint {
  date: string;
  original: number;
  trend: number;
  seasonal: number;
  residue: number;
}
