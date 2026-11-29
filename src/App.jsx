import { useCallback, useEffect, useRef, useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import FocusMode from './components/FocusMode.jsx';
import MiniTimer from './components/MiniTimer.jsx';
import FloatingTimer from './components/FloatingTimer.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import {
  DEFAULT_SETTINGS,
  PROGRESS_KEY,
  SESSION_NAMES,
  SETTINGS_KEY,
  SETTING_FIELDS,
} from './constants.js';
import { normalizeDuration } from './utils.js';

function readStoredObject(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredObject(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function supportsDocumentPictureInPicture() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.documentPictureInPicture) &&
    typeof window.documentPictureInPicture.requestWindow === 'function'
  );
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function currentDateKey() {
  return formatDateKey(new Date());
}

function shiftDateKey(key, days) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return formatDateKey(date);
}

function normalizeProgress(value) {
  const stored = value && typeof value === 'object' ? value : {};
  const today = currentDateKey();
  const history = Array.isArray(stored.history)
    ? stored.history.filter((entry) => entry && typeof entry === 'object').slice(0, 30)
    : [];

  const progress = {
    date: stored.date || today,
    completedSessions: Number.isFinite(stored.completedSessions)
      ? Math.max(0, Math.floor(stored.completedSessions))
      : 0,
    focusSeconds: Number.isFinite(stored.focusSeconds)
      ? Math.max(0, Math.floor(stored.focusSeconds))
      : 0,
    streak: Number.isFinite(stored.streak) ? Math.max(0, Math.floor(stored.streak)) : 0,
    lastFocusDate: stored.lastFocusDate || history[0]?.date || null,
    history,
  };

  if (progress.date === today) return progress;

  const streak = progress.lastFocusDate === shiftDateKey(today, -1) ? progress.streak : 0;
  return {
    ...progress,
    date: today,
    completedSessions: 0,
    focusSeconds: 0,
    streak,
  };
}

function ensureToday(progress) {
  if (progress?.date === currentDateKey()) return progress;
  return normalizeProgress(progress);
}

function loadSettings() {
  const stored = readStoredObject(SETTINGS_KEY);
  const settings = { ...DEFAULT_SETTINGS };

  for (const field of SETTING_FIELDS) {
    const value = normalizeDuration(stored?.[field.key]);
    if (value !== null) {
      settings[field.key] = value;
    }
  }

  return settings;
}

