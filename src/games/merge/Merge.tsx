import type { GameApi } from '../types';
export default function Merge({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Merge · level {api.level}</div>;
}
