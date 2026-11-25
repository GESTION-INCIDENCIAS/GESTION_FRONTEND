export interface KpiResumen {
  total: number;
  atendidos: number;
  pendientes: number;
  tasa_resolucion: string;
}

export interface ChartItem { label: string; value: number; color?: string; }