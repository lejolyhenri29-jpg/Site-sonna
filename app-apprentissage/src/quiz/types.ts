import type { Quiz } from '@/content';

export type QuizProps<Q extends Quiz> = {
  quiz: Q;
  accent: string;
  /** Appelé une seule fois, quand l'utilisateur a répondu. */
  onAnswer: (correct: boolean) => void;
  /** Vrai si une erreur entraînera une nouvelle tentative en fin de leçon. */
  willRetry?: boolean;
};
