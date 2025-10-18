import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Clock, Zap } from "lucide-react";
import Stopwatch from "./Stopwatch";
import Countdown from "./Countdown";

type TimerMode = "home" | "stopwatch" | "countdown";

export default function Home() {
  const [mode, setMode] = useState<TimerMode>("home");
  const [timerId, setTimerId] = useState<string | undefined>();
  const [, setLocation] = useLocation();

  // Check URL params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stopwatchId = params.get("stopwatch");
    const countdownId = params.get("countdown");

    if (stopwatchId) {
      setMode("stopwatch");
      setTimerId(stopwatchId);
    } else if (countdownId) {
      setMode("countdown");
      setTimerId(countdownId);
    }
  }, []);

  const handleNewStopwatch = () => {
    setMode("stopwatch");
    setTimerId(undefined);
    window.history.replaceState({}, "", "/");
  };

  const handleNewCountdown = () => {
    setMode("countdown");
    setTimerId(undefined);
    window.history.replaceState({}, "", "/");
  };

  const handleBack = () => {
    setMode("home");
    setTimerId(undefined);
    window.history.replaceState({}, "", "/");
  };

  if (mode === "stopwatch") {
    return (
      <>
        <Stopwatch timerId={timerId} />
        {timerId && (
          <button
            onClick={handleBack}
            className="fixed top-4 left-4 px-4 py-2 rounded-lg bg-card border border-border hover:bg-muted transition-colors text-foreground"
          >
            ← Back
          </button>
        )}
      </>
    );
  }

  if (mode === "countdown") {
    return (
      <>
        <Countdown timerId={timerId} />
        {timerId && (
          <button
            onClick={handleBack}
            className="fixed top-4 left-4 px-4 py-2 rounded-lg bg-card border border-border hover:bg-muted transition-colors text-foreground"
          >
            ← Back
          </button>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md text-center">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-2 text-foreground">Timer PWA</h1>
          <p className="text-lg text-muted-foreground">
            Shareable timers that sync across devices
          </p>
        </div>

        {/* Timer Cards */}
        <div className="space-y-4">
          {/* Stopwatch Card */}
          <button
            onClick={handleNewStopwatch}
            className="w-full p-6 bg-card rounded-2xl border-2 border-transparent hover:border-accent hover:shadow-lg transition-all duration-200 text-left group"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Stopwatch</h2>
                <p className="text-sm text-muted-foreground">
                  Measure elapsed time
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground ml-16">
              Start timing from zero and track duration
            </p>
          </button>

          {/* Countdown Card */}
          <button
            onClick={handleNewCountdown}
            className="w-full p-6 bg-card rounded-2xl border-2 border-transparent hover:border-accent hover:shadow-lg transition-all duration-200 text-left group"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Countdown</h2>
                <p className="text-sm text-muted-foreground">
                  Count down to zero
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground ml-16">
              Set a time and get notified when it's done
            </p>
          </button>
        </div>

        {/* Features */}
        <div className="mt-12 pt-8 border-t border-border">
          <h3 className="font-semibold text-foreground mb-4">Features</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
              Unique shareable URLs for each timer
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
              Sync across multiple devices
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
              Alarm or mute mode for countdown
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
              Works offline as a PWA
            </li>
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-8 text-xs text-muted-foreground">
          <p>Bookmark or share any timer URL to access it later</p>
        </div>
      </div>
    </div>
  );
}

