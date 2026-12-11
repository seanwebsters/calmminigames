import type { GameApi } from '../types';
export default function Keys({ api }: { api: GameApi }) {
  return <div style={{ padding: 40, textAlign: 'center' }}>Keys · level {api.level}</div>;
}
