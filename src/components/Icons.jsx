const iconProps = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'square',
  strokeLinejoin: 'miter',
  'aria-hidden': true,
};

export function ResetIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 4v6h6" />
      <path d="M5.5 10a7 7 0 1 1 1.3 6.5" />
    </svg>
  );
}

export function SettingsIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
    </svg>
  );
}

export function FullscreenIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </svg>
  );
}

export function MinimizeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 12h16" />
    </svg>
  );
}
