import { Downtime, DowntimeCode, LineInfo, Period, User } from '../types';

export const DEMO_USERS: User[] = [
  {
    id: 'u-master',
    login: 'master',
    password: '1234',
    name: 'Иван Петров',
    position: 'Мастер смены',
    role: 'master',
  },
  {
    id: 'u-director',
    login: 'director',
    password: '1234',
    name: 'Сергей Иванов',
    position: 'Директор по производству',
    role: 'director',
  },
];

export const LINES: LineInfo[] = [
  {
    id: 'line-1',
    name: 'Линия №1',
    product: 'ПЭТ, 0,5–1,5 л',
    day: { availability: 87.5, performance: 92.0, quality: 99.1 },
    week: { availability: 84.2, performance: 90.6, quality: 98.9 },
    planDay: 180000,
    factDay: 164500,
    planWeek: 1050000,
    factWeek: 972000,
    trend: 1.2,
    active: true,
  },
  {
    id: 'line-2',
    name: 'Линия №2',
    product: 'Стекло, 0,33–0,5 л',
    day: { availability: 91.0, performance: 88.4, quality: 99.4 },
    week: { availability: 89.3, performance: 87.1, quality: 99.2 },
    planDay: 160000,
    factDay: 141200,
    planWeek: 940000,
    factWeek: 856000,
    trend: -0.8,
    active: true,
  },
  {
    id: 'line-3',
    name: 'Линия №3',
    product: 'ПЭТ, 5 л',
    day: { availability: 78.3, performance: 85.1, quality: 98.2 },
    week: { availability: 80.1, performance: 86.4, quality: 98.5 },
    planDay: 42000,
    factDay: 31900,
    planWeek: 245000,
    factWeek: 201000,
    trend: -2.4,
    active: true,
  },
  {
    id: 'line-4',
    name: 'Линия №4',
    product: 'ПЭТ, 1,0 л',
    day: { availability: 83.0, performance: 89.5, quality: 99.0 },
    week: { availability: 81.5, performance: 88.2, quality: 98.8 },
    planDay: 90000,
    factDay: 72000,
    planWeek: 525000,
    factWeek: 432000,
    trend: 0.9,
    active: true,
  },
];

export const OEE_TREND: Record<Period, { labels: string[]; values: number[] }> = {
  day: {
    labels: ['08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'],
    values: [74.2, 76.8, 79.1, 81.3, 78.6, 75.2, 73.8, 76.4, 78.9, 77.5, 76.9, 77.6],
  },
  week: {
    labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    values: [72.8, 74.1, 73.5, 76.2, 75.4, 76.9, 74.7],
  },
};

export const DOWNTIME_CODES: DowntimeCode[] = [
  { code: 'A01', name: 'Ожидание купажа / сиропа' },
  { code: 'A02', name: 'Промывка и переналадка' },
  { code: 'A05', name: 'Ремонт механических узлов' },
  { code: 'A06', name: 'Сбой автоматики и приводов' },
  { code: 'A07', name: 'Сбои роботов-укладчиков' },
  { code: 'A08', name: 'Недостаток воздуха (остановка)' },
  { code: 'A09', name: 'Отключение электроснабжения' },
  { code: 'A11', name: 'Отбор проб (Водоканал)' },
  { code: 'A12', name: 'Организационные причины' },
  { code: 'A13', name: 'Запуск / выход на режим' },
];

function daysAgo(days: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function seed(
  id: string,
  lineId: string,
  code: string,
  minutes: number,
  createdAt: string,
  comment?: string,
): Downtime {
  const found = DOWNTIME_CODES.find((item) => item.code === code);
  return {
    id,
    lineId,
    code,
    reason: found ? found.name : 'Прочее',
    minutes,
    comment,
    createdAt,
    author: 'Иван Петров',
    source: 'seed',
  };
}

export const SEED_DOWNTIMES: Downtime[] = [
  seed('dt-1', 'line-1', 'A05', 95, daysAgo(0, 9, 20), 'Ремонт поджимного узла прессформы'),
  seed('dt-2', 'line-1', 'A02', 70, daysAgo(0, 7, 40), 'Переход на другой напиток'),
  seed('dt-3', 'line-1', 'A01', 45, daysAgo(1, 11, 10), 'Ожидание готовности купажа'),
  seed('dt-4', 'line-1', 'A07', 30, daysAgo(2, 14, 0), 'Сбой робота-укладчика'),
  seed('dt-5', 'line-2', 'A06', 60, daysAgo(0, 10, 5), 'Сбой сервоприводов'),
  seed('dt-6', 'line-2', 'A02', 40, daysAgo(1, 8, 30), 'Промывка после сахарного напитка'),
  seed('dt-7', 'line-2', 'A12', 25, daysAgo(3, 15, 0), 'Недостаток грузчиков'),
  seed('dt-8', 'line-3', 'A01', 90, daysAgo(0, 12, 15), 'Ожидание пастеризации сахара'),
  seed('dt-9', 'line-3', 'A13', 80, daysAgo(1, 9, 0), 'Запуск после другого продукта'),
  seed('dt-10', 'line-3', 'A05', 55, daysAgo(2, 13, 30), 'Замена передающей ленты'),
  seed('dt-11', 'line-3', 'A11', 60, daysAgo(4, 11, 0), 'Отбор проб для Водоканала'),
  seed('dt-12', 'line-4', 'A02', 45, daysAgo(0, 8, 10), 'Переход на другой формат'),
  seed('dt-13', 'line-4', 'A05', 40, daysAgo(1, 13, 20), 'Наладка укупорочного узла'),
];
