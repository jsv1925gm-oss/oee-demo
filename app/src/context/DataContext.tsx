import React, { createContext, useContext, useEffect, useState } from 'react';
import { DOWNTIME_CODES, LINES, SEED_DOWNTIMES } from '../data/mock';
import { loadDowntimes, saveDowntimes } from '../storage';
import { Downtime, Metrics, Period } from '../types';
import { clamp, oeeOf } from '../utils/format';
import { useAuth } from './AuthContext';

interface AddDowntimeInput {
  lineId: string;
  code: string;
  minutes: number;
  comment?: string;
}

export interface ReasonSummary {
  code: string;
  reason: string;
  minutes: number;
}

export interface PlatformTotals {
  plan: number;
  fact: number;
  downtimeMinutes: number;
  downtimeCount: number;
  defectRate: number;
}

interface DataValue {
  downtimes: Downtime[];
  ready: boolean;
  addDowntime: (input: AddDowntimeInput) => void;
  resetDowntimes: () => void;
  metricsFor: (lineId: string, period: Period) => Metrics;
  oeeFor: (lineId: string, period: Period) => number;
  totalOee: (period: Period) => number;
  averageMetrics: (period: Period) => Metrics;
  totalsFor: (period: Period) => PlatformTotals;
  reasonsAll: (period: Period) => ReasonSummary[];
  topReasons: (lineId: string, period: Period) => ReasonSummary[];
  episodesFor: (lineId: string, period: Period) => Downtime[];
}

const DataContext = createContext<DataValue | undefined>(undefined);

function inPeriod(iso: string, period: Period): boolean {
  const date = new Date(iso);
  const now = new Date();
  if (period === 'day') {
    return date.toDateString() === now.toDateString();
  }
  const start = new Date();
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  return date >= start;
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [downtimes, setDowntimes] = useState<Downtime[]>(SEED_DOWNTIMES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const saved = await loadDowntimes();
      if (alive && saved && saved.length > 0) {
        setDowntimes(saved);
      }
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const addDowntime = ({ lineId, code, minutes, comment }: AddDowntimeInput) => {
    const codeInfo = DOWNTIME_CODES.find((item) => item.code === code);
    const item: Downtime = {
      id: `dt-${Date.now()}`,
      lineId,
      code,
      reason: codeInfo ? codeInfo.name : 'Прочее',
      minutes,
      comment: comment && comment.trim() ? comment.trim() : undefined,
      createdAt: new Date().toISOString(),
      author: user ? user.name : 'Пользователь',
      source: 'user',
    };
    setDowntimes((prev) => {
      const next = [item, ...prev];
      void saveDowntimes(next);
      return next;
    });
  };

  const resetDowntimes = () => {
    setDowntimes(SEED_DOWNTIMES);
    void saveDowntimes(SEED_DOWNTIMES);
  };

  const metricsFor = (lineId: string, period: Period): Metrics => {
    const line = LINES.find((item) => item.id === lineId);
    if (!line) return { availability: 0, performance: 0, quality: 0 };
    const base = period === 'day' ? line.day : line.week;
    const addedMinutes = downtimes
      .filter((item) => item.lineId === lineId && item.source === 'user')
      .reduce((sum, item) => sum + item.minutes, 0);
    const plannedMinutes = period === 'day' ? 720 : 720 * 7;
    const availability = clamp(base.availability - (addedMinutes / plannedMinutes) * 100, 0, 100);
    return {
      availability: Math.round(availability * 10) / 10,
      performance: base.performance,
      quality: base.quality,
    };
  };

  const oeeFor = (lineId: string, period: Period): number => oeeOf(metricsFor(lineId, period));

  const averageMetrics = (period: Period): Metrics => {
    const active = LINES.filter((line) => line.active);
    const totalFact = active.reduce(
      (sum, line) => sum + (period === 'day' ? line.factDay : line.factWeek),
      0,
    );
    if (totalFact === 0) return { availability: 0, performance: 0, quality: 0 };
    const weighted = (key: keyof Metrics): number =>
      active.reduce((sum, line) => {
        const fact = period === 'day' ? line.factDay : line.factWeek;
        const value = metricsFor(line.id, period)[key];
        return sum + value * fact;
      }, 0) / totalFact;
    return {
      availability: Math.round(weighted('availability') * 10) / 10,
      performance: Math.round(weighted('performance') * 10) / 10,
      quality: Math.round(weighted('quality') * 10) / 10,
    };
  };

  const totalOee = (period: Period): number => oeeOf(averageMetrics(period));

  const totalsFor = (period: Period): PlatformTotals => {
    const active = LINES.filter((line) => line.active);
    const plan = active.reduce(
      (sum, line) => sum + (period === 'day' ? line.planDay : line.planWeek),
      0,
    );
    const fact = active.reduce(
      (sum, line) => sum + (period === 'day' ? line.factDay : line.factWeek),
      0,
    );
    const defects = active.reduce((sum, line) => {
      const quality = period === 'day' ? line.day.quality : line.week.quality;
      const output = period === 'day' ? line.factDay : line.factWeek;
      return sum + (output * (100 - quality)) / 100;
    }, 0);
    const periodDowntimes = downtimes.filter((item) => inPeriod(item.createdAt, period));
    return {
      plan,
      fact,
      downtimeMinutes: periodDowntimes.reduce((sum, item) => sum + item.minutes, 0),
      downtimeCount: periodDowntimes.length,
      defectRate: fact > 0 ? Math.round((defects / fact) * 1000) / 10 : 0,
    };
  };

  const reasonsAll = (period: Period): ReasonSummary[] => {
    const grouped = new Map<string, ReasonSummary>();
    downtimes
      .filter((item) => inPeriod(item.createdAt, period))
      .forEach((item) => {
        const current = grouped.get(item.code);
        if (current) {
          current.minutes += item.minutes;
        } else {
          grouped.set(item.code, { code: item.code, reason: item.reason, minutes: item.minutes });
        }
      });
    return Array.from(grouped.values()).sort((a, b) => b.minutes - a.minutes);
  };

  const topReasons = (lineId: string, period: Period): ReasonSummary[] => {
    const grouped = new Map<string, ReasonSummary>();
    downtimes
      .filter((item) => item.lineId === lineId && inPeriod(item.createdAt, period))
      .forEach((item) => {
        const current = grouped.get(item.code);
        if (current) {
          current.minutes += item.minutes;
        } else {
          grouped.set(item.code, { code: item.code, reason: item.reason, minutes: item.minutes });
        }
      });
    return Array.from(grouped.values()).sort((a, b) => b.minutes - a.minutes);
  };

  const episodesFor = (lineId: string, period: Period): Downtime[] =>
    downtimes
      .filter((item) => item.lineId === lineId && inPeriod(item.createdAt, period))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <DataContext.Provider
      value={{
        downtimes,
        ready,
        addDowntime,
        resetDowntimes,
        metricsFor,
        oeeFor,
        totalOee,
        averageMetrics,
        totalsFor,
        reasonsAll,
        topReasons,
        episodesFor,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData должен использоваться внутри DataProvider');
  return ctx;
}
