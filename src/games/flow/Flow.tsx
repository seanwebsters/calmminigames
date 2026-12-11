import type { GameApi } from '../types';
export default function Flow({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Flow · level {api.level}</div>;
}
