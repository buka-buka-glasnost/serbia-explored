import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useApp } from '../state/store';
import { setTheme } from './theme';
import { ThemeSwitch } from './ThemeSwitch';

const initial = useApp.getState();
beforeEach(() => {
  useApp.setState(initial, true);
  useApp.setState({ settings: { ...initial.settings, lang: 'en' } });
  setTheme('auto');
});

describe('ThemeSwitch', () => {
  it('starts on automatic and switches to night and to day', async () => {
    render(<ThemeSwitch />);
    expect(screen.getByRole('group', { name: 'Day or night' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Same as the device', pressed: true })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Night' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByRole('button', { name: 'Night', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Same as the device', pressed: false })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Day' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
