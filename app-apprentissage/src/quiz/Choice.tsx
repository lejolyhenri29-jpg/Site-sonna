/** QCM et Vrai/Faux : un toucher = une réponse, correction immédiate. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Tap } from '@/components/Pressable';
import { T } from '@/components/Text';
import type { QuizOf } from '@/content';
import { haptic } from '@/services/haptics';
import { alpha, useTheme } from '@/theme';

import { Feedback } from './Feedback';
import type { QuizProps } from './types';

function Option({ label, state, onPress, accent, index }: { label: string; state: 'idle' | 'correct' | 'wrong' | 'dim'; onPress: () => void; accent: string; index: number }) {
  const { colors, radius } = useTheme();
  const color = state === 'correct' ? colors.good : state === 'wrong' ? colors.bad : accent;
  return (
    <Tap
      onPress={onPress}
      disabled={state !== 'idle'}
      hapticKind={null}
      accessibilityState={{ selected: state === 'correct' || state === 'wrong', disabled: state !== 'idle' }}
      accessibilityLabel={label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        padding: 14,
        borderRadius: radius.md,
        borderWidth: 2,
        borderColor: state === 'idle' ? colors.border : state === 'dim' ? colors.border : color,
        backgroundColor: state === 'correct' ? colors.goodSoft : state === 'wrong' ? colors.badSoft : colors.surface,
        opacity: state === 'dim' ? 0.55 : 1,
      }}
    >
      <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: state === 'idle' || state === 'dim' ? alpha(accent, 0.14) : color, alignItems: 'center', justifyContent: 'center' }}>
        {state === 'correct' || state === 'wrong' ? (
          <Icon name={state === 'correct' ? 'check' : 'close'} size={18} color="#FFFFFF" strokeWidth={3} />
        ) : (
          <T weight="bold" color={accent} variant="small">
            {String.fromCharCode(65 + index)}
          </T>
        )}
      </View>
      <T weight="semibold" style={{ flex: 1 }}>
        {label}
      </T>
    </Tap>
  );
}

export function Mcq({ quiz, accent, onAnswer, willRetry }: QuizProps<QuizOf<'mcq'>>) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  return (
    <View style={{ gap: 10 }}>
      <T variant="heading" accessibilityRole="header">
        {quiz.question}
      </T>
      {quiz.options.map((o, i) => {
        const state = !answered ? 'idle' : i === quiz.answer ? 'correct' : i === picked ? 'wrong' : 'dim';
        return (
          <Option
            key={o}
            index={i}
            label={o}
            accent={accent}
            state={state}
            onPress={() => {
              setPicked(i);
              const ok = i === quiz.answer;
              haptic(ok ? 'success' : 'error');
              onAnswer(ok);
            }}
          />
        );
      })}
      {answered ? <Feedback correct={picked === quiz.answer} explanation={quiz.explanation} willRetry={willRetry} /> : null}
    </View>
  );
}

export function TrueFalse({ quiz, accent, onAnswer, willRetry }: QuizProps<QuizOf<'truefalse'>>) {
  const { t } = useTranslation();
  const { colors, radius } = useTheme();
  const [picked, setPicked] = useState<boolean | null>(null);
  const answered = picked !== null;
  const button = (value: boolean) => {
    const isAnswer = value === quiz.answer;
    const state = !answered ? 'idle' : isAnswer ? 'correct' : picked === value ? 'wrong' : 'dim';
    const color = state === 'correct' ? colors.good : state === 'wrong' ? colors.bad : accent;
    return (
      <Tap
        key={String(value)}
        disabled={answered}
        hapticKind={null}
        onPress={() => {
          setPicked(value);
          haptic(isAnswer ? 'success' : 'error');
          onAnswer(isAnswer);
        }}
        accessibilityLabel={value ? t('quiz.true') : t('quiz.false')}
        style={{
          flex: 1,
          minHeight: 96,
          borderRadius: radius.lg,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          borderWidth: 2,
          borderColor: state === 'idle' || state === 'dim' ? colors.border : color,
          backgroundColor: state === 'correct' ? colors.goodSoft : state === 'wrong' ? colors.badSoft : colors.surface,
          opacity: state === 'dim' ? 0.55 : 1,
        }}
      >
        <Icon name={value ? 'check' : 'close'} size={30} color={state === 'idle' ? accent : color} strokeWidth={3} />
        <T variant="heading" color={state === 'idle' ? colors.text : color}>
          {value ? t('quiz.true') : t('quiz.false')}
        </T>
      </Tap>
    );
  };
  return (
    <View style={{ gap: 14 }}>
      <T variant="heading" accessibilityRole="header">
        {quiz.statement}
      </T>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {button(true)}
        {button(false)}
      </View>
      {answered ? <Feedback correct={picked === quiz.answer} explanation={quiz.explanation} willRetry={willRetry} /> : null}
    </View>
  );
}
