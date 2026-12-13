/** Choisit le bon composant de quiz selon `quiz.kind`. */
import type { Quiz } from '@/content';

import { Mcq, TrueFalse } from './Choice';
import { Order } from './Order';
import { Sort } from './Sort';
import type { QuizProps } from './types';

export function QuizView({ quiz, ...rest }: QuizProps<Quiz>) {
  switch (quiz.kind) {
    case 'mcq':
      return <Mcq quiz={quiz} {...rest} />;
    case 'truefalse':
      return <TrueFalse quiz={quiz} {...rest} />;
    case 'order':
      return <Order quiz={quiz} {...rest} />;
    case 'sort':
      return <Sort quiz={quiz} {...rest} />;
  }
}

/** Texte d'une question, utilisé dans les révisions. */
export function quizPrompt(quiz: Quiz): string {
  return quiz.kind === 'truefalse' ? quiz.statement : quiz.question;
}
