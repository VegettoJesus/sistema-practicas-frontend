export type KpiAccent = 'primary' | 'success' | 'warning' | 'danger' | 'purple' | 'info';

export interface Kpi {
  title: string;
  value: number;
  icon: string;
  accent: KpiAccent;
  colorClass?: string;
  trend?: string;
  trendType?: 'up' | 'down' | 'neutral';
  suffix?: string;
  subtitle?: string;
}

export interface CareerStat {
  name: string;
  count: number;
  percentage: number;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  time: Date;
  icon: string;
}

export interface DoughnutLegend {
  label: string;
  value: number;
  color: string;
}

export interface HolidayVM {
  id: string;
  fecha: string;
  nombre: string;
  tipo?: string;
}