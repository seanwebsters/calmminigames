import type { GameApi } from '../types';
export default function Bubbles({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Bubbles · level {api.level}</div>;
}
