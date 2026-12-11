import { useEffect } from 'react';
import { useRoute } from './lib/router';
import { Home } from './screens/Home';
import { Games } from './screens/Games';
import { Daily } from './screens/Daily';
import { Profile } from './screens/Profile';
import { Intro } from './screens/Intro';
import { Play } from './screens/Play';
import { gameById } from './games/registry';

export function App() {
  const r = useRoute();
  useEffect(() => {
    document.title = r.name === 'intro' || r.name === 'play' ? `${gameById[r.id]?.title ?? 'Calm Games'} · Calm Games` : 'Calm Games';
  }, [r]);
  let screen;
  switch (r.name) {
    case 'games':
      screen = <Games />;
      break;
    case 'daily':
      screen = <Daily />;
      break;
    case 'profile':
      screen = <Profile />;
      break;
    case 'intro':
      screen = gameById[r.id] ? <Intro id={r.id} /> : <Home />;
      break;
    case 'play':
      screen = gameById[r.id] ? <Play key={`${r.id}-${r.daily ?? ''}`} id={r.id} daily={r.daily} /> : <Home />;
      break;
    default:
      screen = <Home />;
  }
  return (
    <div className="device">
      <div className="route" key={r.name === 'play' || r.name === 'intro' ? `${r.name}-${r.id}` : r.name}>
        {screen}
      </div>
    </div>
  );
}
