import { Atlas } from '../infinite-index/atlas';

export function SystemsShowcase({ active }: { active: boolean }) {
  return <Atlas edition="nacre" embedded active={active}/>;
}
