import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Card, SectionTitle } from '../components/ui';
import { useData } from '../context/DataContext';
import { DOWNTIME_CODES, LINES } from '../data/mock';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { colors, radius } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AddDowntime'>;

export default function AddDowntimeScreen({ route, navigation }: Props) {
  const { addDowntime } = useData();
  const [lineId, setLineId] = useState(
    route.params?.lineId ?? LINES.find((line) => line.active)?.id ?? LINES[0].id,
  );
  const [code, setCode] = useState<string | null>(null);
  const [minutes, setMinutes] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const save = () => {
    const parsed = Number(minutes.replace(',', '.'));
    if (!code) {
      setError('Выберите причину простоя');
      return;
    }
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 720) {
      setError('Длительность — от 1 до 720 минут');
      return;
    }
    addDowntime({ lineId, code, minutes: Math.round(parsed), comment });
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Card>
          <SectionTitle>Линия</SectionTitle>
          <View style={styles.chips}>
            {LINES.filter((line) => line.active).map((line) => {
              const active = line.id === lineId;
              return (
                <Pressable
                  key={line.id}
                  onPress={() => setLineId(line.id)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {line.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card>
          <SectionTitle>Причина простоя</SectionTitle>
          {DOWNTIME_CODES.map((item) => {
            const active = item.code === code;
            return (
              <Pressable
                key={item.code}
                onPress={() => {
                  setCode(item.code);
                  setError('');
                }}
                style={[styles.reasonRow, active && styles.reasonRowActive]}
              >
                <View style={[styles.radio, active && styles.radioActive]}>
                  {active ? <View style={styles.radioDot} /> : null}
                </View>
                <Text style={styles.reasonCode}>{item.code}</Text>
                <Text style={styles.reasonName}>{item.name}</Text>
              </Pressable>
            );
          })}
        </Card>

        <Card>
          <SectionTitle>Длительность</SectionTitle>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={minutes}
              onChangeText={(text) => {
                setMinutes(text.replace(/[^0-9]/g, ''));
                setError('');
              }}
              placeholder="0"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              maxLength={4}
            />
            <Text style={styles.inputSuffix}>минут</Text>
          </View>
        </Card>

        <Card>
          <SectionTitle>Комментарий</SectionTitle>
          <TextInput
            style={styles.commentInput}
            value={comment}
            onChangeText={setComment}
            placeholder="Необязательно: что произошло"
            placeholderTextColor={colors.muted}
            multiline
            textAlignVertical="top"
          />
        </Card>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          onPress={save}
          style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}
        >
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.white} />
          <Text style={styles.saveButtonText}>Сохранить простой</Text>
        </Pressable>

        <Text style={styles.note}>Запись сохранится на устройстве и попадёт в отчёт по линии</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    marginBottom: 2,
  },
  reasonRowActive: {
    backgroundColor: colors.primarySoft,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  reasonCode: {
    width: 34,
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  reasonName: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: 46,
    fontSize: 16,
    color: colors.text,
  },
  inputSuffix: {
    fontSize: 13,
    color: colors.muted,
  },
  commentInput: {
    minHeight: 72,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    textAlign: 'center',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    height: 50,
    borderRadius: radius.md,
  },
  saveButtonPressed: {
    opacity: 0.9,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  note: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.muted,
  },
});
