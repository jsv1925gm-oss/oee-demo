export type Role = 'master' | 'director';

export interface User {
  id: string;
  login: string;
  password: string;
  name: string;
  position: string;
  role: Role;
}

export interface Metrics {
  availability: number;
  performance: number;
  quality: number;
}

export interface LineInfo {
  id: string;
  name: string;
  product: string;
  day: Metrics;
  week: Metrics;
  planDay: number;
  factDay: number;
  planWeek: number;
  factWeek: number;
  trend: number;
  active: boolean;
}

export type Period = 'day' | 'week';

export interface DowntimeCode {
  code: string;
  name: string;
}

export interface Downtime {
  id: string;
  lineId: string;
  code: string;
  reason: string;
  minutes: number;
  comment?: string;
  createdAt: string;
  author: string;
  source: 'seed' | 'user';
}
