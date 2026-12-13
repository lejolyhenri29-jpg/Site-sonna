/**
 * Visuels « chiffres et graphiques » : grand nombre, barres, répartition,
 * courbes, intérêts composés, inflation, échelle, grille de vie.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Defs, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { T } from '@/components/Text';
import type { VisualOf } from '@/content';
import { alpha, useTheme } from '@/theme';

import { formatNumber, Legend, Slider, useCountUp, useEntrance, type VisualCommonProps } from './common';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

// ---------- Grand nombre ----------

export function BigNumber({ v, accent, active }: { v: VisualOf<'bigNumber'> } & VisualCommonProps) {
  const value = useCountUp(v.value, active);
  const p = useEntrance(active, 600);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 0.6 + 0.4 * p.value }], opacity: p.value }));
  return (
    <View style={{ alignItems: 'center', paddingVertical: 12, gap: 6 }}>
      <Animated.View style={style}>
        <T style={{ fontSize: 76, lineHeight: 84 }} weight="display" color={accent}>
          {v.prefix ?? ''}
          {formatNumber(value, 'number', undefined, v.decimals ?? 0)}
          {v.suffix ?? ''}
        </T>
      </Animated.View>
      {v.label ? (
        <T muted center weight="medium">
          {v.label}
        </T>
      ) : null}
    </View>
  );
}

// ---------- Barres (valeurs négatives acceptées) ----------

function Bar({ value, maxAbs, hasNegative, color, index, active, zero }: { value: number; maxAbs: number; hasNegative: boolean; color: string; index: number; active: boolean; zero: string }) {
  const p = useEntrance(active, 800, index * 120);
  const half = hasNegative ? 80 : 160;
  const h = (Math.abs(value) / (maxAbs || 1)) * half;
  const style = useAnimatedStyle(() => ({ height: Math.max(2, h * p.value) }));
  const positive = (
    <View style={{ height: half, justifyContent: 'flex-end' }}>
      {value >= 0 ? <Animated.View style={[{ backgroundColor: color, borderTopLeftRadius: 8, borderTopRightRadius: 8 }, style]} /> : null}
    </View>
  );
  return (
    <View style={{ width: '72%', height: 160 }}>
      {positive}
      {hasNegative ? (
        <View style={{ height: half, justifyContent: 'flex-start' }}>
          {value < 0 ? <Animated.View style={[{ backgroundColor: color, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 }, style]} /> : null}
        </View>
      ) : null}
      <View style={{ position: 'absolute', left: -6, right: -6, top: half - 1, height: 2, backgroundColor: zero }} />
    </View>
  );
}

export function Bars({ v, accent, active }: { v: VisualOf<'bars'> } & VisualCommonProps) {
  const theme = useTheme();
  const maxAbs = Math.max(...v.bars.map((b) => Math.abs(b.value)));
  const hasNegative = v.bars.some((b) => b.value < 0);
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
        {v.bars.map((b, i) => (
          <View key={b.label} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <T variant="small" weight="bold" color={theme.color(b.color, accent)}>
              {b.value > 0 && hasNegative ? '+' : ''}
              {formatNumber(b.value, v.format, v.unit)}
            </T>
            <Bar value={b.value} maxAbs={maxAbs} hasNegative={hasNegative} color={theme.color(b.color, accent)} index={i} active={active} zero={theme.colors.border} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {v.bars.map((b) => (
          <T key={b.label} variant="tiny" muted center style={{ flex: 1 }}>
            {b.label}
          </T>
        ))}
      </View>
    </View>
  );
}

// ---------- Répartition (barre empilée) ----------

function Segment({ ratio, color, index, active, first, last }: { ratio: number; color: string; index: number; active: boolean; first: boolean; last: boolean }) {
  const p = useEntrance(active, 700, index * 200);
  const style = useAnimatedStyle(() => ({ flexGrow: ratio * p.value + 0.0001, opacity: 0.3 + 0.7 * p.value }));
  return (
    <Animated.View
      style={[
        { backgroundColor: color, height: 56, borderTopLeftRadius: first ? 16 : 0, borderBottomLeftRadius: first ? 16 : 0, borderTopRightRadius: last ? 16 : 0, borderBottomRightRadius: last ? 16 : 0 },
        style,
      ]}
    />
  );
}

export function Split({ v, accent, active }: { v: VisualOf<'split'> } & VisualCommonProps) {
  const theme = useTheme();
  const total = v.segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {v.segments.map((s, i) => (
          <Segment key={s.label} ratio={s.value / total} color={theme.color(s.color, accent)} index={i} active={active} first={i === 0} last={i === v.segments.length - 1} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {v.segments.map((s) => (
          <View key={s.label} style={{ flex: s.value / total, minWidth: 60, alignItems: 'center' }}>
            <T variant="heading" color={theme.color(s.color, accent)}>
              {formatNumber(s.value, 'number', v.unit)}
            </T>
            <T variant="small" muted center>
              {s.label}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------- Courbes ----------

const W = 320;
const H = 180;
const PAD = { l: 34, r: 12, t: 14, b: 30 };

const PRESETS: Record<VisualOf<'curve'>['series'][number]['preset'], (t: number) => number> = {
  exponential: (t) => (Math.exp(3 * t) - 1) / (Math.exp(3) - 1),
  linear: (t) => t,
  forgetting: (t) => 0.12 + 0.88 * Math.exp(-4 * t),
  plateau: (t) => 1 - Math.exp(-4.5 * t),
  spaced: (t) => {
    // Chaque révision remonte le souvenir, et l'oubli ralentit ensuite.
    const reviews = [0, 0.18, 0.42, 0.72];
    let k = 0;
    while (k + 1 < reviews.length && t >= reviews[k + 1]) k += 1;
    const decay = [6, 3.2, 1.6, 0.8][k];
    return 0.25 + 0.75 * Math.exp(-decay * (t - reviews[k]));
  },
};

function curvePath(fn: (t: number) => number): string {
  const n = 80;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = PAD.l + t * (W - PAD.l - PAD.r);
    const y = PAD.t + (1 - fn(t)) * (H - PAD.t - PAD.b);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

function CurveLine({ d, color, index, active }: { d: string; color: string; index: number; active: boolean }) {
  const p = useEntrance(active, 1400, index * 350);
  const length = 900;
  const props = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - p.value) }));
  return <AnimatedPath d={d} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${length} ${length}`} animatedProps={props} />;
}

function Axes({ xLabel, yLabel }: { xLabel?: string; yLabel?: string }) {
  const { colors, fonts } = useTheme();
  return (
    <>
      <Line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke={colors.border} strokeWidth={2} />
      <Line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke={colors.border} strokeWidth={2} />
      {xLabel ? (
        <SvgText x={W - PAD.r} y={H - 8} fill={colors.textMuted} fontSize={12} fontFamily={fonts.medium} textAnchor="end">
          {xLabel}
        </SvgText>
      ) : null}
      {yLabel ? (
        <SvgText x={14} y={(H - PAD.b + PAD.t) / 2} fill={colors.textMuted} fontSize={12} fontFamily={fonts.medium} textAnchor="middle" transform={`rotate(-90 14 ${(H - PAD.b + PAD.t) / 2})`}>
          {yLabel}
        </SvgText>
      ) : null}
    </>
  );
}

export function Curve({ v, accent, active }: { v: VisualOf<'curve'> } & VisualCommonProps) {
  const theme = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <Svg width="100%" height={undefined} viewBox={`0 0 ${W} ${H}`} style={{ aspectRatio: W / H }}>
        <Axes xLabel={v.xLabel} yLabel={v.yLabel} />
        {v.series.map((s, i) => (
          <CurveLine key={s.label} d={curvePath(PRESETS[s.preset])} color={theme.color(s.color, accent)} index={i} active={active} />
        ))}
      </Svg>
      <Legend items={v.series.map((s) => ({ label: s.label, color: theme.color(s.color, accent) }))} />
    </View>
  );
}

// ---------- Intérêts composés (interactif) ----------

function futureValue(monthly: number, rate: number, years: number): number {
  const i = rate / 12;
  const n = years * 12;
  return i === 0 ? monthly * n : monthly * ((Math.pow(1 + i, n) - 1) / i);
}

export function Compound({ v, accent, active }: { v: VisualOf<'compound'> } & VisualCommonProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const maxYears = v.maxYears ?? Math.max(40, v.years);
  const [years, setYears] = useState(v.years);
  const p = useEntrance(active, 1000);
  const maxValue = futureValue(v.monthly, v.rate, maxYears);
  const x = (y: number) => PAD.l + (y / maxYears) * (W - PAD.l - PAD.r);
  const y = (val: number) => PAD.t + (1 - val / maxValue) * (H - PAD.t - PAD.b);
  let total = '';
  let paid = '';
  for (let k = 0; k <= years * 4; k++) {
    const yr = k / 4;
    total += `${k === 0 ? 'M' : 'L'}${x(yr).toFixed(1)} ${y(futureValue(v.monthly, v.rate, yr)).toFixed(1)}`;
    paid += `${k === 0 ? 'M' : 'L'}${x(yr).toFixed(1)} ${y(v.monthly * 12 * yr).toFixed(1)}`;
  }
  const base = `L${x(years).toFixed(1)} ${H - PAD.b} L${PAD.l} ${H - PAD.b} Z`;
  const fv = futureValue(v.monthly, v.rate, years);
  const contributed = v.monthly * 12 * years;
  const curtain = useAnimatedProps(() => ({ x: PAD.l + (W - PAD.l) * p.value }));
  const interestColor = accent;
  const paidColor = theme.colors.textFaint;
  return (
    <View style={{ gap: 10 }}>
      <Svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ aspectRatio: W / H }}>
        <Defs>
          <LinearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={interestColor} stopOpacity={0.55} />
            <Stop offset="1" stopColor={interestColor} stopOpacity={0.1} />
          </LinearGradient>
        </Defs>
        <Axes xLabel={t('visual.years', { count: years })} />
        <Path d={total + base} fill="url(#cg)" />
        <Path d={paid + base} fill={alpha(paidColor, 0.45)} />
        <Path d={total} stroke={interestColor} strokeWidth={3.5} fill="none" strokeLinejoin="round" />
        {/* Rideau qui se lève pour révéler la courbe à l'apparition */}
        <AnimatedRect y={0} width={W} height={H - PAD.b - 1} fill={theme.colors.surface} animatedProps={curtain} />
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View>
          <T variant="tiny" muted>
            {t('visual.paid')}
          </T>
          <T weight="bold" color={theme.colors.textMuted}>
            {formatNumber(Math.round(contributed), 'euro')}
          </T>
        </View>
        <View style={{ alignItems: 'center' }}>
          <T variant="tiny" muted>
            {t('visual.interest')}
          </T>
          <T weight="bold" color={interestColor}>
            +{formatNumber(Math.round(fv - contributed), 'euro')}
          </T>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <T variant="tiny" muted>
            {t('visual.total')}
          </T>
          <T weight="bold">{formatNumber(Math.round(fv), 'euro')}</T>
        </View>
      </View>
      {v.interactive ? (
        <Slider
          value={years}
          min={1}
          max={maxYears}
          onChange={setYears}
          color={interestColor}
          label={t('visual.sliderCompound', { years, total: formatNumber(Math.round(fv), 'euro') })}
        />
      ) : null}
    </View>
  );
}