function loadProgress() {
  return normalizeProgress(readStoredObject(PROGRESS_KEY));
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [view, setView] = useState('dashboard');
  const [session, setSession] = useState('focus');
  const [durationSeconds, setDurationSeconds] = useState(() => loadSettings().focus * 60);
  const [remainingSeconds, setRemainingSeconds] = useState(() => loadSettings().focus * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [dailyProgress, setDailyProgress] = useState(loadProgress);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [pipWindow, setPipWindow] = useState(null);
  const [isFloating, setIsFloating] = useState(false);

  const audioContextRef = useRef(null);
  const completionHandledRef = useRef(false);
  const deadlineRef = useRef(null);
  const pipWindowRef = useRef(null);
  const pipRequestRef = useRef(false);
  const minimizeIntentRef = useRef(false);

  const progress = durationSeconds > 0 ? (durationSeconds - remainingSeconds) / durationSeconds : 0;

  const playCompletionSound = useCallback(() => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass();
      }

      const context = audioContextRef.current;
      if (context.state === 'suspended') {
        context.resume();
      }

      const start = context.currentTime;
      [660, 880].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const offset = start + index * 0.18;

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, offset);
        gain.gain.setValueAtTime(0.0001, offset);
        gain.gain.exponentialRampToValueAtTime(0.06, offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, offset + 0.15);

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(offset);
        oscillator.stop(offset + 0.16);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
      });
    } catch {
      return;
    }
  }, []);

  const completeSession = useCallback(() => {
    if (completionHandledRef.current) return;

    completionHandledRef.current = true;
    deadlineRef.current = null;
    setIsRunning(false);
    setRemainingSeconds(0);
    setMessage(`> ${SESSION_NAMES[session]} session complete`);
    playCompletionSound();

    if (session === 'focus') {
      setDailyProgress((current) => {
        const today = ensureToday(current);
        const streak =
          today.lastFocusDate === today.date
            ? today.streak
            : today.lastFocusDate === shiftDateKey(today.date, -1)
              ? today.streak + 1
              : 1;

        return {
          ...today,
          completedSessions: today.completedSessions + 1,
          focusSeconds: today.focusSeconds + durationSeconds,
          streak,
          lastFocusDate: today.date,
          history: [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              date: today.date,
              completedAt: new Date().toISOString(),
              durationSeconds,
            },
            ...today.history,
          ].slice(0, 30),
        };
      });
    }
  }, [durationSeconds, playCompletionSound, session]);

  const syncTimerToDeadline = useCallback(() => {
    const deadline = deadlineRef.current;
    if (deadline == null) return;

    const nextRemaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    setRemainingSeconds((current) => (current === nextRemaining ? current : nextRemaining));
  }, []);

  useEffect(() => {
    writeStoredObject(SETTINGS_KEY, settings);
  }, [settings]);

  useEffect(() => {
    writeStoredObject(PROGRESS_KEY, dailyProgress);
  }, [dailyProgress]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setDailyProgress((current) => {
        const updated = ensureToday(current);
        return updated === current ? current : updated;
      });
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    if (deadlineRef.current == null) {
      deadlineRef.current = Date.now() + remainingSeconds * 1000;
    }

    syncTimerToDeadline();

    const intervalId = window.setInterval(syncTimerToDeadline, 250);
    const handleVisibilityChange = () => {
      if (!document.hidden) syncTimerToDeadline();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', syncTimerToDeadline);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', syncTimerToDeadline);
    };
  }, [isRunning, syncTimerToDeadline]);

  useEffect(() => {
    if (!isRunning || remainingSeconds !== 0) return;
    completeSession();
  }, [completeSession, isRunning, remainingSeconds]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    return () => {
      const context = audioContextRef.current;
      if (context && context.state !== 'closed') {
        context.close().catch(() => {});
      }
    };
  }, []);

  const handleFloatingClose = useCallback(() => {
    pipWindowRef.current = null;
    setPipWindow(null);
    setIsFloating(false);
  }, []);

  const closePipWindow = useCallback(() => {
    const win = pipWindowRef.current;
    handleFloatingClose();

    if (win && !win.closed) {
      try {
        win.close();
      } catch {
        return;
      }
    }
  }, [handleFloatingClose]);

  const pauseTimer = useCallback(() => {
    const deadline = deadlineRef.current;
    if (deadline == null) return;

    const nextRemaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    deadlineRef.current = null;

    if (nextRemaining === 0) {
      completeSession();
      return;
    }

    setIsRunning(false);
    setRemainingSeconds(nextRemaining);
  }, [completeSession]);

  const startFocus = useCallback(() => {
    minimizeIntentRef.current = false;
    closePipWindow();
    setView('focus');
    setIsMinimized(false);
    setMessage('');

    if (session !== 'focus' || remainingSeconds === 0) {
      const nextDuration = settings.focus * 60;
      setSession('focus');
      setDurationSeconds(nextDuration);
      setRemainingSeconds(nextDuration);
      deadlineRef.current = Date.now() + nextDuration * 1000;
      completionHandledRef.current = false;
    } else if (!isRunning) {
      deadlineRef.current = Date.now() + remainingSeconds * 1000;
      completionHandledRef.current = false;
    }

    setIsRunning(true);
  }, [closePipWindow, isRunning, remainingSeconds, session, settings]);

  const exitFocus = useCallback(() => {
    setView('dashboard');
  }, []);

  const minimizeTimer = useCallback(async () => {
    setView('dashboard');
    setIsMinimized(true);
    minimizeIntentRef.current = true;

    if (pipWindowRef.current || pipRequestRef.current || !supportsDocumentPictureInPicture()) {
      return;
    }

    pipRequestRef.current = true;

    try {
      const win = await window.documentPictureInPicture.requestWindow({
        width: 320,
        height: 300,
      });

      if (!minimizeIntentRef.current || !win || win.closed) {
        if (win && !win.closed) win.close();
        return;
      }

      pipWindowRef.current = win;
      setPipWindow(win);
      setIsFloating(true);
    } catch {
      setIsFloating(false);
    } finally {
      pipRequestRef.current = false;
    }
  }, []);

  const restoreTimer = useCallback(() => {
    minimizeIntentRef.current = false;
    setIsMinimized(false);
    setView('focus');
    window.setTimeout(closePipWindow, 0);
  }, [closePipWindow]);

  const selectSession = useCallback(
    (nextSession) => {
      const nextDuration = settings[nextSession] * 60;
      deadlineRef.current = null;
      setSession(nextSession);
      setDurationSeconds(nextDuration);
      setRemainingSeconds(nextDuration);
      setIsRunning(false);
      setMessage('');
      completionHandledRef.current = false;
    },
    [settings],
  );

  const resetTimer = useCallback(() => {
    deadlineRef.current = null;
    setRemainingSeconds(durationSeconds);
    setIsRunning(false);
    setMessage('');
    completionHandledRef.current = false;
  }, [durationSeconds]);

  const toggleTimer = useCallback(() => {
    if (isRunning) {
      pauseTimer();
      return;
    }

    const nextRemaining = remainingSeconds === 0 ? durationSeconds : remainingSeconds;
    deadlineRef.current = Date.now() + nextRemaining * 1000;
    setRemainingSeconds(nextRemaining);
    setMessage('');
    completionHandledRef.current = false;
    setIsRunning(true);
  }, [durationSeconds, isRunning, pauseTimer, remainingSeconds]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      return;
    }
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const saveSettings = useCallback(
    (nextSettings) => {
      const nextDuration = nextSettings[session] * 60;
      deadlineRef.current = null;
      setSettings(nextSettings);
      setDurationSeconds(nextDuration);
      setRemainingSeconds(nextDuration);
      setIsRunning(false);
      setMessage('');
      completionHandledRef.current = false;
      setSettingsOpen(false);
    },
    [session],
  );

  const applyDashboardSettings = useCallback(
    (nextSettings) => {
      setSettings(nextSettings);

      if (!isRunning && (remainingSeconds === durationSeconds || remainingSeconds === 0)) {
        const nextDuration = nextSettings[session] * 60;
        deadlineRef.current = null;
        setDurationSeconds(nextDuration);
        setRemainingSeconds(nextDuration);
        completionHandledRef.current = false;
      }
    },
    [isRunning, remainingSeconds, durationSeconds, session],
  );

  const primaryLabel = isRunning
    ? 'PAUSE'
    : remainingSeconds === durationSeconds || remainingSeconds === 0
      ? 'START'
      : 'RESUME';

  return (
    <>
      {view === 'dashboard' ? (
        <Dashboard
          settings={settings}
          dailyProgress={dailyProgress}
          session={session}
          remainingSeconds={remainingSeconds}
          durationSeconds={durationSeconds}
          isRunning={isRunning}
          message={message}
          onStartFocus={startFocus}
          onSettingsChange={applyDashboardSettings}
        />
      ) : (
        <FocusMode
          session={session}
          remainingSeconds={remainingSeconds}
          isRunning={isRunning}
          progress={progress}
          message={message}
          primaryLabel={primaryLabel}
          isFullscreen={isFullscreen}
          onSelectSession={selectSession}
          onToggleTimer={toggleTimer}
          onReset={resetTimer}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleFullscreen={toggleFullscreen}
          onMinimize={minimizeTimer}
          onExit={exitFocus}
        />
      )}

      {pipWindow && isFloating && (
        <FloatingTimer
          pipWindow={pipWindow}
          session={session}
          remainingSeconds={remainingSeconds}
          isRunning={isRunning}
          message={message}
          primaryLabel={primaryLabel}
          onToggleTimer={toggleTimer}
          onRestore={restoreTimer}
          onSyncTimer={syncTimerToDeadline}
          onClose={handleFloatingClose}
        />
      )}

      {isMinimized && !isFloating && (
        <MiniTimer
          session={session}
          remainingSeconds={remainingSeconds}
          isRunning={isRunning}
          message={message}
          onToggleTimer={toggleTimer}
          onRestore={restoreTimer}
        />
      )}

      {settingsOpen && view === 'focus' && (
        <SettingsModal
          settings={settings}
          onSave={saveSettings}
          onClose={closeSettings}
        />
      )}
    </>
  );
}
