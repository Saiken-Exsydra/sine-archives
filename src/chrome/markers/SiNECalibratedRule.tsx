import { SiNEDiamond } from './SiNEDiamond';

export function SiNECalibratedRule({ diamond = false }: { diamond?: boolean }) {
  return <span className="sine-calibrated" aria-hidden="true">{diamond && <SiNEDiamond />}</span>;
}
