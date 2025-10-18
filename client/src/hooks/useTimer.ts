import { useEffect, useRef, useState, useCallback } from "react";

interface TimerState {
  totalMs: number;
  isRunning: boolean;
  isPaused: boolean;
}

export function useTimer(initialMs: number = 0, type: "stopwatch" | "countdown" = "stopwatch") {
  const [state, setState] = useState<TimerState>({
    totalMs: initialMs,
    isRunning: false,
    isPaused: false,
  });

  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const start = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isRunning: true,
      isPaused: false,
    }));
    lastTimeRef.current = Date.now();
  }, []);

  const pause = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPaused: true,
      isRunning: false,
    }));
  }, []);

  const resume = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPaused: false,
      isRunning: true,
    }));
    lastTimeRef.current = Date.now();
  }, []);

  const reset = useCallback(() => {
    setState({
      totalMs: initialMs,
      isRunning: false,
      isPaused: false,
    });
  }, [initialMs]);

  const stop = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isRunning: false,
      isPaused: false,
    }));
  }, []);

  // Animation loop for smooth updates
  useEffect(() => {
    if (!state.isRunning) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const animate = () => {
      const now = Date.now();
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      setState((prev) => {
        let newTotal = prev.totalMs;

        if (type === "stopwatch") {
          newTotal += delta;
        } else {
          newTotal -= delta;
        }

        return {
          ...prev,
          totalMs: newTotal,
        };
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [state.isRunning, type]);

  return {
    totalMs: state.totalMs,
    isRunning: state.isRunning,
    isPaused: state.isPaused,
    start,
    pause,
    resume,
    reset,
    stop,
  };
}

/**
 * Format milliseconds to HH:MM:SS format
 */
export function formatTime(ms: number): string {
  const isNegative = ms < 0;
  const absMs = Math.abs(ms);

  const hours = Math.floor(absMs / 3600000);
  const minutes = Math.floor((absMs % 3600000) / 60000);
  const seconds = Math.floor((absMs % 60000) / 1000);

  const parts = [];
  if (hours > 0 || isNegative) {
    parts.push(String(hours).padStart(2, "0"));
  }
  parts.push(String(minutes).padStart(2, "0"));
  parts.push(String(seconds).padStart(2, "0"));

  const formatted = parts.join(":");
  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Parse time input (HH:MM:SS or MM:SS) to milliseconds
 */
export function parseTimeInput(input: string): number {
  const parts = input.split(":").map((p) => parseInt(p, 10));

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return (minutes * 60 + seconds) * 1000;
  } else if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return (hours * 3600 + minutes * 60 + seconds) * 1000;
  }

  return 0;
}

