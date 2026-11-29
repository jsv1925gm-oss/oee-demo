import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, SectionTitle } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { colors, radius } from '../theme';
import { initials, roleLabel } from '../utils/format';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { resetDowntimes } = useData();
  const [resetDone, setResetDone] = useState(false);

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(user.name)}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.position}>{user.position}</Text>
          <View style={styles.rolePill}>
            <Ionicons name="shield-checkmark-outline" size={13} color={colors.primary} />
            <Text style={styles.roleText}>{roleLabel(user.role)}</Text>
          </View>
        </Card>

        <Card>
          <SectionTitle>О приложении</SectionTitle>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Режим</Text>
            <Text style={styles.infoValue}>Демо-версия</Text>
          </View>
          <View style={[styles.infoRow, styles.infoBorder]}>
            <Text style={styles.infoLabel}>Данные</Text>
            <Text style={styles.infoValue}>Хранятся на устройстве</Text>
          </View>
          <View style={[styles.infoRow, styles.infoBorder]}>
            <Text style={styles.infoLabel}>Версия</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={[styles.infoRow, styles.infoBorder]}>
            <Text style={styles.infoLabel}>Платформа</Text>
            <Text style={styles.infoValue}>Android · веб</Text>
          </View>
        </Card>

        <Pressable
          onPress={() => {
            resetDowntimes();
            setResetDone(true);
          }}
          style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
        >
          <Ionicons name="refresh-outline" size={18} color={colors.primary} />
          <Text style={styles.resetText}>Сбросить демо-данные</Text>
        </Pressable>
        {resetDone ? (
          <Text style={styles.resetDone}>Демо-данные восстановлены</Text>
        ) : null}

        <Pressable
          onPress={signOut}
          style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={styles.logoutText}>Выйти</Text>
        </Pressable>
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
    gap: 12,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
  },
  name: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
    marginTop: 12,
  },
  position: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 3,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginTop: 10,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  infoBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.muted,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.card,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  resetDone: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.success,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.dangerSoft,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.danger,
  },
  pressed: {
    opacity: 0.9,
  },
});
