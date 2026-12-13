/**
 * Point d'entrée des visuels : choisit le bon composant selon `visual.kind`
 * (défini dans le JSON de la leçon). Ajouter un visuel = l'ajouter au
 * schéma (src/content/schema.ts) puis ici.
 */
import { View } from 'react-native';

import type { Visual } from '@/content';

import { Bars, BigNumber, Compound, Curve, LifeGrid, Range, Shrink, Split } from './charts';
import { Balance, Circles, Diversify, Filter, Flow, Iceberg, Matrix, Stack, Tokens } from './diagrams';
import { Checklist, IconGrid, Quote } from './lists';

type Props = { visual: Visual; accent: string; active: boolean; a11y?: string };

function Inner({ visual: v, accent, active }: Props) {
  const c = { accent, active };
  switch (v.kind) {
    case 'bigNumber':
      return <BigNumber v={v} {...c} />;
    case 'bars':
      return <Bars v={v} {...c} />;
    case 'split':
      return <Split v={v} {...c} />;
    case 'curve':
      return <Curve v={v} {...c} />;
    case 'compound':
      return <Compound v={v} {...c} />;
    case 'shrink':
      return <Shrink v={v} {...c} />;
    case 'range':
      return <Range v={v} {...c} />;
    case 'lifeGrid':
      return <LifeGrid v={v} {...c} />;
    case 'balance':
      return <Balance v={v} {...c} />;
    case 'circles':
      return <Circles v={v} {...c} />;
    case 'matrix':
      return <Matrix v={v} {...c} />;
    case 'flow':
      return <Flow v={v} {...c} />;
    case 'stack':
      return <Stack v={v} {...c} />;
    case 'iceberg':
      return <Iceberg v={v} {...c} />;
    case 'filter':
      return <Filter v={v} {...c} />;
    case 'diversify':
      return <Diversify v={v} {...c} />;
    case 'tokens':
      return <Tokens v={v} {...c} />;
    case 'checklist':
      return <Checklist v={v} {...c} />;
    case 'iconGrid':
      return <IconGrid v={v} {...c} />;
    case 'quote':
      return <Quote v={v} {...c} />;
  }
}

/** Les visuels interactifs restent accessibles ; les autres sont décrits par `a11y`. */
const INTERACTIVE = new Set<Visual['kind']>(['compound', 'shrink', 'tokens']);

export function VisualView(props: Props) {
  const interactive = INTERACTIVE.has(props.visual.kind);
  return (
    <View
      accessible={!interactive && !!props.a11y}
      accessibilityLabel={!interactive ? props.a11y : undefined}
      accessibilityRole={!interactive ? 'image' : undefined}
      // Les éléments animés ne réapparaissent qu'à l'ouverture de la carte.
      key={props.active ? 'on' : 'off'}
    >
      <Inner {...props} />
    </View>
  );
}
