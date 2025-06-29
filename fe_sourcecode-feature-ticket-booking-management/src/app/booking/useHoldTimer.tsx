import { useEffect, useState, useCallback } from "react";

const HOLD_KEY = "hold_start_time";
const HOLD_DURATION = 100 * 60; 

export function useHoldTimer() {
  const [secondsLeft, setSecondsLeft] = useState(HOLD_DURATION);
  const [expired, setExpired] = useState(false);

  // Lấy thời gian bắt đầu từ localStorage hoặc set mới
  const getOrSetStart = useCallback(() => {
    let start = localStorage.getItem(HOLD_KEY);
    if (!start) {
      start = Date.now().toString();
      localStorage.setItem(HOLD_KEY, start);
    }
    return parseInt(start, 10);
  }, []);

  // Reset timer (dùng cho success)
  const resetHold = useCallback(() => {
    localStorage.removeItem(HOLD_KEY);
    setSecondsLeft(HOLD_DURATION);
    setExpired(false);
  }, []);

  useEffect(() => {
    const start = getOrSetStart();
    const tick = () => {
      const now = Date.now();
      const elapsed = Math.floor((now - start) / 1000);
      const left = HOLD_DURATION - elapsed;
      setSecondsLeft(left > 0 ? left : 0);
      setExpired(left <= 0);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [getOrSetStart]);

  return { secondsLeft, expired, resetHold };
} 