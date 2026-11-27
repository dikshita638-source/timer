import DurationSettings from './DurationSettings.jsx';
import { formatClock, formatDuration, formatTime } from '../utils.js';

export default function Dashboard({
  settings,
  dailyProgress,
  session,
  remainingSeconds,
  durationSeconds,
  isRunning,
  message,
  onStartFocus,
  onSettingsChange,
}) {
  const activeFocus = isRunning || (remainingSeconds < durationSeconds && remainingSeconds > 0);
  const stats = [
    {
      label: "today's focus",
      value: formatDuration(dailyProgress.focusSeconds),
      hint: 'logged minutes',
    },
    {
      label: 'sessions done',
      value: String(dailyProgress.completedSessions).padStart(2, '0'),
      hint: 'completed today',
    },
    {
      label: 'daily streak',
      value: `${dailyProgress.streak}d`,
      hint: 'consecutive days',
    },
  ];

  const status = message
    ? message
    : activeFocus && session === 'focus'
      ? `> focus in progress · ${formatTime(remainingSeconds)} left`
      : activeFocus
        ? `> ${session} break in progress`
        : '> ready when you are';

  return (
    <main className="dashboard-shell">
      <div className="dashboard-frame">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-kicker">// study-os</p>
            <h1 className="dashboard-title">pomodoro</h1>
          </div>
          <p className="dashboard-status">
            <span className="dashboard-status-dot" />
            {activeFocus ? 'session active' : 'system ready'}
          </p>
        </header>

        <div className="dashboard-grid">
          <section className="dashboard-hero">
            <div>
              <p className="section-label">[ session ]</p>
              <h2>deep work, minimal noise.</h2>
              <p className="dashboard-subtext">
                Start a {settings.focus} minute focus block. Breaks stay short, progress stays honest.
              </p>
            </div>

            <div>
              <button type="button" className="start-focus-button" onClick={onStartFocus}>
                {activeFocus && session === 'focus' ? 'RETURN TO FOCUS →' : 'START FOCUS →'}
              </button>
              <p className="dashboard-status-line">{status}</p>
            </div>
          </section>

          <section className="dashboard-stats" aria-label="Today's progress">
            {stats.map((stat) => (
              <div key={stat.label} className="stat-card">
                <span className="stat-label">{stat.label}</span>
                <strong className="stat-value">{stat.value}</strong>
                <span className="stat-hint">{stat.hint}</span>
              </div>
            ))}
          </section>
        </div>

        <div className="dashboard-lower">
          <section className="dashboard-history">
            <p className="section-label">[ session log ]</p>
            {dailyProgress.history.length > 0 ? (
              <ul className="history-list">
                {dailyProgress.history.slice(0, 5).map((entry) => (
                  <li key={entry.id}>
                    <span className="history-time">
                      {entry.date === dailyProgress.date ? '' : `${entry.date.slice(5)} `}
                      {formatClock(entry.completedAt)}
                    </span>
                    <span>focus · {formatDuration(entry.durationSeconds)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="history-empty">&gt; no sessions logged yet</p>
            )}
          </section>

          <section className="dashboard-settings">
            <p className="section-label">[ durations ]</p>
            <DurationSettings settings={settings} onChange={onSettingsChange} />
          </section>
        </div>
      </div>
    </main>
  );
}
