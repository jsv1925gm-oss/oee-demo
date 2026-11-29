import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { cardShadow, colors, radius } from '../theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!login.trim() || !password) {
      setError('Введите логин и пароль');
      return;
    }
    setError('');
    setBusy(true);
    const result = await signIn(login, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? 'Не удалось войти');
    }
  };

  const fillDemo = (value: string) => {
    setLogin(value);
    setPassword('1234');
    setError('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logo}>
            <Text style={styles.logoText}>OEE</Text>
          </View>
          <Text style={styles.title}>OEE Demo</Text>
          <Text style={styles.subtitle}>Эффективность производственных линий</Text>

          <View style={styles.card}>
            <View style={styles.field}>
              <Ionicons name="person-outline" size={18} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="Логин"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                value={login}
                onChangeText={(text) => {
                  setLogin(text);
                  setError('');
                }}
                editable={!busy}
                returnKeyType="next"
              />
            </View>
            <View style={styles.field}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="Пароль"
                placeholderTextColor={colors.muted}
                secureTextEntry
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError('');
                }}
                editable={!busy}
                returnKeyType="go"
                onSubmitEditing={submit}
              />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              onPress={submit}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                busy && styles.buttonDisabled,
              ]}
            >
              {busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buttonText}>Войти</Text>
              )}
            </Pressable>
          </View>

          <Text style={styles.demoTitle}>Демо-доступы</Text>
          <View style={styles.demoBox}>
            <Pressable style={styles.demoRow} onPress={() => fillDemo('master')}>
              <View>
                <Text style={styles.demoLogin}>master / 1234</Text>
                <Text style={styles.demoRole}>мастер смены — ввод простоев</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>
            <View style={styles.demoDivider} />
            <Pressable style={styles.demoRow} onPress={() => fillDemo('director')}>
              <View>
                <Text style={styles.demoLogin}>director / 1234</Text>
                <Text style={styles.demoRole}>директор — только просмотр</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>
          </View>

          <Text style={styles.footer}>Демо-версия · данные хранятся на устройстве</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  logo: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    ...cardShadow,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 15,
    color: colors.text,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginBottom: 10,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonPressed: {
    opacity: 0.88,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    marginTop: 24,
    marginBottom: 8,
  },
  demoBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
  },
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  demoLogin: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  demoRole: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  demoDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.muted,
    marginTop: 24,
  },
});
