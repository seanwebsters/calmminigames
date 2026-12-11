import type { GameApi } from '../types';
export default function Unwind({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Unwind · level {api.level}</div>;
}
