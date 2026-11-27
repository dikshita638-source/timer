export default function ProgressBar({ progress, isRunning }) {
  const width = `${Math.min(100, Math.max(0, progress * 100))}%`;

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label="Session progress"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={Math.round(progress * 100)}
    >
      <div
        className={`progress-fill${isRunning ? ' is-running' : ''}`}
        style={{ width }}
      />
    </div>
  );
}
