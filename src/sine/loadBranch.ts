import { prepareTerra } from '../clepsydra/prepareTerra';

// Start the same chunk request used by React.lazy as the glass lifts.
let corporatePromise: Promise<typeof import('./CorporateRecord')> | undefined;
let terminalPromise: Promise<typeof import('../clepsydra/TelemetryTerminal')> | undefined;

export const loadCorporateRecord = () => corporatePromise ??= import('./CorporateRecord');
export const loadTerminal = () => {
  prepareTerra();
  return terminalPromise ??= import('../clepsydra/TelemetryTerminal');
};
