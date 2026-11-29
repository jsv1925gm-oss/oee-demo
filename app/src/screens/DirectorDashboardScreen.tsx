import { Ionicons } from '@expo/vector-icons';
import React, { ComponentProps, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarRow, LineChart, RingGauge } from '../components/charts';
import { Card, SectionTitle, SegmentedControl } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { LINES, OEE_TREND } from '../data/mock';
import { colors, radius } from '../theme';
import { Period } from '../types';
import { formatNumber, initials, oeeColor, round1 } from '../utils/format';

type IconName = ComponentProps<typeof Ionicons>['name'];

function KpiTile({
  icon,
  label,
  value,
  caption,
}: {
  icon: IconName;
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <Card style={styles.kpi}>
      <View style={styles.kpiHead}>
        <Text style={styles.kpiLabel}>{label}</Text>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiCaption}>{caption}</Text>
    </Card>
  );
}

function Insight({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.insight}>
      <Ionicons name={icon} size={16} color={colors.primary} style={styles.insightIcon} />
      <Text style={styles.insightText}>{text}</Text>
    </View>
  );
}

export default function DirectorDashboardScreen() {
  const { user } = useAuth();
  const { totalOee, oeeFor, averageMetrics, totalsFor, reasonsAll } = useData();
  const [period, setPeriod] = useState<Period>('day');

  const oee = totalOee(period);
  const metrics = averageMetrics(period);
  const totals = totalsFor(period);
  const reasons = reasonsAll(period);
  const topReasons = reasons.slice(0, 5);
  const maxMinutes = topReasons[0]?.minutes ?? 1;
  const totalMinutes = reasons.reduce((sum, item) => sum + item.minutes, 0);

  const lines = LINES.filter((line) => line.active).map((line) => {
    const plan = period === 'day' ? line.planDay : line.planWeek;
    const fact = period === 'day' ? line.factDay : line.factWeek;
    return {
      line,
      oee: oeeFor(line.id, period),
      planPct: plan > 0 ? round1((fact / plan) * 100) : 0,
      fact,
    };
  });
  const ranked = [...lines].sort((a, b) => b.oee - a.oee);
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  const avgTrend = round1(
    lines.reduce((sum, item) => sum + item.line.trend, 0) / Math.max(1, lines.length),
  );
  const planPct = totals.plan > 0 ? round1((totals.fact / totals.plan) * 100) : 0;
  const trend = OEE_TREND[period];

  const deltaPositive = avgTrend >= 0;
  const deltaColor = deltaPositive ? colors.success : colors.danger;
  const deltaSoft = deltaPositive ? colors.successSoft : colors.dangerSoft;
  const deltaText = `${deltaPositive ? '+' : ''}${avgTrend.toFixed(1).replace('.', ',')} п.п.`;

  let running = 0;
  const reasonRows = topReasons.map((item) => {
    running += item.minutes;
    return {
      ...item,
      cumulative: totalMinutes > 0 ? Math.round((running / totalMinutes) * 100) : 0,
    };
  });
  const topShare =
    topReasons[0] && totalMinutes > 0
      ? Math.round((topReasons[0].minutes / totalMinutes) * 100)
      : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.hello}>Дашборд · {user?.position ?? 'директор'}</Text>
            <Text style={styles.name}>{user ? user.name : 'Директор'}</Text>
            <Text style={styles.date}>
              {new Date().toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user ? initials(user.name) : '—'}</Text>
          </View>
        </View>

        <SegmentedControl value={period} onChange={setPeriod} />

        <Card style={styles.hero}>
          <View style={styles.heroRow}>
            <View style={styles.heroText}>
              <Text style={styles.heroLabel}>OEE площадки</Text>
              <Text style={styles.heroValue}>{oee.toFixed(1)}%</Text>
              <View style={[styles.delta, { backgroundColor: deltaSoft }]}>
                <Ionicons
                  name={deltaPositive ? 'trending-up' : 'trending-down'}
                  size={13}
                  color={deltaColor}
                />
                <Text style={[styles.deltaText, { color: deltaColor }]}>{deltaText}</Text>
              </View>
              <Text style={styles.heroCaption}>
                {period === 'day' ? 'за сегодня' : 'за 7 дней'} · взвешено по выпуску
              </Text>
            </View>
            <RingGauge value={oee} size={106} strokeWidth={10}>
              <Ionicons name="speedometer-outline" size={30} color={colors.primary} />
            </RingGauge>
          </View>
        </Card>

        <View style={styles.kpiGrid}>
          <KpiTile
            icon="cube-outline"
            label="Выпуск"
            value={formatNumber(totals.fact)}
            caption={`из ${formatNumber(totals.plan)} · ${planPct}%`}
          />
          <KpiTile
            icon="time-outline"
            label="Простои"
            value={`${formatNumber(totals.downtimeMinutes)} мин`}
            caption={`${totals.downtimeCount} эпизодов`}
          />
          <KpiTile
            icon="alert-circle-outline"
            label="Брак"
            value={`${totals.defectRate.toFixed(1)}%`}
            caption="доля от выпуска"
          />
          <KpiTile
            icon="git-branch-outline"
            label="Линии"
            value={`${lines.length}`}
            caption={
              best && worst
                ? `лучшая ${best.line.name.replace('Линия №', '№')} · ${best.oee.toFixed(1)}%`
                : 'нет данных'
            }
          />
        </View>

        <SectionTitle>Динамика</SectionTitle>
        <Card>
          <View style={styles.cardHead}>
            <View style={styles.cardHeadText}>
              <Text style={styles.cardTitle}>
                OEE по {period === 'day' ? 'часам' : 'дням'}
              </Text>
              <Text style={styles.cardSub}>демонстрационный ряд</Text>
            </View>
            <Text style={styles.cardHint}>{period === 'day' ? 'смена' : 'неделя'}</Text>
          </View>
          <LineChart labels={trend.labels} values={trend.values} />
        </Card>

        <SectionTitle>Компоненты OEE</SectionTitle>
        <Card>
          <Text style={styles.cardSub}>средневзвешенные по выпуску</Text>
          <BarRow
            label="A · Доступность"
            value={metrics.availability}
            text={`${metrics.availability.toFixed(1)}%`}
          />
          <BarRow
            label="P · Производительность"
            value={metrics.performance}
            text={`${metrics.performance.toFixed(1)}%`}
          />
          <BarRow
            label="Q · Качество"
            value={metrics.quality}
            text={`${metrics.quality.toFixed(1)}%`}
          />
          <Text style={styles.note}>OEE = A × P × Q. Компоненты взвешены по фактическому выпуску.</Text>
        </Card>

        <SectionTitle>Линии</SectionTitle>
        <Card>
          {lines.map((item) => (
            <BarRow
              key={item.line.id}
              label={`${item.line.name} · ${item.line.product}`}
              value={item.oee}
              text={`OEE ${item.oee.toFixed(1)}%`}
              caption={`план ${item.planPct.toFixed(0)}% · факт ${formatNumber(item.fact)}`}
              color={oeeColor(item.oee)}
            />
          ))}
        </Card>

        <SectionTitle>Причины простоев</SectionTitle>
        <Card>
          <View style={styles.cardHead}>
            <View style={styles.cardHeadText}>
              <Text style={styles.cardTitle}>Топ причин</Text>
              <Text style={styles.cardSub}>
                {period === 'day' ? 'за сегодня' : 'за 7 дней'}
              </Text>
            </View>
            <Text style={styles.cardHint}>{formatNumber(totalMinutes)} мин</Text>
          </View>
          {reasonRows.length === 0 ? (
            <Text style={styles.empty}>Простоев за период нет.</Text>
          ) : (
            reasonRows.map((item) => (
              <BarRow
                key={item.code}
                label={item.reason}
                value={(item.minutes / maxMinutes) * 100}
                text={`${formatNumber(item.minutes)} мин`}
                caption={`${item.code} · накоплено ${item.cumulative}%`}
              />
            ))
          )}
        </Card>

        <SectionTitle>Что видно</SectionTitle>
        <Card style={styles.insightsCard}>
          {topReasons[0] ? (
            <Insight
              icon="alert-circle-outline"
              text={`Главная причина — ${topReasons[0].reason}: ${formatNumber(
                topReasons[0].minutes,
              )} мин, ${topShare}% всех простоев.`}
            />
          ) : (
            <Insight icon="checkmark-circle-outline" text="Простоев за период не зафиксировано." />
          )}
          {worst ? (
            <Insight
              icon="trending-down"
              text={`Ниже всего OEE у ${worst.line.name} — ${worst.oee.toFixed(1)}%.`}
            />
          ) : null}
          <Insight
            icon="checkmark-circle-outline"
            text={`План выпуска выполнен на ${planPct}%: ${formatNumber(
              totals.fact,
            )} из ${formatNumber(totals.plan)}.`}
          />
        </Card>

        <Text style={styles.footer}>Данные демонстрационные · OEE = A × P × Q</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerText: {
    flex: 1,
  },
  hello: {
    fontSize: 12,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.text,
    marginTop: 3,
  },
  date: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 15,
  },
  hero: {
    marginTop: 4,
    marginBottom: 4,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroText: {
    flex: 1,
  },
  heroLabel: {
    fontSize: 13,
    color: colors.muted,
  },
  heroValue: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
    lineHeight: 54,
  },
  delta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginTop: 4,
  },
  deltaText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroCaption: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 6,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginTop: 2,
  },
  kpi: {
    width: '48%',
    padding: 14,
  },
  kpiHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  kpiLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    marginTop: 6,
  },
  kpiCaption: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },
  cardHeadText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  cardSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  cardHint: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '700',
  },
  note: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
    lineHeight: 15,
  },
  empty: {
    fontSize: 13,
    color: colors.muted,
    paddingVertical: 6,
  },
  insightsCard: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  insightIcon: {
    marginTop: 2,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },
  footer: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 11,
    marginTop: 8,
  },
});
