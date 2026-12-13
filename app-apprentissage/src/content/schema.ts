/**
 * Schéma du contenu pédagogique (content/<langue>/…).
 *
 * C'est la « source de vérité » du format décrit dans content/README.md.
 * Les types TypeScript sont déduits du schéma : impossible qu'ils divergent.
 * Les tests (`npm test`) valident chaque fichier JSON avec ce schéma.
 */
import { z } from 'zod';

export const GOAL_IDS = ['money', 'mind', 'calm', 'career', 'ai', 'curious'] as const;
export const COLOR_IDS = ['mint', 'violet', 'amber', 'coral', 'blue', 'teal', 'muted'] as const;
export const TONE_IDS = ['good', 'bad', 'neutral'] as const;

const goalId = z.enum(GOAL_IDS);
/** Couleur d'un élément de visuel : couleur de thème ou ton (bon / mauvais). */
const colorId = z.enum([...COLOR_IDS, 'good', 'bad']);

// ---------- Visuels ----------

const bigNumber = z.object({
  kind: z.literal('bigNumber'),
  value: z.number(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  decimals: z.number().int().min(0).max(3).optional(),
  label: z.string().optional(),
});

const bars = z.object({
  kind: z.literal('bars'),
  bars: z.array(z.object({ label: z.string(), value: z.number(), color: colorId.optional() })).min(1).max(8),
  format: z.enum(['number', 'percent', 'euro']).optional(),
  unit: z.string().optional(),
});

const split = z.object({
  kind: z.literal('split'),
  segments: z.array(z.object({ label: z.string(), value: z.number().nonnegative(), color: colorId.optional() })).min(1),
  unit: z.string().optional(),
});

const curve = z.object({
  kind: z.literal('curve'),
  series: z
    .array(
      z.object({
        preset: z.enum(['exponential', 'linear', 'forgetting', 'spaced', 'plateau']),
        label: z.string(),
        color: colorId.optional(),
      }),
    )
    .min(1)
    .max(3),
  xLabel: z.string().optional(),
  yLabel: z.string().optional(),
});

const compound = z.object({
  kind: z.literal('compound'),
  monthly: z.number().positive(),
  rate: z.number().min(0).max(0.5),
  years: z.number().int().positive(),
  maxYears: z.number().int().positive().optional(),
  interactive: z.boolean().optional(),
});

const shrink = z.object({
  kind: z.literal('shrink'),
  amount: z.number().positive(),
  rate: z.number().min(0).max(0.5),
  years: z.number().int().positive(),
  interactive: z.boolean().optional(),
});

const diversify = z.object({ kind: z.literal('diversify'), count: z.number().int().min(1).max(100).optional() });

const side = z.object({ label: z.string(), weight: z.number().nonnegative() });
const balance = z.object({ kind: z.literal('balance'), left: side, right: side });

const range = z.object({
  kind: z.literal('range'),
  min: z.number(),
  max: z.number(),
  unit: z.string().optional(),
  ranges: z.array(z.object({ label: z.string(), from: z.number(), to: z.number(), color: colorId.optional() })).optional(),
  markers: z.array(z.object({ label: z.string(), value: z.number() })).optional(),
});

const circles = z.object({
  kind: z.literal('circles'),
  inner: z.string(),
  outer: z.string(),
  items: z.array(z.object({ label: z.string(), inside: z.boolean() })).optional(),
});

const matrix = z.object({
  kind: z.literal('matrix'),
  xLabel: z.string().optional(),
  yLabel: z.string().optional(),
  quadrants: z.tuple([z.string(), z.string(), z.string(), z.string()]),
});

const flow = z.object({
  kind: z.literal('flow'),
  steps: z.array(z.object({ label: z.string(), sub: z.string().optional(), icon: z.string().optional() })).min(2).max(6),
  loop: z.boolean().optional(),
});

const stack = z.object({
  kind: z.literal('stack'),
  blocks: z.array(z.object({ label: z.string(), sub: z.string().optional() })).min(1).max(6),
});

const checklist = z.object({
  kind: z.literal('checklist'),
  items: z.array(z.object({ text: z.string(), tone: z.enum(TONE_IDS).optional() })).min(1).max(7),
});

const iconGrid = z.object({
  kind: z.literal('iconGrid'),
  items: z.array(z.object({ icon: z.string(), label: z.string() })).min(1).max(9),
  columns: z.number().int().min(1).max(6).optional(),
});

const iceberg = z.object({
  kind: z.literal('iceberg'),
  aboveLabel: z.string().optional(),
  belowLabel: z.string().optional(),
  above: z.array(z.string()).min(1),
  below: z.array(z.string()).min(1),
});

const filter = z.object({ kind: z.literal('filter'), kept: z.string(), rejected: z.string() });

const tokens = z.object({
  kind: z.literal('tokens'),
  prompt: z.string(),
  steps: z
    .array(z.object({ options: z.array(z.object({ token: z.string(), p: z.number().min(0).max(1) })).min(1).max(4) }))
    .min(1)
    .max(6),
});

const lifeGrid = z.object({
  kind: z.literal('lifeGrid'),
  total: z.number().int().positive().max(200),
  filled: z.number().int().nonnegative(),
  columns: z.number().int().positive().optional(),
  labelFilled: z.string().optional(),
  labelLeft: z.string().optional(),
});

const quote = z.object({
  kind: z.literal('quote'),
  text: z.string(),
  author: z.string(),
  source: z.string().optional(),
});

export const visualSchema = z.discriminatedUnion('kind', [
  bigNumber,
  bars,
  split,
  curve,
  compound,
  shrink,
  diversify,
  balance,
  range,
  circles,
  matrix,
  flow,
  stack,
  checklist,
  iconGrid,
  iceberg,
  filter,
  tokens,
  lifeGrid,
  quote,
]);

// ---------- Quiz ----------

const mcq = z
  .object({
    kind: z.literal('mcq'),
    question: z.string(),
    options: z.array(z.string()).min(2).max(5),
    answer: z.number().int().min(0),
    explanation: z.string(),
  })
  .refine((q) => q.answer < q.options.length, { message: 'answer hors des options' });

const truefalse = z.object({
  kind: z.literal('truefalse'),
  statement: z.string(),
  answer: z.boolean(),
  explanation: z.string(),
});

const order = z.object({
  kind: z.literal('order'),
  question: z.string(),
  /** Éléments dans le BON ordre ; l'app les mélange. */
  items: z.array(z.string()).min(3).max(6),
  explanation: z.string(),
});

const sort = z
  .object({
    kind: z.literal('sort'),
    question: z.string(),
    categories: z.array(z.object({ id: z.string(), label: z.string() })).min(2).max(3),
    items: z.array(z.object({ label: z.string(), category: z.string() })).min(2).max(8),
    explanation: z.string(),
  })
  .refine((q) => q.items.every((i) => q.categories.some((c) => c.id === i.category)), {
    message: 'un élément pointe vers une catégorie inconnue',
  });

export const quizSchema = z.union([mcq, truefalse, order, sort]);

// ---------- Cartes ----------

const altSchema = z.object({ style: z.enum(['simple', 'analogy', 'example']), text: z.string() });

const textCard = z.object({
  id: z.string(),
  type: z.enum(['intro', 'concept', 'example']),
  title: z.string(),
  body: z.string(),
  visual: visualSchema.optional(),
  a11y: z.string().optional(),
  alt: z.array(altSchema).optional(),
});

const quizCard = z.object({ id: z.string(), type: z.literal('quiz'), quiz: quizSchema });

const recapCard = z.object({
  id: z.string(),
  type: z.literal('recap'),
  title: z.string(),
  points: z.array(z.string()).min(2).max(5),
});

export const cardSchema = z.union([textCard, quizCard, recapCard]);

export const lessonSchema = z.object({
  id: z.string(),
  pathId: z.string(),
  order: z.number().int().positive(),
  title: z.string(),
  subtitle: z.string(),
  minutes: z.number().positive().max(10),
  keywords: z.array(z.string()),
  disclaimer: z.string().optional(),
  cards: z.array(cardSchema).min(3),
  useToday: z.object({
    text: z.string(),
    byGoal: z.partialRecord(goalId, z.string()).optional(),
  }),
  sources: z.array(z.object({ label: z.string(), url: z.url().optional() })).min(1),
});

export const pathSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  description: z.string(),
  color: z.enum(COLOR_IDS),
  icon: z.string(),
  goals: z.array(goalId),
  lessons: z.array(z.string()).min(1),
});

export const pathsFileSchema = z.object({ version: z.number(), paths: z.array(pathSchema).min(1) });

export type GoalId = z.infer<typeof goalId>;
export type ColorId = z.infer<typeof colorId>;
export type Visual = z.infer<typeof visualSchema>;
export type VisualOf<K extends Visual['kind']> = Extract<Visual, { kind: K }>;
export type Quiz = z.infer<typeof quizSchema>;
export type QuizOf<K extends Quiz['kind']> = Extract<Quiz, { kind: K }>;
export type Card = z.infer<typeof cardSchema>;
export type TextCard = z.infer<typeof textCard>;
export type QuizCard = z.infer<typeof quizCard>;
export type RecapCard = z.infer<typeof recapCard>;
export type AltExplanation = z.infer<typeof altSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Path = z.infer<typeof pathSchema>;
