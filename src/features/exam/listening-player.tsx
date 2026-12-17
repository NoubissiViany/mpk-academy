"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Headphones, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// Only the initial play grant contains a source. After a refresh the server
// still enforces the listening window, but the clip cannot be requested again.
export function ListeningPlayer({
  duration,
  source,
  consumed,
  secondsLeft,
  busy,
  requestPlay,
  onFinish,
}: {
  duration: number;
  source?: string;
  consumed: boolean;
  secondsLeft: number;
  busy: boolean;
  requestPlay: () => void;
  onFinish: () => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [length, setLength] = useState(duration);
  const finished = consumed && !source && secondsLeft === 0;
  const remaining = source ? length - elapsed : secondsLeft;

  // A mobile browser may require a second gesture after the async play grant.
  // Retry on the same element, without issuing another play request.
  function play() {
    audio.current?.play()?.catch(() => setPaused(true));
  }
  useEffect(() => {
    if (source) play();
  }, [source]);

  return (
    <div className="space-y-2">
      <div className="flex min-h-14 items-center gap-3 rounded-xl bg-primary/5 px-2 py-1.5 sm:px-3">
        {!consumed || (source && paused) ? (
          <Button
            onClick={consumed ? play : requestPlay}
            disabled={busy}
            className="gap-1.5 px-3"
          >
            <Play aria-hidden="true" className="size-4 fill-current" />
            {consumed ? "Lancer la lecture" : "Écouter une fois"}
          </Button>
        ) : (
          <span
            className="flex items-center gap-2 px-1 text-sm font-bold text-primary"
            role="status"
          >
            {finished ? (
              <Check className="size-5" />
            ) : (
              <Headphones className="size-5" />
            )}
            {failed
              ? "Lecture interrompue"
              : finished
                ? "Écoute terminée"
                : source
                  ? "En écoute"
                  : "Écoute utilisée"}
          </span>
        )}
        <Progress
          className="h-1.5 min-w-4 flex-1"
          label="Progression de l’écoute"
          value={
            consumed
              ? 100 * Math.max(0, 1 - Math.max(0, remaining) / length)
              : 0
          }
        />
        <span className="text-sm font-semibold tabular-nums">
          {formatTime(Math.ceil(consumed ? Math.max(0, remaining) : duration))}
        </span>
      </div>
      {source && (
        <audio
          ref={audio}
          src={source}
          aria-label="Document sonore"
          onPlaying={() => setPaused(false)}
          onPause={(event) => {
            if (!event.currentTarget.ended) setPaused(true);
          }}
          onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => {
            const seconds = event.currentTarget.duration;
            if (Number.isFinite(seconds) && seconds > 0) setLength(seconds);
          }}
          onEnded={onFinish}
          onError={() => {
            setFailed(true);
            onFinish();
          }}
        />
      )}
      {failed && (
        <p className="text-sm text-danger" role="alert">
          Le son ne peut pas être rejoué. Poursuivez après le temps prévu.
        </p>
      )}
    </div>
  );
}
