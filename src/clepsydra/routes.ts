export const nodes = ['orbit', 'glasswatchers', 'glassthreaders', 'glass-sink', 'crystallink'] as const;
export type NodeId = typeof nodes[number];
export type TerminalView = NodeId | 'glass-sink/crystallink';

const path = '/history/clepsydra';
const views: readonly TerminalView[] = [...nodes, 'glass-sink/crystallink'];

export function terminalRoute(route: string) {
  if (route === path) return 'orbit';
  return views.find(view => route === path + '/' + view);
}

export const terminalHref = (view: TerminalView) => '#' + path + (view === 'orbit' ? '' : '/' + view);
