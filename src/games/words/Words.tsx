import type { GameApi } from '../types';
export default function Words({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Words · level {api.level}</div>;
}
