import type { GameApi } from '../types';
export default function Seek({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Seek · level {api.level}</div>;
}
