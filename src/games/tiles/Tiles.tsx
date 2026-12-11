import type { GameApi } from '../types';
export default function Tiles({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Tiles · level {api.level}</div>;
}
