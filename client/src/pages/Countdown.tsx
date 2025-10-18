import { useEffect, useRef, useState } from "react";
import { useTimer, formatTime, parseTimeInput } from "@/hooks/useTimer";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Copy, Share2, Volume2, VolumeX } from "lucide-react";

interface CountdownProps {
  timerId?: string;
}

export default function Countdown({ timerId }: CountdownProps) {
  const [initialMinutes, setInitialMinutes] = useState<string>("1");
  const [isMuted, setIsMuted] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const timer = useTimer(0, "countdown");
  const createTimerMutation = trpc.timer.create.useMutation();
  const getTimerQuery = trpc.timer.get.useQuery(
    { id: timerId || "" },
    { enabled: !!timerId }
  );
  const updateTimerMutation = trpc.timer.update.useMutation();

  // Initialize timer from URL or create new
  useEffect(() => {
    if (timerId && getTimerQuery.data) {
      // Load existing timer
      const existingTimer = getTimerQuery.data;
      const now = new Date().getTime();
      const startTime = existingTimer.startedAt.getTime();
      const elapsedMs = now - startTime + existingTimer.elapsedMs;
      const remainingMs = existingTimer.startValue - elapsedMs;

      setIsMuted(existingTimer.isMuted);

      // Set the timer to remaining time
      timer.reset();
      // Use a workaround to set initial value
      const initialValue = Math.max(remainingMs, -Math.abs(remainingMs));
      setInitialMinutes(String(Math.floor(initialValue / 60000)));

      if (existingTimer.isPaused) {
        timer.pause();
      } else {
        timer.start();
      }
    }
  }, [timerId, getTimerQuery.data]);

  // Handle timer completion
  useEffect(() => {
    if (timer.totalMs <= 0 && timer.isRunning && !hasFinished) {
      setHasFinished(true);

      if (!isMuted) {
        // Play alarm sound
        playAlarm();
      }

      // Vibrate if available
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200]);
      }
    }
  }, [timer.totalMs, timer.isRunning, hasFinished, isMuted]);

  const playAlarm = () => {
    // Create a simple beep sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);

      // Repeat alarm 3 times
      for (let i = 1; i < 3; i++) {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.connect(gain);
        gain.connect(audioContext.destination);

        osc.frequency.value = 800;
        osc.type = "sine";

        const startTime = audioContext.currentTime + 0.5 * i + 0.2 * (i - 1);
        gain.gain.setValueAtTime(0.3, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

        osc.start(startTime);
        osc.stop(startTime + 0.5);
      }
    } catch (err) {
      console.error("Failed to play alarm:", err);
    }
  };

  const handleSetTimer = () => {
    const ms = parseTimeInput(initialMinutes);
    if (ms > 0) {
      createTimerMutation.mutate(
        { type: "countdown", startValue: ms, isMuted },
        {
          onSuccess: (newTimer) => {
            setShareUrl(
              `${window.location.origin}${window.location.pathname}?countdown=${newTimer.id}`
            );
            // Start the timer after creation
            timer.start();
          },
        }
      );
    }
  };

  const handleStart = () => {
    timer.start();
    if (timerId) {
      updateTimerMutation.mutate({
        id: timerId,
        isPaused: false,
      });
    }
  };

  const handlePause = () => {
    timer.pause();
    if (timerId) {
      updateTimerMutation.mutate({
        id: timerId,
        isPaused: true,
      });
    }
  };

  const handleResume = () => {
    timer.resume();
    if (timerId) {
      updateTimerMutation.mutate({
        id: timerId,
        isPaused: false,
      });
    }
  };

  const handleReset = () => {
    timer.reset();
    setHasFinished(false);
    if (timerId) {
      updateTimerMutation.mutate({
        id: timerId,
        elapsedMs: 0,
        isPaused: true,
      });
    }
  };

  const handleCopyUrl = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (shareUrl && navigator.share) {
      try {
        await navigator.share({
          title: "Timer PWA",
          text: "Check out my countdown timer",
          url: shareUrl,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    }
  };

  // Sync timer state to server periodically
  useEffect(() => {
    if (!timerId || !timer.isRunning) return;

    const interval = setInterval(() => {
      updateTimerMutation.mutate({
        id: timerId,
        elapsedMs: Math.abs(timer.totalMs),
        isPaused: timer.isPaused,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [timerId, timer.totalMs, timer.isPaused]);

  const isSetup = !timerId || getTimerQuery.isLoading;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-orange-50 to-red-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        {/* Title */}
        <h1 className="text-4xl font-bold text-center mb-8 text-foreground">
          Countdown Timer
        </h1>

        {/* Setup Mode */}
        {isSetup && !timerId && (
          <div className="bg-card rounded-2xl shadow-lg p-8 mb-8 border border-border">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  Time (MM:SS or HH:MM:SS)
                </label>
                <input
                  type="text"
                  value={initialMinutes}
                  onChange={(e) => setInitialMinutes(e.target.value)}
                  placeholder="5:00"
                  className="timer-input"
                />
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="flex-shrink-0"
                >
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 text-accent" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-accent" />
                  )}
                </button>
                <div>
                  <p className="font-medium text-sm text-foreground">
                    {isMuted ? "Mute Mode" : "Alarm Mode"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isMuted
                      ? "Shows negative time when finished"
                      : "Plays alarm when finished"}
                  </p>
                </div>
              </div>

              <Button
                onClick={handleSetTimer}
                className="w-full px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-accent text-accent-foreground hover:bg-accent/90 active:scale-95"
                size="lg"
              >
                Start Timer
              </Button>
            </div>
          </div>
        )}

        {/* Timer Display */}
        {timerId && (
          <>
            <div className="bg-card rounded-2xl shadow-lg p-8 mb-8 border border-border">
              <div
                className={`timer-display ${
                  timer.totalMs < 0
                    ? "text-destructive"
                    : timer.totalMs === 0
                      ? "text-muted-foreground"
                      : "text-accent"
                }`}
              >
                {formatTime(timer.totalMs)}
              </div>
              {isMuted && (
                <p className="text-center text-xs text-muted-foreground mt-2">
                  Mute Mode
                </p>
              )}
            </div>

            {/* Controls */}
            <div className="flex gap-4 mb-8">
              {!timer.isRunning && !timer.isPaused ? (
                <Button
                  onClick={handleStart}
                  className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-accent text-accent-foreground hover:bg-accent/90 active:scale-95"
                  size="lg"
                >
                  Start
                </Button>
              ) : timer.isRunning ? (
                <Button
                  onClick={handlePause}
                  className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-muted text-foreground hover:bg-muted/80 active:scale-95"
                  size="lg"
                >
                  Pause
                </Button>
              ) : (
                <Button
                  onClick={handleResume}
                  className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-accent text-accent-foreground hover:bg-accent/90 active:scale-95"
                  size="lg"
                >
                  Resume
                </Button>
              )}

              <Button
                onClick={handleReset}
                className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-95"
                size="lg"
              >
                Reset
              </Button>
            </div>

            {/* Share Section */}
            {shareUrl && (
              <div className="bg-card rounded-lg border border-border p-4 mb-6">
                <p className="text-sm text-muted-foreground mb-3">
                  Share this timer:
                </p>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCopyUrl}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copied ? "Copied!" : "Copy Link"}
                  </Button>
                  {typeof navigator !== 'undefined' && 'share' in navigator && (
                    <Button
                      onClick={handleShare}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Info */}
        <p className="text-center text-sm text-muted-foreground">
          {timerId
            ? "Share the URL to sync this timer across devices"
            : "Enter a time to get started"}
        </p>
      </div>

      <audio ref={audioRef} />
    </div>
  );
}

