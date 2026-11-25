export interface SlaResumen {
  en_plazo: number;
  vencidos: number;
  total: number;
  porcentaje: string;
}

export interface TiempoItem { label: string; value: number; }