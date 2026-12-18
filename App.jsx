import { useState, useEffect, useRef } from "react";

// The three sessions and how long each one lasts (in seconds)
const SESSIONS = {
  focus: { label: "Focus", seconds: 25 * 60 },
  short: { label: "Short Break", seconds: 5 * 60 },
  long: { label: "Long Break", seconds: 15 * 60 },
};

// Ring size for the circular progress bar
const RADIUS = 120;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Turns 1500 seconds into "25:00"
function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function App() {
  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(SESSIONS.focus.seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [completedFocus, setCompletedFocus] = useState(0);

  const endTimeRef = useRef(0); // the moment the timer should hit 00:00
  const audioRef = useRef(null); // browser audio, used for the beep

  const total = SESSIONS[mode].seconds;
  const progress = secondsLeft / total; // 1 = full, 0 = finished

  // Play three short beeps using the browser's built-in audio (no sound file needed)
  function playSound() {
    const audio = audioRef.current;
    if (!audio) return;
    [0, 0.35, 0.7].forEach((delay) => {
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      volume.gain.value = 0.25;
      oscillator.connect(volume);
      volume.connect(audio.destination);
      oscillator.start(audio.currentTime + delay);
      oscillator.stop(audio.currentTime + delay + 0.2);
    });
  }

  // Start counting down
  function handleStart() {
    // Browsers only allow sound after a click, so we set it up here
    if (!audioRef.current) {
      audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    audioRef.current.resume();
    if (secondsLeft > 0) setIsRunning(true);
  }

  function handlePause() {
    setIsRunning(false);
  }

  // Put the current session back to its full time
  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(SESSIONS[mode].seconds);
  }

  // Switch to another session (Focus / Short Break / Long Break)
  function handleSelectMode(newMode) {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(SESSIONS[newMode].seconds);
  }

  // The countdown. It compares the clock to the end time, so it stays accurate
  // even if the browser tab is in the background.
  useEffect(() => {
    if (!isRunning) return;

    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }, 250);

    return () => clearInterval(timer);
  }, [isRunning]);

  // When the time reaches 0: beep, stop, and move on to the next session
  useEffect(() => {
    if (!isRunning || secondsLeft !== 0) return;

    setIsRunning(false);
    playSound();

    if (mode === "focus") {
      const count = completedFocus + 1;
      setCompletedFocus(count);
      // Every 4th focus session earns a long break
      const next = count % 4 === 0 ? "long" : "short";
      setMode(next);
      setSecondsLeft(SESSIONS[next].seconds);
    } else {
      setMode("focus");
      setSecondsLeft(SESSIONS.focus.seconds);
    }
  }, [secondsLeft, isRunning]);

  // Show the time in the browser tab title
  useEffect(() => {
    document.title = `${formatTime(secondsLeft)} · ${SESSIONS[mode].label}`;
  }, [secondsLeft, mode]);

  return (
    <main className={`page ${mode}`}>
      <section className="card">
        {/* Session tabs */}
        <div className="tabs" role="tablist">
          {Object.entries(SESSIONS).map(([key, session]) => (
            <button
              key={key}
              role="tab"
              aria-selected={mode === key}
              className={`tab ${mode === key ? "active" : ""}`}
              onClick={() => handleSelectMode(key)}
            >
              {session.label}
            </button>
          ))}
        </div>

        {/* Countdown inside a progress ring */}
        <div className="timer">
          <svg viewBox="0 0 280 280" className="ring" aria-hidden="true">
            <circle className="ring-track" cx="140" cy="140" r={RADIUS} />
            <circle
              className="ring-progress"
              cx="140"
              cy="140"
              r={RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            />
          </svg>
          <div className="timer-text">
            <span className="time" role="timer">
              {formatTime(secondsLeft)}
            </span>
            <span className="session-name">
              {SESSIONS[mode].label}
              {isRunning ? "" : secondsLeft === total ? "" : " · Paused"}
            </span>
          </div>
        </div>

        {/* Control buttons */}
        <div className="controls">
          {isRunning ? (
            <button className="btn primary" onClick={handlePause}>
              Pause
            </button>
          ) : (
            <button className="btn primary" onClick={handleStart}>
              Start
            </button>
          )}
          <button className="btn secondary" onClick={handleReset}>
            Reset
          </button>
        </div>

        <p className="count">
          Focus sessions completed: <strong>{completedFocus}</strong>
        </p>
      </section>
    </main>
  );
}