// ---------- Inflation : le billet qui rétrécit (interactif) ----------

export function Shrink({ v, accent, active }: { v: VisualOf<'shrink'> } & VisualCommonProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [years, setYears] = useState(v.years);
  const p = useEntrance(active, 1100);
  const ratio = 1 / Math.pow(1 + v.rate, years);
  const style = useAnimatedStyle(() => {
    const r = 1 - (1 - ratio) * p.value;
    return { transform: [{ scale: Math.sqrt(r) }] };
  });
  return (
    <View style={{ gap: 12, alignItems: 'stretch' }}>
      <View style={{ height: 150, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 220, height: 120, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: theme.colors.border }} />
        <Animated.View
          style={[
            { width: 220, height: 120, borderRadius: 14, backgroundColor: alpha(accent, 0.85), alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: alpha('#FFFFFF', 0.6) },
            style,
          ]}
        >
          <T variant="title" color="#FFFFFF">
            {formatNumber(v.amount, 'euro')}
          </T>
        </Animated.View>
      </View>
      <T center weight="semibold">
        {t('visual.shrink', {
          years,
          amount: formatNumber(v.amount, 'euro'),
          value: formatNumber(Math.round(v.amount * ratio), 'euro'),
          rate: formatNumber(v.rate * 100, 'percent'),
        })}
      </T>
      {v.interactive ? <Slider value={years} min={0} max={40} onChange={setYears} color={accent} label={t('visual.sliderYears', { years })} /> : null}
    </View>
  );
}

