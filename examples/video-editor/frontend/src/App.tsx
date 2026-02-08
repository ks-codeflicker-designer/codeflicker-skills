import { useState } from 'react';
import type { VideoEffect } from './types';
import { VideoPlayer } from './components/VideoPlayer';
import { Timeline } from './components/Timeline';
import { EffectsPanel } from './components/EffectsPanel';

function App() {
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [effects, setEffects] = useState<VideoEffect[]>([]);
  const [projectName, setProjectName] = useState('Untitled Project');

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setProjectName(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (time: number) => {
    setCurrentTime(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(Number(e.target.value));
  };

  const handleExport = () => {
    if (!videoUrl) {
      alert('Please load a video first');
      return;
    }
    
    // In a real implementation, this would use canvas.captureStream() and MediaRecorder
    alert('Export feature: This would export the video with applied effects using MediaRecorder API');
  };

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-medium">Video Editor</h1>
            <span className="text-muted-foreground">|</span>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="bg-transparent border-b border-transparent hover:border-border focus:border-foreground 
                outline-none px-2 py-1 transition-colors"
            />
          </div>
          
          <div className="flex items-center gap-3">
            <label className="px-4 py-2 border border-border hover:bg-secondary cursor-pointer transition-colors">
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="hidden"
              />
              Load Video
            </label>
            
            <button
              onClick={handleExport}
              disabled={!videoUrl}
              className="px-4 py-2 bg-foreground text-background hover:opacity-80 
                disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              Export
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Player Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 bg-black overflow-hidden">
            <VideoPlayer
              videoUrl={videoUrl}
              currentTime={currentTime}
              isPlaying={isPlaying}
              volume={volume}
              effects={effects}
              onTimeUpdate={setCurrentTime}
              onDurationChange={setDuration}
            />
          </div>
          
          {/* Controls */}
          <div className="border-t border-border px-6 py-4 bg-background flex-shrink-0">
            <div className="flex items-center gap-6 max-w-3xl mx-auto">
              <button
                onClick={togglePlayPause}
                disabled={!videoUrl}
                className="w-12 h-12 flex items-center justify-center border border-border 
                  hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isPlaying ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                )}
              </button>
              
              <div className="flex items-center gap-3 flex-1">
                <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
                </svg>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-24 h-px bg-border appearance-none cursor-pointer
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-3
                    [&::-webkit-slider-thumb]:h-3
                    [&::-webkit-slider-thumb]:bg-foreground
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:appearance-none
                    [&::-moz-range-thumb]:w-3
                    [&::-moz-range-thumb]:h-3
                    [&::-moz-range-thumb]:bg-foreground
                    [&::-moz-range-thumb]:border-0
                    [&::-moz-range-thumb]:cursor-pointer"
                />
                <span className="text-sm text-muted-foreground min-w-[3rem]">
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </div>
          </div>
          
          {/* Timeline */}
          <Timeline
            duration={duration}
            currentTime={currentTime}
            onSeek={handleSeek}
          />
        </div>

        {/* Effects Panel */}
        <EffectsPanel
          effects={effects}
          onEffectChange={setEffects}
        />
      </div>
    </div>
  );
}

export default App;
