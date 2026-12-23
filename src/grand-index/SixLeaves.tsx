import { SiNECircularEmblem } from '../chrome/SiNECircularEmblem';
import { BranchEmblem } from '../sine/BranchEmblem';
import { BRANCHES } from '../sine/copy';
import type { BranchId } from '../sine/routes';
import './six-leaves.css';

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];

// Paint the outermost leaves first. The corporate seal completes the
// seven positions of the Vitrine, with the chosen branch at the hinge.
export function SixLeaves({ branch }: { branch: BranchId }) {
  const center = BRANCHES.findIndex(entry => entry.id === branch);
  const count = BRANCHES.length + 1;
  return <div className="sine-leaves" data-branch={branch} aria-hidden="true">
    <div className="leaf-halo" />
    {[-3, 3, -2, 2, -1, 1, 0].map(slot => {
      const index = (center + slot + count) % count;
      const entry = BRANCHES[index];
      return <div key={slot} className="sine-leaf" data-slot={slot}>
        <div className="vitrine-glass">
          <span className="vitrine-rim" />
          <span className="vitrine-etch" />
          <span className="leaf-wash" />
          <div className="leaf-label">
            <small>{entry ? numerals[index] : 'IY 1026'}</small>
            {!slot && <span>{entry.name}</span>}
          </div>
          <span className="vitrine-shine" />
        </div>
        <div className="leaf-seal">
          {entry ? <BranchEmblem branch={entry.id} /> : <SiNECircularEmblem mode="seal" decorative />}
        </div>
        <i className="leaf-spine" />
      </div>;
    })}
    <div className="leaf-glint"><i /><i /></div>
  </div>;
}
