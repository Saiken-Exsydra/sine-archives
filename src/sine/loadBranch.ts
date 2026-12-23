// Start the same chunk request used by React.lazy as the glass lifts.
export const loadCorporateRecord = () => import('./CorporateRecord');
export const loadTerminal = () => import('../clepsydra/TelemetryTerminal');
