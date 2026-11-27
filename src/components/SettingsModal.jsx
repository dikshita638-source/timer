import { useEffect, useState } from 'react';
import { SETTING_FIELDS } from '../constants.js';
import { normalizeDuration } from '../utils.js';

export default function SettingsModal({ settings, onSave, onClose }) {
  const [draft, setDraft] = useState(() => ({ ...settings }));
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};

    for (const field of SETTING_FIELDS) {
      const value = normalizeDuration(draft[field.key]);
      if (value === null) {
        setError('> enter 1-180 minutes');
        return;
      }
      next[field.key] = value;
    }

    onSave(next);
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="settings-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <div className="settings-header">
          <h2 id="settings-title">&gt; settings</h2>
          <button type="button" className="settings-close" aria-label="Close settings" onClick={onClose}>
            x
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {SETTING_FIELDS.map((field) => (
            <label key={field.key} className="settings-field">
              <span>{field.label}</span>
              <input
                type="number"
                min="1"
                max="180"
                inputMode="numeric"
                value={draft[field.key]}
                onChange={(event) => {
                  setDraft((current) => ({ ...current, [field.key]: event.target.value }));
                  setError('');
                }}
              />
            </label>
          ))}

          {error && <p className="settings-error">{error}</p>}

          <div className="settings-actions">
            <button type="button" className="settings-cancel" onClick={onClose}>
              cancel
            </button>
            <button type="submit" className="settings-save">
              save
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
