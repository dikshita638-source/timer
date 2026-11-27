import { useEffect, useState } from 'react';
import { SETTING_FIELDS } from '../constants.js';
import { normalizeDuration } from '../utils.js';

export default function DurationSettings({ settings, onChange }) {
  const [draft, setDraft] = useState(() => ({ ...settings }));

  useEffect(() => {
    setDraft({ ...settings });
  }, [settings]);

  const handleChange = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));

    const duration = normalizeDuration(value);
    if (duration !== null && duration !== settings[key]) {
      onChange({ ...settings, [key]: duration });
    }
  };

  const commitField = (key) => {
    const value = normalizeDuration(draft[key]);

    if (value === null) {
      setDraft((current) => ({ ...current, [key]: settings[key] }));
      return;
    }

    if (value !== settings[key]) {
      onChange({ ...settings, [key]: value });
    }

    setDraft((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="duration-fields">
      {SETTING_FIELDS.map((field) => (
        <label key={field.key} className="duration-field">
          <span>{field.shortLabel}</span>
          <span className="duration-input-wrap">
            <input
              type="number"
              min="1"
              max="180"
              inputMode="numeric"
              value={draft[field.key]}
              onChange={(event) => handleChange(field.key, event.target.value)}
              onBlur={() => commitField(field.key)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur();
              }}
            />
            <em>min</em>
          </span>
        </label>
      ))}
    </div>
  );
}
