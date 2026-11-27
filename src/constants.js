export const DEFAULT_SETTINGS = {
  focus: 25,
  short: 5,
  long: 15,
};

export const SESSION_TABS = [
  { id: 'focus', label: './pomodoro' },
  { id: 'short', label: './short break' },
  { id: 'long', label: './long break' },
];

export const SESSION_NAMES = {
  focus: 'focus',
  short: 'short break',
  long: 'long break',
};

export const SETTINGS_KEY = 'pomodoro.settings';
export const PROGRESS_KEY = 'pomodoro.daily-progress';

export const SETTING_FIELDS = [
  { key: 'focus', label: 'focus minutes', shortLabel: 'focus' },
  { key: 'short', label: 'short break minutes', shortLabel: 'short break' },
  { key: 'long', label: 'long break minutes', shortLabel: 'long break' },
];
