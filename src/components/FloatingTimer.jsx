import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { SESSION_NAMES } from '../constants.js';
import { formatTime } from '../utils.js';
import pipTimerStyles from '../pip-timer.css?inline';

function FloatingTimerView({
  session,
  remainingSeconds,
  isRunning,
  message,
  primaryLabel,
  onToggleTimer,
  onRestore,
}) {
  return (
    <div className="pip-timer-shell">
      <div className="pip-timer-header">
        <span className="pip-timer-dot" />
        <span>{SESSION_NAMES[session]}</span>
      </div>

      <div className="pip-timer-time" aria-label="Remaining time">
        {formatTime(remainingSeconds)}
      </div>

      {message && (
        <p className="pip-timer-message" role="status">
          {message}
        </p>
      )}

      <div className="pip-timer-actions">
        <button
          type="button"
          className="pip-timer-button"
          aria-label={isRunning ? 'Pause timer' : 'Resume timer'}
          onClick={onToggleTimer}
        >
          {primaryLabel}
        </button>
        <button
          type="button"
          className="pip-timer-button"
          aria-label="Restore timer"
          onClick={onRestore}
        >
          RESTORE
        </button>
      </div>
    </div>
  );
}

export default function FloatingTimer({
  pipWindow,
  session,
  remainingSeconds,
  isRunning,
  message,
  primaryLabel,
  onToggleTimer,
  onRestore,
  onSyncTimer,
  onClose,
}) {
  const rootRef = useRef(null);
  const latestPropsRef = useRef(null);
  const closeRef = useRef(onClose);
  const syncRef = useRef(onSyncTimer);

  closeRef.current = onClose;
  syncRef.current = onSyncTimer;
  latestPropsRef.current = {
    session,
    remainingSeconds,
    isRunning,
    message,
    primaryLabel,
    onToggleTimer,
    onRestore,
  };

  useEffect(() => {
    if (!pipWindow || pipWindow.closed) return;

    const pipDocument = pipWindow.document;
    const body = pipDocument?.body;
    const head = pipDocument?.head;

    if (!body || !head) {
      closeRef.current();
      return;
    }

    pipDocument.title = 'Pomodoro timer';

    const style = pipDocument.createElement('style');
    style.textContent = pipTimerStyles;
    head.appendChild(style);

    const container = pipDocument.createElement('div');
    container.id = 'pip-root';
    body.appendChild(container);

    let root;
    try {
      root = createRoot(container);
      rootRef.current = root;
      root.render(<FloatingTimerView {...latestPropsRef.current} />);
    } catch {
      style.remove();
      container.remove();
      closeRef.current();
      return;
    }

    const handlePageHide = () => {
      closeRef.current();
    };
    const sync = () => {
      syncRef.current();
    };

    const intervalId = pipWindow.setInterval(sync, 200);
    pipWindow.addEventListener('pagehide', handlePageHide);
    pipWindow.addEventListener('focus', sync);
    pipDocument.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      try {
        pipWindow.clearInterval(intervalId);
        pipWindow.removeEventListener('pagehide', handlePageHide);
        pipWindow.removeEventListener('focus', sync);
        pipDocument.removeEventListener('visibilitychange', sync);
        root.unmount();
      } catch {
        return;
      } finally {
        rootRef.current = null;
        style.remove();
        container.remove();
      }
    };
  }, [pipWindow]);

  useEffect(() => {
    if (!rootRef.current) return;
    rootRef.current.render(<FloatingTimerView {...latestPropsRef.current} />);
  });

  return null;
}
