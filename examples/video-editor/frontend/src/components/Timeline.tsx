interface TimelineProps {
  duration: number;
  currentTime: number;
  onSeek: (time: number) => void;
}

export function Timeline({ duration, currentTime, onSeek }: TimelineProps) {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const time = percentage * duration;
    onSeek(Math.max(0, Math.min(time, duration)));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="px-6 py-4 border-t border-border">
      <div className="flex items-center gap-4 mb-3">
        <span className="text-sm text-muted-foreground min-w-[4rem]">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
      
      <div
        className="relative h-16 bg-secondary cursor-pointer group"
        onClick={handleClick}
      >
        {/* Progress bar */}
        <div
          className="absolute top-0 left-0 h-full bg-foreground opacity-10 transition-all"
          style={{ width: `${progress}%` }}
        />
        
        {/* Playhead */}
        <div
          className="absolute top-0 h-full w-px bg-foreground transition-all"
          style={{ left: `${progress}%` }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-foreground" />
        </div>
        
        {/* Time markers */}
        <div className="absolute bottom-1 left-0 right-0 flex justify-between px-2">
          {Array.from({ length: 11 }).map((_, i) => (
            <div
              key={i}
              className="text-xs text-muted-foreground"
            >
              {formatTime((duration * i) / 10)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
