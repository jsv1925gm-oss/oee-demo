import React, { useId } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Line,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { colors, radius } from '../theme';
import { oeeColor } from '../utils/format';

interface LineChartProps {
  labels: string[];
  values: number[];
  height?: number;
  color?: string;
}

export function LineChart({
  labels,
  values,
  height = 190,
  color = colors.primary,
}: LineChartProps) {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.max(240, windowWidth - 64);
  const gradientId = `oee-area-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const left = 36;
  const right = 14;
  const top = 22;
  const bottom = 26;
  const plotW = width - left - right;
  const plotH = height - top - bottom;

  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  const min = Math.max(0, Math.floor((lowest - 5) / 10) * 10);
  const max = Math.min(100, Math.ceil((highest + 5) / 10) * 10);
  const span = Math.max(10, max - min);

  const x = (index: number) =>
    values.length === 1 ? left + plotW / 2 : left + (plotW * index) / (values.length - 1);
  const y = (value: number) => top + plotH - ((value - min) / span) * plotH;

  const linePath = values
    .map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(value).toFixed(1)}`)
    .join(' ');
  const lastIndex = values.length - 1;
  const areaPath = `${linePath} L${x(lastIndex).toFixed(1)},${top + plotH} L${x(0).toFixed(1)},${
    top + plotH
  } Z`;

  const ticks = [max, Math.round((max + min) / 2), min];
  const labelStep = Math.max(1, Math.ceil(labels.length / 6));

  return (
    <View
      accessible
      accessibilityLabel={`График OEE: от ${values[0]} до ${values[lastIndex]} процентов`}
    >
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.16" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {ticks.map((tick) => (
          <React.Fragment key={tick}>
            <Line
              x1={left}
              y1={y(tick)}
              x2={width - right}
              y2={y(tick)}
              stroke={colors.border}
              strokeWidth={1}
            />
            <SvgText
              x={left - 6}
              y={y(tick) + 4}
              textAnchor="end"
              fontSize={9}
              fill={colors.muted}
            >
              {tick}%
            </SvgText>
          </React.Fragment>
        ))}

        <Path d={areaPath} fill={`url(#${gradientId})`} />
        <Path
          d={linePath}
          stroke={color}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />

        <Circle
          cx={x(lastIndex)}
          cy={y(values[lastIndex])}
          r={4}
          fill={color}
          stroke={colors.card}
          strokeWidth={2}
        />
        <SvgText
          x={x(lastIndex) - 6}
          y={y(values[lastIndex]) - 10}
          textAnchor="end"
          fontSize={10}
          fontWeight="700"
          fill={colors.text}
        >
          {values[lastIndex].toFixed(1)}%
        </SvgText>

        {labels.map((label, index) => {
          if (index % labelStep !== 0 && index !== lastIndex) return null;
          return (
            <SvgText
              key={`${label}-${index}`}
              x={x(index)}
              y={height - 6}
              textAnchor="middle"
              fontSize={9}
              fill={colors.muted}
            >
              {label}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}

interface RingGaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}

export function RingGauge({ value, size = 96, strokeWidth = 9, children }: RingGaugeProps) {
  const radiusValue = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radiusValue;
  const safeValue = Math.max(0, Math.min(100, value));
  const offset = circumference * (1 - safeValue / 100);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radiusValue}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={radiusValue}
          stroke={oeeColor(value)}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <View style={styles.ringCenter}>{children}</View>
    </View>
  );
}

interface BarRowProps {
  label: string;
  value: number;
  text: string;
  caption?: string;
  color?: string;
}

export function BarRow({
  label,
  value,
  text,
  caption,
  color = colors.primary,
}: BarRowProps) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.barRow}>
      <View style={styles.barHead}>
        <Text style={styles.barLabel} numberOfLines={2}>
          {label}
        </Text>
        <Text style={styles.barValue}>{text}</Text>
      </View>
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            { width: `${percent}%` as `${number}%`, backgroundColor: color },
          ]}
        />
      </View>
      {caption ? <Text style={styles.barCaption}>{caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ringCenter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barRow: {
    marginBottom: 12,
  },
  barHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 5,
  },
  barLabel: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
  },
  barValue: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '700',
  },
  barTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barCaption: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 4,
  },
});
