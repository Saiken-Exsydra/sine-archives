import { Atlas } from '../infinite-index/atlas';

export function SystemsShowcase({ active }: { active: boolean }) {
  return <Atlas embedded active={active}/>;
}
