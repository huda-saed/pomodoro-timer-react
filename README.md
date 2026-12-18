# Pomodoro Timer

A simple, minimalist Pomodoro timer built with **React** and plain **CSS**.

## Features

- 25-minute **Focus** timer
- 5-minute **Short Break** and 15-minute **Long Break**
- **Start**, **Pause**, and **Reset** buttons
- Large countdown with a circular progress ring
- Shows the current session (Focus, Short Break, or Long Break)
- Plays a beep sound when the timer ends
- Moves to the next session automatically (every 4th focus session leads to a long break)
- Shows the time in the browser tab title
- Responsive red, white, and light gray design

## Getting Started

You need [Node.js](https://nodejs.org) (version 18 or newer).

```bash
# 1. Install the dependencies
npm install

# 2. Start the app
npm run dev
```

Open the link shown in your terminal (usually http://localhost:5173).

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
pomodoro-timer/
├── index.html        # Page that loads the app
├── package.json      # Project info and dependencies
├── vite.config.js    # Vite settings
└── src/
    ├── main.jsx      # Starts React
    ├── App.jsx       # The whole app (logic + layout)
    └── App.css       # All the styling
```

## How It Works (in short)

1. `useState` stores the current session, the seconds left, and whether the timer is running.
2. A `useEffect` runs a timer while the app is running. It compares the clock to the end time, so the countdown stays correct even in a background tab.
3. Another `useEffect` notices when the time reaches 0, plays the sound, and switches to the next session.
4. The sound is made with the browser's Web Audio API, so no sound file is needed. Click **Start** at least once so the browser allows sound.

## Customizing

- **Durations:** change the `seconds` values in `SESSIONS` at the top of `src/App.jsx`.
- **Colors:** edit the variables at the top of `src/App.css`.
- **Sound:** change the frequency (`880`) or the beep timings in `playSound()`.
