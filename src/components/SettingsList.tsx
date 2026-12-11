import { update, useAppState } from '../lib/store';
import { haptic } from '../lib/haptics';
import { sound } from '../lib/audio';
import { IconMusic, IconSound, IconVibrate } from './Icons';

export function SettingsList() {
  const s = useAppState((st) => st.settings);
  const vibrateSupported = typeof navigator !== 'undefined' && 'vibrate' in navigator;
  const rows = [
    { key: 'sound' as const, label: 'Sound effects', sub: 'Soft chimes and tactile clicks', Icon: IconSound },
    { key: 'ambient' as const, label: 'Ambient soundscape', sub: 'Distant water and a slow, warm pad', Icon: IconMusic },
    {
      key: 'haptics' as const,
      label: 'Haptics',
      sub: vibrateSupported ? 'Gentle vibration on supported devices' : 'Not supported on this device or browser',
      Icon: IconVibrate,
    },
  ];
  return (
    <div>
      {rows.map(({ key, label, sub, Icon }) => (
        <button
          key={key}
          className="toggle-row"
          role="switch"
          aria-checked={s[key]}
          onClick={() => {
            update((d) => {
              d.settings[key] = !d.settings[key];
            });
            sound.tap();
            if (key === 'haptics' && !s.haptics) setTimeout(() => haptic('soft'), 50);
          }}
        >
          <Icon size={22} />
          <span className="label">
            {label}
            <span className="sub">{sub}</span>
          </span>
          <span className="switch" data-on={s[key]} />
        </button>
      ))}
    </div>
  );
}
