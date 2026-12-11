import { navigate, type Route } from '../lib/router';
import { sound } from '../lib/audio';
import { haptic } from '../lib/haptics';
import { IconDaily, IconGames, IconHome, IconProfile } from './Icons';

const items = [
  { name: 'home', label: 'Home', Icon: IconHome },
  { name: 'games', label: 'Games', Icon: IconGames },
  { name: 'daily', label: 'Daily', Icon: IconDaily },
  { name: 'profile', label: 'Profile', Icon: IconProfile },
] as const;

export function BottomNav({ active }: { active: Route['name'] }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {items.map(({ name, label, Icon }) => (
        <button
          key={name}
          aria-current={active === name ? 'page' : undefined}
          onClick={() => {
            if (active === name) return;
            sound.tap();
            haptic('tap');
            navigate({ name } as Route, true);
          }}
        >
          <Icon size={24} />
          {label}
        </button>
      ))}
    </nav>
  );
}
