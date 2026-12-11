import type { GameApi } from '../types';
export default function Blocks({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Blocks · level {api.level}</div>;
}
