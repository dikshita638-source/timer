import { SESSION_TABS } from '../constants.js';

export default function SessionTabs({ activeSession, onSelect }) {
  return (
    <div className="session-tabs" role="tablist" aria-label="Timer session">
      {SESSION_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeSession === tab.id}
          className={`session-tab${activeSession === tab.id ? ' is-active' : ''}`}
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
