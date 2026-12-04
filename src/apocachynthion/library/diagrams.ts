import type { ComponentType } from 'react';
import { DiveDepthFigure } from '../illustrations/DiveDepth';
import { DiveOutcomesFigure } from '../illustrations/DiveOutcomes';
import { InscriptionPlate } from './InscriptionPlate';

export const academyDiagrams: ReadonlyMap<string, ComponentType> = new Map<string, ComponentType>([
  ['diagram:inscription', InscriptionPlate],
  ['diagram:dive-depth', DiveDepthFigure],
  ['diagram:dive-outcomes', DiveOutcomesFigure],
]);