// ---------- Échelle avec zones et repères ----------

export function Range({ v, accent, active }: { v: VisualOf<'range'> } & VisualCommonProps) {
  const theme = useTheme();
  const span = v.max - v.min || 1;
  const pct = (value: number) => `${((value - v.min) / span) * 100}%` as const;
  const p = useEntrance(active, 900);
  const markerStyle = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * -12 }] }));
  const unit = v.unit ? ` ${v.unit}` : '';
  return (
    <View style={{ gap: 6, paddingTop: 8 }}>
      <View style={{ height: 70 }}>
        {(v.markers ?? []).map((m, i) => (
          <Animated.View key={m.label} style={[{ position: 'absolute', left: pct(m.value), bottom: 0, alignItems: 'center', width: 120, marginLeft: -60 }, markerStyle]}>
            <T variant="tiny" weight="bold" center numberOfLines={2} color={i === 0 ? accent : theme.colors.text}>
              {m.label}
            </T>
            <T variant="small" weight="bold" color={i === 0 ? accent : theme.colors.text}>
              {formatNumber(m.value, 'number')}
              {unit}
            </T>
            <View style={{ width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: i === 0 ? accent : theme.colors.text }} />
          </Animated.View>
        ))}
      </View>
      <View style={{ height: 22, borderRadius: 11, backgroundColor: theme.colors.surfaceAlt, overflow: 'hidden', flexDirection: 'row' }}>
        {(v.ranges ?? []).map((r) => (
          <View key={r.label} style={{ position: 'absolute', left: pct(r.from), width: `${((r.to - r.from) / span) * 100}%`, top: 0, bottom: 0, backgroundColor: alpha(theme.color(r.color, accent), 0.75) }} />
        ))}
      </View>
      {(v.ranges ?? []).length ? (
        <View style={{ height: 22 }}>
          {(v.ranges ?? []).map((r) => (
            <T key={r.label} variant="tiny" weight="semibold" color={theme.color(r.color, accent)} style={{ position: 'absolute', left: pct((r.from + r.to) / 2), width: 120, marginLeft: -60, textAlign: 'center' }}>
              {r.label}
            </T>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T variant="tiny" muted>
          {formatNumber(v.min, 'number')}
          {unit}
        </T>
        <T variant="tiny" muted>
          {formatNumber(v.max, 'number')}
          {unit}
        </T>
      </View>
    </View>
  );
}

// ---------- Grille de vie (une case = une année) ----------

export function LifeGrid({ v, accent, active }: { v: VisualOf<'lifeGrid'> } & VisualCommonProps) {
  const theme = useTheme();
  const cols = v.columns ?? 10;
  const p = useEntrance(active, 1200);
  const props = useAnimatedProps(() => ({ opacity: p.value }));
  const size = 22;
  const gap = 6;
  const rows = Math.ceil(v.total / cols);
  const w = cols * (size + gap) - gap;
  const h = rows * (size + gap) - gap;
  return (
    <View style={{ gap: 10, alignItems: 'center' }}>
      <Svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ aspectRatio: w / h, maxWidth: 320 }}>
        {Array.from({ length: v.total }, (_, i) => {
          const x = (i % cols) * (size + gap);
          const y = Math.floor(i / cols) * (size + gap);
          const filled = i < v.filled;
          return filled ? (
            <AnimatedRect key={i} x={x} y={y} width={size} height={size} rx={6} fill={accent} animatedProps={props} />
          ) : (
            <Rect key={i} x={x} y={y} width={size} height={size} rx={6} fill="none" stroke={theme.colors.border} strokeWidth={2} />
          );
        })}
      </Svg>
      <Legend
        items={[
          ...(v.labelFilled ? [{ label: v.labelFilled, color: accent }] : []),
          ...(v.labelLeft ? [{ label: v.labelLeft, color: theme.colors.border }] : []),
        ]}
      />
    </View>
  );
}
