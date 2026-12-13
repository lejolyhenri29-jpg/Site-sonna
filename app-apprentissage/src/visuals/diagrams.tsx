/**
 * Visuels « schémas » : balance, cercles, matrice 2×2, étapes, pile,
 * iceberg, filtre, paniers (diversification), jetons d'IA.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon } from '@/components/Icon';
import { Tap } from '@/components/Pressable';
import { T } from '@/components/Text';
import type { VisualOf } from '@/content';
import { alpha, useTheme } from '@/theme';

import { useEntrance, type VisualCommonProps } from './common';

/** Animation d'entrée décalée (rien si l'utilisateur réduit les animations). */
function useStagger() {
  const { reduceMotion } = useTheme();
  return (i: number, kind: 'down' | 'up' | 'fade' | 'zoom' = 'down') => {
    if (reduceMotion) return undefined;
    const base = kind === 'up' ? FadeInUp : kind === 'fade' ? FadeIn : kind === 'zoom' ? ZoomIn : FadeInDown;
    return base.delay(120 + i * 140).duration(420);
  };
}

// ---------- Balance ----------

export function Balance({ v, accent, active }: { v: VisualOf<'balance'> } & VisualCommonProps) {
  const theme = useTheme();
  const diff = v.right.weight - v.left.weight;
  const max = Math.max(v.left.weight, v.right.weight, 1);
  const angle = Math.max(-14, Math.min(14, (diff / max) * 14));
  const p = useEntrance(active, 1200, 200);
  const beam = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle * p.value}deg` }] }));
  const leftPan = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.sin((angle * p.value * Math.PI) / 180) * 120 }] }));
  const rightPan = useAnimatedStyle(() => ({ transform: [{ translateY: Math.sin((angle * p.value * Math.PI) / 180) * 120 }] }));
  const block = (weight: number, color: string) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 96, justifyContent: 'center', gap: 4 }}>
      {Array.from({ length: Math.max(1, Math.round(weight * 2)) }, (_, i) => (
        <View key={i} style={{ width: 18, height: 18, borderRadius: 5, backgroundColor: color }} />
      ))}
    </View>
  );
  const leftColor = theme.colors.textFaint;
  return (
    <View style={{ alignItems: 'center', paddingTop: 8 }}>
      <View style={{ width: 300, height: 170 }}>
        <Animated.View style={[{ position: 'absolute', left: 0, top: 30, width: 120, alignItems: 'center', gap: 6 }, leftPan]}>
          {block(v.left.weight, leftColor)}
          <View style={{ width: 110, height: 8, borderRadius: 4, backgroundColor: theme.colors.text }} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', right: 0, top: 30, width: 120, alignItems: 'center', gap: 6 }, rightPan]}>
          {block(v.right.weight, accent)}
          <View style={{ width: 110, height: 8, borderRadius: 4, backgroundColor: theme.colors.text }} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', left: 50, right: 50, top: 100, height: 6, borderRadius: 3, backgroundColor: theme.colors.text }, beam]} />
        <View style={{ position: 'absolute', left: 135, top: 96, width: 30, height: 70 }}>
          <Svg width={30} height={70} viewBox="0 0 30 70">
            <Path d="M15 4 L28 66 H2 Z" fill={theme.colors.text} />
            <Circle cx={15} cy={6} r={6} fill={accent} />
          </Svg>
        </View>
      </View>
      <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between', gap: 12 }}>
        <T weight="semibold" center style={{ flex: 1 }} color={theme.colors.textMuted}>
          {v.left.label}
        </T>
        <T weight="semibold" center style={{ flex: 1 }} color={accent}>
          {v.right.label}
        </T>
      </View>
    </View>
  );
}

// ---------- Cercles (ce qui dépend de moi / ce qui n'en dépend pas) ----------

export function Circles({ v, accent }: { v: VisualOf<'circles'> } & VisualCommonProps) {
  const theme = useTheme();
  const enter = useStagger();
  const inside = (v.items ?? []).filter((i) => i.inside);
  const outside = (v.items ?? []).filter((i) => !i.inside);
  const chip = (label: string, strong: boolean, i: number) => (
    <Animated.View
      key={label}
      entering={enter(i, 'zoom')}
      style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: strong ? accent : theme.colors.surface, borderWidth: strong ? 0 : 1.5, borderColor: theme.colors.border }}
    >
      <T variant="small" weight="semibold" color={strong ? '#FFFFFF' : theme.colors.textMuted}>
        {label}
      </T>
    </Animated.View>
  );
  return (
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          width: '100%',
          maxWidth: 340,
          borderRadius: 200,
          paddingVertical: 22,
          paddingHorizontal: 18,
          backgroundColor: alpha(theme.colors.textFaint, 0.12),
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: theme.colors.border,
          alignItems: 'center',
          gap: 10,
        }}
      >
        <T variant="tiny" weight="bold" muted center>
          {v.outer.toUpperCase()}
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>{outside.slice(0, Math.ceil(outside.length / 2)).map((o, i) => chip(o.label, false, i + inside.length))}</View>
        <View style={{ width: '78%', borderRadius: 200, paddingVertical: 20, paddingHorizontal: 12, backgroundColor: alpha(accent, 0.16), borderWidth: 2.5, borderColor: accent, alignItems: 'center', gap: 8 }}>
          <T variant="tiny" weight="bold" color={accent} center>
            {v.inner.toUpperCase()}
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>{inside.map((o, i) => chip(o.label, true, i))}</View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
          {outside.slice(Math.ceil(outside.length / 2)).map((o, i) => chip(o.label, false, i + inside.length + Math.ceil(outside.length / 2)))}
        </View>
      </View>
    </View>
  );
}

// ---------- Matrice 2 × 2 ----------

export function Matrix({ v, accent }: { v: VisualOf<'matrix'> } & VisualCommonProps) {
  const enter = useStagger();
  // Ordre du JSON : haut-gauche, haut-droite, bas-gauche, bas-droite. Le coin haut-droit est mis en valeur.
  const strength = [0.22, 0.4, 0.06, 0.14];
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {v.yLabel ? (
        <View style={{ width: 20, alignItems: 'center', justifyContent: 'center' }}>
          <T variant="tiny" weight="bold" muted style={{ width: 200, textAlign: 'center', transform: [{ rotate: '-90deg' }] }} numberOfLines={1}>
            {v.yLabel}
          </T>
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {v.quadrants.map((q, i) => (
            <Animated.View
              key={q + i}
              entering={enter(i, 'zoom')}
              style={{ width: '48.5%', aspectRatio: 1.25, borderRadius: 16, padding: 12, justifyContent: 'center', backgroundColor: alpha(accent, strength[i]), borderWidth: i === 1 ? 2 : 0, borderColor: accent }}
            >
              <T weight="semibold" center variant="small">
                {q}
              </T>
            </Animated.View>
          ))}
        </View>
        {v.xLabel ? (
          <T variant="tiny" weight="bold" muted center>
            {v.xLabel}
          </T>
        ) : null}
      </View>
    </View>
  );
}

// ---------- Étapes (avec boucle éventuelle) ----------

export function Flow({ v, accent }: { v: VisualOf<'flow'> } & VisualCommonProps) {
  const enter = useStagger();
  return (
    <View style={{ gap: 4 }}>
      {v.steps.map((s, i) => (
        <View key={s.label + i}>
          <Animated.View
            entering={enter(i)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: alpha(accent, 0.1 + (i / v.steps.length) * 0.12) }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: accent, alignItems: 'center', justifyContent: 'center' }}>
              <T weight="bold" color="#FFFFFF" style={s.icon ? { fontSize: 20, lineHeight: 26 } : undefined}>
                {s.icon ?? String(i + 1)}
              </T>
            </View>
            <View style={{ flex: 1 }}>
              <T weight="bold">{s.label}</T>
              {s.sub ? (
                <T variant="small" muted>
                  {s.sub}
                </T>
              ) : null}
            </View>
          </Animated.View>
          {i < v.steps.length - 1 ? (
            <View style={{ alignItems: 'flex-start', paddingLeft: 26, height: 18, justifyContent: 'center' }}>
              <Icon name="down" size={18} color={alpha(accent, 0.7)} />
            </View>
          ) : null}
        </View>
      ))}
      {v.loop ? (
        <Animated.View entering={enter(v.steps.length, 'fade')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', marginTop: 6 }}>
          <Icon name="refresh" size={18} color={accent} />
          <T variant="small" weight="semibold" color={accent}>
            {v.steps[0].label}
          </T>
        </Animated.View>
      ) : null}
    </View>
  );
}

// ---------- Pile de blocs ----------

export function Stack({ v, accent }: { v: VisualOf<'stack'> } & VisualCommonProps) {
  const enter = useStagger();
  const n = v.blocks.length;
  return (
    <View style={{ gap: 8, alignItems: 'center' }}>
      {v.blocks.map((b, i) => (
        <Animated.View
          key={b.label + i}
          entering={enter(i, 'up')}
          style={{ width: n > 1 ? `${76 + (i / (n - 1)) * 24}%` : '100%', padding: 14, borderRadius: 16, backgroundColor: alpha(accent, 0.12 + i * 0.08), borderLeftWidth: 5, borderLeftColor: accent }}
        >
          <T weight="bold">{b.label}</T>
          {b.sub ? (
            <T variant="small" muted>
              {b.sub}
            </T>
          ) : null}
        </Animated.View>
      ))}
    </View>
  );
}

// ---------- Iceberg ----------

export function Iceberg({ v, accent }: { v: VisualOf<'iceberg'> } & VisualCommonProps) {
  const theme = useTheme();
  const enter = useStagger();
  const water = theme.dark ? '#14335A' : '#D7E9FF';
  return (
    <View style={{ borderRadius: 18, overflow: 'hidden' }}>
      <View style={{ padding: 14, alignItems: 'center', gap: 6, backgroundColor: theme.colors.surfaceAlt }}>
        {v.aboveLabel ? (
          <T variant="tiny" weight="bold" muted>
            {v.aboveLabel.toUpperCase()}
          </T>
        ) : null}
        {v.above.map((a, i) => (
          <Animated.View key={a} entering={enter(i, 'zoom')} style={{ paddingHorizontal: 16, paddingVertical: 10, borderTopLeftRadius: 30, borderTopRightRadius: 30, borderRadius: 8, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: alpha(accent, 0.4) }}>
            <T weight="bold" color="#16142B">
              {a}
            </T>
          </Animated.View>
        ))}
      </View>
      <View style={{ height: 4, backgroundColor: alpha('#3D7BFF', 0.6) }} />
      <View style={{ padding: 14, gap: 8, alignItems: 'center', backgroundColor: water }}>
        {v.belowLabel ? (
          <T variant="tiny" weight="bold" color={theme.dark ? '#BFD7FF' : '#1F4B8F'}>
            {v.belowLabel.toUpperCase()}
          </T>
        ) : null}
        {v.below.map((b, i) => (
          <Animated.View
            key={b}
            entering={enter(i + v.above.length, 'down')}
            style={{ width: `${70 + i * 10}%`, maxWidth: '100%', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: alpha('#FFFFFF', theme.dark ? 0.12 : 0.85) }}
          >
            <T weight="semibold" center color={theme.dark ? '#EAF2FF' : '#16142B'}>
              {b}
            </T>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

// ---------- Filtre (ce qui passe / ce qui est rejeté) ----------

export function Filter({ v, accent, active }: { v: VisualOf<'filter'> } & VisualCommonProps) {
  const theme = useTheme();
  const p = useEntrance(active, 1400, 200);
  const dots = Array.from({ length: 10 }, (_, i) => i);
  const kept = useAnimatedStyle(() => ({ transform: [{ translateY: p.value * 96 }], opacity: 1 }));
  const rejected = useAnimatedStyle(() => ({ transform: [{ translateX: p.value * 90 }, { translateY: p.value * 30 }], opacity: 1 - p.value * 0.6 }));
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <View style={{ width: 300, height: 190 }}>
        <View style={{ position: 'absolute', top: 0, left: 40, width: 160, flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
          {dots.map((d) => (
            <Animated.View key={d} style={[{ width: 16, height: 16, borderRadius: 8, backgroundColor: d % 2 ? accent : theme.colors.textFaint }, d % 2 ? kept : rejected]} />
          ))}
        </View>
        <Svg width={300} height={190} viewBox="0 0 300 190" style={{ position: 'absolute' }}>
          <Path d="M30 56 H210 L140 110 V150 H100 V110 Z" fill={alpha(accent, 0.18)} stroke={accent} strokeWidth={3} strokeLinejoin="round" />
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="check" size={18} color={accent} strokeWidth={3} />
          <T weight="semibold" color={accent}>
            {v.kept}
          </T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="close" size={18} color={theme.colors.textFaint} strokeWidth={3} />
          <T weight="semibold" muted style={{ textDecorationLine: 'line-through' }}>
            {v.rejected}
          </T>
        </View>
      </View>
    </View>
  );
}

// ---------- Diversification : un panier ou plusieurs ----------

export function Diversify({ v, accent }: { v: VisualOf<'diversify'> } & VisualCommonProps) {
  const theme = useTheme();
  const enter = useStagger();
  const count = v.count ?? 10;
  const cols = count === 1 ? 1 : Math.min(5, Math.ceil(Math.sqrt(count)));
  const size = count === 1 ? 110 : Math.max(34, 220 / cols - 8);
  const fallen = count === 1 ? 0 : Math.floor(count / 2);
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: cols * (size + 8), justifyContent: 'center', gap: 8 }}>
        {Array.from({ length: count }, (_, i) => {
          const isFallen = count === 1 || i === fallen;
          return (
            <Animated.View
              key={i}
              entering={enter(Math.min(i, 8), 'zoom')}
              style={{
                width: size,
                height: size * 0.8,
                borderRadius: size * 0.18,
                borderTopLeftRadius: 4,
                borderTopRightRadius: 4,
                backgroundColor: isFallen ? alpha(theme.colors.bad, 0.85) : alpha(accent, 0.75),
                transform: [{ rotate: isFallen ? '18deg' : '0deg' }, { translateY: isFallen ? 6 : 0 }],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <T style={{ fontSize: Math.max(12, size * 0.38), lineHeight: Math.max(16, size * 0.46) }}>{isFallen ? '💥' : '🥚'}</T>
            </Animated.View>
          );
        })}
      </View>
      <T variant="small" weight="semibold" muted center>
        {count === 1 ? '1 × 100 %' : `${count} × ${Math.round((100 / count) * 10) / 10} %`}
      </T>
    </View>
  );
}

// ---------- Jetons : comment une IA choisit le mot suivant (interactif) ----------

export function Tokens({ v, accent }: { v: VisualOf<'tokens'> } & VisualCommonProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<string[]>([]);
  const step = v.steps[chosen.length];
  const sentence = [v.prompt, ...chosen].join(' ').replace(/ ([.,!?])/g, '$1');
  return (
    <View style={{ gap: 12 }}>
      <View style={{ padding: 14, borderRadius: 16, backgroundColor: theme.colors.surfaceAlt, minHeight: 60, justifyContent: 'center' }}>
        <T weight="semibold">
          {sentence}
          {step ? <T color={accent}> ▍</T> : null}
        </T>
      </View>
      {step ? (
        <View style={{ gap: 8 }}>
          <T variant="tiny" weight="bold" muted>
            {t('visual.tokensPick').toUpperCase()}
          </T>
          {step.options.map((o, i) => (
            <Tap
              key={o.token}
              onPress={() => setChosen([...chosen, o.token])}
              hapticKind="select"
              accessibilityLabel={t('visual.tokensProb', { token: o.token, p: Math.round(o.p * 100) })}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
            >
              <View style={{ width: 86 }}>
                <T weight="bold" numberOfLines={1}>
                  {o.token}
                </T>
              </View>
              <View style={{ flex: 1, height: 26, borderRadius: 8, backgroundColor: alpha(accent, 0.1), overflow: 'hidden' }}>
                <Animated.View entering={theme.reduceMotion ? undefined : FadeIn.delay(i * 100)} style={{ width: `${Math.max(3, o.p * 100)}%`, height: 26, borderRadius: 8, backgroundColor: i === 0 ? accent : alpha(accent, 0.45) }} />
              </View>
              <T variant="small" weight="semibold" style={{ width: 44, textAlign: 'right' }}>
                {Math.round(o.p * 100)} %
              </T>
            </Tap>
          ))}
        </View>
      ) : (
        <Tap onPress={() => setChosen([])} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', padding: 8 }} accessibilityLabel={t('visual.tokensRestart')}>
          <Icon name="refresh" size={18} color={accent} />
          <T weight="semibold" color={accent}>
            {t('visual.tokensRestart')}
          </T>
        </Tap>
      )}
    </View>
  );
}
