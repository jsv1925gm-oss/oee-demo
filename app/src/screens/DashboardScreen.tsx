import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, SectionTitle, SegmentedControl } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { LINES } from '../data/mock';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { cardShadow, colors, radius } from '../theme';
import { Period } from '../types';
import { initials, oeeColor } from '../utils/format';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Доброе утро';
  if (hour < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export default function DashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const { totalOee, oeeFor, metricsFor } = useData();
  const [period, setPeriod] = useState<Period>('day');

  const averageTrend = LINES.reduce((sum, line) => sum + line.trend, 0) / LINES.length;
  const trendText = `${averageTrend > 0 ? '+' : ''}${averageTrend
    .toFixed(1)
    .replace('.', ',')} п.п.`;
  const trendColor = averageTrend >= 0 ? colors.success : colors.danger;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.hello}>{greeting()},</Text>
            <Text style={styles.name}>{user ? user.name.split(' ')[0] : 'пользователь'}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user ? initials(user.name) : '—'}</Text>
          </View>
        </View>

        <SegmentedControl value={period} onChange={setPeriod} />

        <Card style={styles.summary}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>OEE площадки</Text>
              <Text style={styles.summaryValue}>{totalOee(period).toFixed(1)}%</Text>
              <Text style={styles.summaryCaption}>
                {period === 'day' ? 'за сегодня' : 'за последние 7 дней'}
              </Text>
            </View>
            <View style={[styles.trendPill, { backgroundColor: trendColor }]}>
              <Ionicons
                name={averageTrend >= 0 ? 'trending-up' : 'trending-down'}
                size={14}
                color={colors.white}
              />
              <Text style={styles.trendText}>{trendText}</Text>
            </View>
          </View>
        </Card>

        <SectionTitle>Линии</SectionTitle>

        {LINES.map((line) => {
          const oee = oeeFor(line.id, period);
          const metrics = metricsFor(line.id, period);
          return (
            <Pressable
              key={line.id}
              onPress={() => navigation.navigate('Line', { lineId: line.id })}
              style={({ pressed }) => [styles.linePress, pressed && styles.linePressed]}
            >
              <Card>
                <View style={styles.lineTop}>
                  <View style={styles.lineText}>
                    <Text style={styles.lineName}>{line.name}</Text>
                    <Text style={styles.lineProduct}>{line.product}</Text>
                  </View>
                  {line.active ? (
                    <View style={styles.oeeBlock}>
                      <Text style={[styles.oeeValue, { color: oeeColor(oee) }]}>
                        {oee.toFixed(1)}%
                      </Text>
                      <Text style={styles.oeeLabel}>OEE</Text>
                    </View>
                  ) : (
                    <View style={styles.idleBadge}>
                      <Text style={styles.idleBadgeText}>Нет заказов</Text>
                    </View>
                  )}
                </View>
                <View style={styles.lineBottom}>
                  {line.active ? (
                    <View style={styles.miniRow}>
                      <Text style={styles.miniMetric}>A {metrics.availability.toFixed(1)}%</Text>
                      <View style={styles.dot} />
                      <Text style={styles.miniMetric}>P {metrics.performance.toFixed(1)}%</Text>
                      <View style={styles.dot} />
                      <Text style={styles.miniMetric}>Q {metrics.quality.toFixed(1)}%</Text>
                    </View>
                  ) : (
                    <Text style={styles.idleNote}>Не оценивается в OEE площадки</Text>
                  )}
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </View>
              </Card>
            </Pressable>
          );
        })}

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
    paddingBottom: 28,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  headerText: {
    flex: 1,
  },
  hello: {
    fontSize: 13,
    color: colors.muted,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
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
  summary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    marginTop: 4,
    marginBottom: 6,
    ...cardShadow,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
  },
  summaryValue: {
    color: colors.white,
    fontSize: 44,
    fontWeight: '800',
    marginTop: 2,
  },
  summaryCaption: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  trendText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  linePress: {
    marginBottom: 10,
  },
  linePressed: {
    opacity: 0.92,
  },
  lineTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lineText: {
    flex: 1,
    paddingRight: 12,
  },
  lineName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  lineProduct: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  oeeBlock: {
    alignItems: 'flex-end',
  },
  oeeValue: {
    fontSize: 26,
    fontWeight: '800',
  },
  oeeLabel: {
    fontSize: 10,
    color: colors.muted,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  idleBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  idleBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  idleNote: {
    fontSize: 12,
    color: colors.muted,
  },
  lineBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  miniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniMetric: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  footer: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 11,
    marginTop: 10,
  },
});
