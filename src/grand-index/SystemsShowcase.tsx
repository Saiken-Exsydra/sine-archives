import { ErodingFolioIndex } from '../eroding-folio/ErodingFolioIndex';

export function SystemsShowcase({ active }: { active: boolean }) {
  return <ErodingFolioIndex embedded active={active}/>;
}
