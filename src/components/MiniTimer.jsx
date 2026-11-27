import { SESSION_NAMES } from '../constants.js';
import { formatTime } from '../utils.js';

export default function MiniTimer({
  session,
  remainingSeconds,
  isRunning,
  message,
  onToggleTimer,
  onRestore,
}) {
  return (
    <aside className="mini-timer" aria-label="Mini timer">
      <div className="mini-timer-header">
        <span className="mini-timer-dot" />
        <span>{SESSION_NAMES[session]}</span>
      </div>

      <div className="mini-timer-time" aria-label="Remaining time">
        {formatTime(remainingSeconds)}
      </div>

      {message && (
        <p className="mini-timer-message" role="status">
          {message}
        </p>
      )}

      <div className="mini-timer-actions">
        <button
          type="button"
          className="mini-timer-button"
          aria-label={isRunning ? 'Pause timer' : 'Resume timer'}
          title={isRunning ? 'Pause timer' : 'Resume timer'}
          onClick={onToggleTimer}
        >
          {isRunning ? 'PAUSE' : 'RESUME'}
        </button>
        <button
          type="button"
          className="mini-timer-button"
          aria-label="Restore timer"
          title="Restore timer"
          onClick={onRestore}
        >
          RESTORE
        </button>
      </div>
    </aside>
  );
}
