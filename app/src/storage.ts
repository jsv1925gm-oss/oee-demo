import AsyncStorage from '@react-native-async-storage/async-storage';
import { Downtime } from './types';

const SESSION_KEY = 'oee.session.v1';
const DOWNTIME_KEY = 'oee.downtimes.v1';

// false — при каждом запуске показывать экран входа (сессия не запоминается)
export const REMEMBER_SESSION = false;

export async function loadSession(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export async function saveSession(userId: string | null): Promise<void> {
  try {
    if (userId) {
      await AsyncStorage.setItem(SESSION_KEY, userId);
    } else {
      await AsyncStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // демо: ошибка хранилища не должна блокировать интерфейс
  }
}

export async function loadDowntimes(): Promise<Downtime[] | null> {
  try {
    const raw = await AsyncStorage.getItem(DOWNTIME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Downtime[]) : null;
  } catch {
    return null;
  }
}

export async function saveDowntimes(items: Downtime[]): Promise<void> {
  try {
    await AsyncStorage.setItem(DOWNTIME_KEY, JSON.stringify(items));
  } catch {
    // демо: молча игнорируем
  }
}
