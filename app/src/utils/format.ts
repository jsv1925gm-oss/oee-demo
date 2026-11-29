import { colors } from '../theme';
import { Metrics } from '../types';

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function oeeOf(metrics: Metrics): number {
  return round1((metrics.availability * metrics.performance * metrics.quality) / 10000);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString('ru-RU');
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export function oeeColor(value: number): string {
  if (value >= 85) return colors.success;
  if (value >= 70) return colors.warning;
  return colors.danger;
}

export function oeeSoftColor(value: number): string {
  if (value >= 85) return colors.successSoft;
  if (value >= 70) return colors.warningSoft;
  return colors.dangerSoft;
}

export function roleLabel(role: 'master' | 'director'): string {
  return role === 'master' ? 'Мастер смены' : 'Директор по производству';
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}
