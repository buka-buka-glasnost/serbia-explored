import { useSyncExternalStore } from 'react';
import { useApp } from '../state/store';
import { t } from '../i18n/i18n';
import type { StringKey } from '../i18n/strings';
import { Icon, type IconName } from './Icon';
import { getTheme, setTheme, subscribeTheme, type Theme } from './theme';

const OPTIONS: { theme: Theme; icon: IconName; label: StringKey }[] = [
  { theme: 'light', icon: 'sun', label: 'themeLight' },
  { theme: 'dark', icon: 'candle', label: 'themeDark' },
  { theme: 'auto', icon: 'auto', label: 'themeAuto' },
];

/** Day, night (by candlelight), or the same as the device. */
export function ThemeSwitch() {
  const lang = useApp((s) => s.settings.lang);
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  return (
    <div className="lang-switch theme-switch" role="group" aria-label={t('theme', lang)}>
      {OPTIONS.map((o) => (
        <button
          key={o.theme}
          type="button"
          aria-label={t(o.label, lang)}
          title={t(o.label, lang)}
          aria-pressed={theme === o.theme}
          onClick={() => setTheme(o.theme)}
        >
          <Icon name={o.icon} />
        </button>
      ))}
    </div>
  );
}
