import IconButton from './IconButton.jsx';
import ProgressBar from './ProgressBar.jsx';
import SessionTabs from './SessionTabs.jsx';
import { FullscreenIcon, MinimizeIcon, ResetIcon, SettingsIcon } from './Icons.jsx';
import { formatTime } from '../utils.js';

export default function FocusMode({
  session,
  remainingSeconds,
  isRunning,
  progress,
  message,
  primaryLabel,
  isFullscreen,
  onSelectSession,
  onToggleTimer,
  onReset,
  onOpenSettings,
  onToggleFullscreen,
  onMinimize,
  onExit,
}) {
  return (
    <main className="app-shell focus-shell">
      <button type="button" className="exit-focus" onClick={onExit}>
        ← dashboard
      </button>

      <div className="timer-column">
        <section className="timer-panel" aria-label="Pomodoro timer">
          <SessionTabs activeSession={session} onSelect={onSelectSession} />

          <div className="timer-display" aria-label="Remaining time">
            {formatTime(remainingSeconds)}
          </div>

          <button type="button" className="primary-button" onClick={onToggleTimer}>
            {primaryLabel}
          </button>

          <div className="icon-row">
            <IconButton label="Reset timer" onClick={onReset}>
              <ResetIcon />
            </IconButton>
            <IconButton label="Settings" onClick={onOpenSettings}>
              <SettingsIcon />
            </IconButton>
            <IconButton
              label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              onClick={onToggleFullscreen}
            >
              <FullscreenIcon />
            </IconButton>
            <IconButton label="Minimize timer" onClick={onMinimize}>
              <MinimizeIcon />
            </IconButton>
          </div>

          {message && (
            <p className="completion-message" role="status">
              {message}
            </p>
          )}
        </section>

        <ProgressBar progress={progress} isRunning={isRunning} />
      </div>
    </main>
  );
}
