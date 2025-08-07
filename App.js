import { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [breakLength, setBreakLength] = useState(5);
  const [sessionLength, setSessionLength] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isSession, setIsSession] = useState(true);
  const [isWaiting, setIsWaiting] = useState(false);

  // To always get the latest isSession value inside setTimeout
  const isSessionRef = useRef(isSession);
  useEffect(() => {
    isSessionRef.current = isSession;
  }, [isSession]);

  useEffect(() => {
    let timer = null;
    if (isRunning && !isWaiting) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev === 0) {
            setIsWaiting(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, isWaiting]);

  // Handle waiting state: play beep and switch after 1s
  useEffect(() => {
    if (isWaiting && timeLeft === 0) {
      const audio = document.getElementById('beep');
      if (audio) {
        audio.currentTime = 0;
        audio.play();
      }
      const timeout = setTimeout(() => {
        setIsSession(prevSession => !prevSession);
        setTimeLeft((isSessionRef.current ? breakLength : sessionLength) * 60);
        setIsWaiting(false);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [isWaiting, timeLeft, breakLength, sessionLength]);

  const formatTime = (time) => {
    let minutes = Math.floor(time / 60);
    let seconds = time % 60;
    return `${minutes < 10 ? '0' + minutes : minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };

  const handleReset = () => {
    setBreakLength(5);
    setSessionLength(25);
    setTimeLeft(25 * 60);
    setIsRunning(false);
    setIsSession(true);
    setIsWaiting(false);
    const audio = document.getElementById('beep');
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  };

  const handleStartStop = () => {
    setIsRunning(prev => !prev);
  };

  const incrementBreak = () => {
    if (!isRunning && breakLength < 60) setBreakLength(breakLength + 1);
  };

  const decrementBreak = () => {
    if (!isRunning && breakLength > 1) setBreakLength(breakLength - 1);
  };

  const incrementSession = () => {
    if (!isRunning && sessionLength < 60) {
      setSessionLength(sessionLength + 1);
      setTimeLeft((sessionLength + 1) * 60);
    }
  };

  const decrementSession = () => {
    if (!isRunning && sessionLength > 1) {
      setSessionLength(sessionLength - 1);
      setTimeLeft((sessionLength - 1) * 60);
    }
  };

  return (
    <div id="app">
      <h1>25 + 5 Clock</h1>

      <div className="length-controls">
        <div id="break-label">
          <h3>Break Length</h3>
          <button id="break-decrement" onClick={decrementBreak}>-</button>
          <span id="break-length">{breakLength}</span>
          <button id="break-increment" onClick={incrementBreak}>+</button>
        </div>

        <div id="session-label">
          <h3>Session Length</h3>
          <button id="session-decrement" onClick={decrementSession}>-</button>
          <span id="session-length">{sessionLength}</span>
          <button id="session-increment" onClick={incrementSession}>+</button>
        </div>
      </div>

      <div id="timer">
        <h2 id="timer-label">{isSession ? 'Session' : 'Break'}</h2>
        <div id="time-left">{formatTime(timeLeft)}</div>
      </div>

      <div id="controls">
        <button id="start_stop" onClick={handleStartStop}>Start / Stop</button>
        <button id="reset" onClick={handleReset}>Reset</button>
      </div>

      <audio
        id="beep"
        preload="auto"
        src="https://www.freecodecamp.org/testable-projects-fcc/audio/BeepSound.wav"
      />
    </div>
  );
}

export default App;
