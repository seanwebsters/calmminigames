import type { GameApi } from '../types';
export default function Match({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Match · level {api.level}</div>;
}
