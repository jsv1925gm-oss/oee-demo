import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import AddDowntimeScreen from '../screens/AddDowntimeScreen';
import DashboardScreen from '../screens/DashboardScreen';
import DirectorDashboardScreen from '../screens/DirectorDashboardScreen';
import LineScreen from '../screens/LineScreen';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { colors } from '../theme';

export type RootStackParamList = {
  Login: undefined;
  Tabs: undefined;
  Line: { lineId: string };
  AddDowntime: { lineId?: string } | undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  DirectorDashboard: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// На части Android-устройств safe-area-context отдаёт insets.bottom = 0,
// хотя системная навигация перекрывает низ экрана. Тогда считаем отступ
// как разницу между полной высотой экрана и областью окна.
function useTabBarBottomInset(): number {
  const insets = useSafeAreaInsets();
  if (insets.bottom > 0 || Platform.OS !== 'android') return insets.bottom;
  const screenHeight = Dimensions.get('screen').height;
  const windowHeight = Dimensions.get('window').height;
  return Math.max(0, screenHeight - windowHeight - insets.top);
}

function Tabs() {
  const { user } = useAuth();
  const bottomInset = useTabBarBottomInset();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: [
          styles.tabBar,
          { height: 60 + bottomInset, paddingBottom: 6 + bottomInset },
        ],
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color, size }) => {
          const icon =
            route.name === 'Dashboard'
              ? focused
                ? 'speedometer'
                : 'speedometer-outline'
              : route.name === 'DirectorDashboard'
                ? focused
                  ? 'bar-chart'
                  : 'bar-chart-outline'
                : focused
                  ? 'person'
                  : 'person-outline';
          return <Ionicons name={icon} color={color} size={size} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Обзор' }} />
      {user?.role === 'director' ? (
        <Tab.Screen
          name="DirectorDashboard"
          component={DirectorDashboardScreen}
          options={{ title: 'Дашборд' }}
        />
      ) : null}
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Профиль' }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Загрузка…</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      {!user ? (
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="Tabs"
            component={Tabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Line"
            component={LineScreen}
            options={{ title: 'Линия' }}
          />
          <Stack.Screen
            name="AddDowntime"
            component={AddDowntimeScreen}
            options={{ title: 'Ввод простоя', presentation: 'modal' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    gap: 12,
  },
  loadingText: {
    color: colors.muted,
    fontSize: 14,
  },
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 13,
    height: 14,
    flexShrink: 0,
    fontWeight: '600',
    marginTop: 2,
  },
});
