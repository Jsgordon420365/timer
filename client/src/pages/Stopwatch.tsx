import { useEffect, useState } from "react";
import { useTimer, formatTime } from "@/hooks/useTimer";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Copy, Share2 } from "lucide-react";

interface StopwatchProps {
  timerId?: string;
}

export default function Stopwatch({ timerId }: StopwatchProps) {
  const timer = useTimer(0, "stopwatch");
  const [shareUrl, setShareUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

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
      const startTime = new Date(existingTimer.startedAt).getTime();
      const elapsedMs = now - startTime + existingTimer.elapsedMs;

      // Set the timer to the elapsed time and start it
      timer.reset();
      timer.start();
    } else if (!timerId) {
      // Create new stopwatch
      createTimerMutation.mutate(
        { type: "stopwatch", startValue: 0 },
        {
          onSuccess: (newTimer) => {
            setShareUrl(
              `${window.location.origin}${window.location.pathname}?stopwatch=${newTimer.id}`
            );
          },
        }
      );
    }
  }, [timerId, getTimerQuery.data]);

  // Sync timer state to server periodically
  useEffect(() => {
    if (!timerId || !timer.isRunning) return;

    const interval = setInterval(() => {
      updateTimerMutation.mutate({
        id: timerId,
        elapsedMs: timer.totalMs,
        isPaused: timer.isPaused,
      });
    }, 5000); // Sync every 5 seconds

    return () => clearInterval(interval);
  }, [timerId, timer.totalMs, timer.isPaused]);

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
          text: "Check out my stopwatch",
          url: shareUrl,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        {/* Title */}
        <h1 className="text-4xl font-bold text-center mb-8 text-foreground">
          Stopwatch
        </h1>

        {/* Timer Display */}
        <div className="bg-card rounded-2xl shadow-lg p-8 mb-8 border border-border">
          <div className="timer-display text-accent">
            {formatTime(timer.totalMs)}
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4 mb-8">
          {!timer.isRunning && !timer.isPaused ? (
            <Button
              onClick={timer.start}
              className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-accent text-accent-foreground hover:bg-accent/90 active:scale-95"
              size="lg"
            >
              Start
            </Button>
          ) : timer.isRunning ? (
            <Button
              onClick={timer.pause}
              className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-muted text-foreground hover:bg-muted/80 active:scale-95"
              size="lg"
            >
              Pause
            </Button>
          ) : (
            <Button
              onClick={timer.resume}
              className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-accent text-accent-foreground hover:bg-accent/90 active:scale-95"
              size="lg"
            >
              Resume
            </Button>
          )}

          <Button
            onClick={timer.reset}
            className="flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-95"
            size="lg"
          >
            Reset
          </Button>
        </div>

        {/* Share Section */}
        {shareUrl && (
          <div className="bg-card rounded-lg border border-border p-4 mb-6">
            <p className="text-sm text-muted-foreground mb-3">Share this timer:</p>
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

        {/* Info */}
        <p className="text-center text-sm text-muted-foreground">
          Share the URL to sync this stopwatch across devices
        </p>
      </div>
    </div>
  );
}



