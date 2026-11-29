import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, MetricBar, SectionTitle, SegmentedControl } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { LINES } from '../data/mock';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { colors, radius } from '../theme';
import { Period } from '../types';
import { formatDate, formatNumber, formatTime, oeeColor } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Line'>;

export default function LineScreen({ route, navigation }: Props) {
  const { lineId } = route.params;
  const line = LINES.find((item) => item.id === lineId);
  const { user } = useAuth();
  const { metricsFor, oeeFor, topReasons, episodesFor } = useData();
  const [period, setPeriod] = useState<Period>('day');

  useLayoutEffect(() => {
    if (line) navigation.setOptions({ title: line.name });
  }, [navigation, line]);

  if (!line) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Линия не найдена</Text>
      </View>
    );
  }

  if (!line.active) {
    return (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SegmentedControl value={period} onChange={setPeriod} />
        <Card>
          <View style={styles.idlePill}>
            <Text style={styles.idlePillText}>Нет заказов</Text>
          </View>
          <Text style={styles.idleTitle}>{line.name}</Text>
          <Text style={styles.idleText}>
            В выбранном периоде линия не работала: заказов не было. По методике такая остановка
            исключается из планового времени, и линия в OEE площадки не оценивается.
          </Text>
        </Card>
        <Card>
          <SectionTitle>Что это значит</SectionTitle>
          <Text style={styles.idleText}>
            Показатель 0 % здесь не ставится: он бы исказил средний OEE площадки. Когда линия
            получит заказы, для неё появятся план и простои, и она вернётся в расчёт.
          </Text>
        </Card>
      </ScrollView>
    );
  }

  const metrics = metricsFor(line.id, period);
  const oee = oeeFor(line.id, period);
  const reasons = topReasons(line.id, period);
  const episodes = episodesFor(line.id, period);
  const maxMinutes = reasons.length > 0 ? reasons[0].minutes : 1;
  const planPercent = Math.round((line.factDay / line.planDay) * 1000) / 10;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <SegmentedControl value={period} onChange={setPeriod} />

      <Card>
        <Text style={styles.heroLabel}>OEE линии</Text>
        <View style={styles.heroRow}>
          <Text style={[styles.heroValue, { color: oeeColor(oee) }]}>{oee.toFixed(1)}%</Text>
          <Text style={styles.heroCaption}>
            {period === 'day' ? 'за сегодня' : 'за 7 дней'}
          </Text>
        </View>
        <Text style={styles.heroProduct}>{line.product}</Text>
      </Card>

      <Card>
        <SectionTitle>Компоненты</SectionTitle>
        <MetricBar label="A — доступность" value={metrics.availability} />
        <MetricBar label="P — производительность" value={metrics.performance} />
        <MetricBar label="Q — качество" value={metrics.quality} />
      </Card>

      <Card>
        <SectionTitle>План и факт</SectionTitle>
        <View style={styles.planRow}>
          <View style={styles.planCell}>
            <Text style={styles.planLabel}>План, бут</Text>
            <Text style={styles.planValue}>{formatNumber(line.planDay)}</Text>
          </View>
          <View style={styles.planCell}>
            <Text style={styles.planLabel}>Факт, бут</Text>
            <Text style={styles.planValue}>{formatNumber(line.factDay)}</Text>
          </View>
          <View style={styles.planCell}>
            <Text style={styles.planLabel}>Выполнение</Text>
            <Text style={[styles.planValue, { color: oeeColor(planPercent) }]}>
              {planPercent.toFixed(1)}%
            </Text>
          </View>
        </View>
      </Card>

      <Card>
        <SectionTitle>Структура простоев</SectionTitle>
        {reasons.length === 0 ? (
          <Text style={styles.emptyText}>За период простоев нет</Text>
        ) : (
          reasons.map((reason) => (
            <View key={reason.code} style={styles.reasonRow}>
              <View style={styles.reasonHead}>
                <Text style={styles.reasonCode}>{reason.code}</Text>
                <Text style={styles.reasonName} numberOfLines={1}>
                  {reason.reason}
                </Text>
                <Text style={styles.reasonMinutes}>{reason.minutes} мин</Text>
              </View>
              <View style={styles.reasonTrack}>
                <View
                  style={[
                    styles.reasonFill,
                    {
                      width: `${Math.max(6, Math.round((reason.minutes / maxMinutes) * 100))}%` as `${number}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </Card>

      <Card>
        <SectionTitle>Эпизоды</SectionTitle>
        {episodes.length === 0 ? (
          <Text style={styles.emptyText}>Записей нет</Text>
        ) : (
          episodes.map((episode, index) => (
            <View
              key={episode.id}
              style={[styles.episodeRow, index > 0 && styles.episodeBorder]}
            >
              <View style={styles.episodeTime}>
                <Text style={styles.episodeDate}>{formatDate(episode.createdAt)}</Text>
                <Text style={styles.episodeClock}>{formatTime(episode.createdAt)}</Text>
              </View>
              <View style={styles.episodeBody}>
                <Text style={styles.episodeReason}>
                  <Text style={styles.episodeCode}>{episode.code}</Text> {episode.reason}
                </Text>
                {episode.comment ? (
                  <Text style={styles.episodeComment} numberOfLines={2}>
                    {episode.comment}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.episodeMinutes}>{episode.minutes} мин</Text>
            </View>
          ))
        )}
      </Card>

      {user?.role === 'master' ? (
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
          onPress={() => navigation.navigate('AddDowntime', { lineId: line.id })}
        >
          <Ionicons name="add-circle-outline" size={20} color={colors.white} />
          <Text style={styles.addButtonText}>Добавить простой</Text>
        </Pressable>
      ) : (
        <Text style={styles.viewerNote}>Ввод простоев доступен мастеру смены</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: colors.muted,
  },
  heroLabel: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: '600',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  heroValue: {
    fontSize: 46,
    fontWeight: '800',
    lineHeight: 52,
  },
  heroCaption: {
    fontSize: 12,
    color: colors.muted,
    paddingBottom: 8,
  },
  heroProduct: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  idlePill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  idlePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  idleTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    marginTop: 12,
  },
  idleText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    marginTop: 8,
  },
  planRow: {
    flexDirection: 'row',
    gap: 8,
  },
  planCell: {
    flex: 1,
  },
  planLabel: {
    fontSize: 11,
    color: colors.muted,
  },
  planValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginTop: 4,
  },
  reasonRow: {
    marginBottom: 10,
  },
  reasonHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  reasonCode: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  reasonName: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
  },
  reasonMinutes: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '600',
  },
  reasonTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  reasonFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.warning,
  },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    gap: 10,
  },
  episodeBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  episodeTime: {
    width: 44,
  },
  episodeDate: {
    fontSize: 11,
    color: colors.muted,
  },
  episodeClock: {
    fontSize: 11,
    color: colors.muted,
  },
  episodeBody: {
    flex: 1,
  },
  episodeReason: {
    fontSize: 13,
    color: colors.text,
  },
  episodeCode: {
    fontWeight: '700',
    color: colors.primary,
  },
  episodeComment: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  episodeMinutes: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    height: 50,
    borderRadius: radius.md,
    marginTop: 2,
  },
  addButtonPressed: {
    opacity: 0.9,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  viewerNote: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.muted,
  },
});
