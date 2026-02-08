import { useRef, useEffect, useState } from 'react';
import type { VideoEffect } from '../types';

interface VideoPlayerProps {
  videoUrl?: string;
  currentTime: number;
  isPlaying: boolean;
  volume: number;
  effects: VideoEffect[];
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
}

export function VideoPlayer({
  videoUrl,
  currentTime,
  isPlaying,
  volume,
  effects,
  onTimeUpdate,
  onDurationChange
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string>('');

  // Render a single frame to canvas
  const renderFrameToCanvas = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video.videoWidth === 0 || video.videoHeight === 0) return;
    
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Apply effects
    const filterEffects: string[] = [];
    effects.forEach(effect => {
      switch (effect.name) {
        case 'brightness':
          filterEffects.push(`brightness(${effect.value}%)`);
          break;
        case 'contrast':
          filterEffects.push(`contrast(${effect.value}%)`);
          break;
        case 'saturate':
          filterEffects.push(`saturate(${effect.value}%)`);
          break;
        case 'grayscale':
          filterEffects.push(`grayscale(${effect.value}%)`);
          break;
        case 'sepia':
          filterEffects.push(`sepia(${effect.value}%)`);
          break;
        case 'blur':
          filterEffects.push(`blur(${effect.value}px)`);
          break;
      }
    });

    ctx.filter = filterEffects.length > 0 ? filterEffects.join(' ') : 'none';
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  };

  // Handle play/pause
  useEffect(() => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.play().catch(err => {
        console.error('Playback error:', err);
        setError('Failed to play video');
      });
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying]);

  // Handle volume
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
    }
  }, [volume]);

  // Handle time update
  useEffect(() => {
    if (videoRef.current && Math.abs(videoRef.current.currentTime - currentTime) > 0.5) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  // 绑定 play/seeked 并启动 canvas 绘制循环；依赖 videoUrl 以便换视频后给新 video 重新绑定
  useEffect(() => {
    if (!videoUrl || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    let animationId: number;

    const renderFrame = () => {
      if (video.paused || video.ended) {
        renderFrameToCanvas();
        return;
      }
      renderFrameToCanvas();
      animationId = requestAnimationFrame(renderFrame);
    };

    const handlePlay = () => renderFrame();
    const handleSeeked = () => renderFrameToCanvas();
    const handleLoadedData = () => setTimeout(() => renderFrameToCanvas(), 50);

    video.addEventListener('play', handlePlay);
    video.addEventListener('seeked', handleSeeked);
    video.addEventListener('loadeddata', handleLoadedData);

    if (video.readyState >= 2) setTimeout(() => renderFrameToCanvas(), 50);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('seeked', handleSeeked);
      video.removeEventListener('loadeddata', handleLoadedData);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [effects, videoUrl]);

  // 视频地址变化时绘制首帧，用多事件兜底避免黑屏
  useEffect(() => {
    if (!videoUrl) return;

    const scheduleFirstFrame = () => {
      requestAnimationFrame(() => {
        setTimeout(() => renderFrameToCanvas(), 50);
      });
    };

    const video = videoRef.current;
    if (!video) return;

    video.addEventListener('loadeddata', scheduleFirstFrame);
    video.addEventListener('loadedmetadata', scheduleFirstFrame);
    video.addEventListener('canplay', scheduleFirstFrame);
    video.addEventListener('canplaythrough', scheduleFirstFrame);

    if (video.readyState >= 2) {
      scheduleFirstFrame();
    }

    return () => {
      video.removeEventListener('loadeddata', scheduleFirstFrame);
      video.removeEventListener('loadedmetadata', scheduleFirstFrame);
      video.removeEventListener('canplay', scheduleFirstFrame);
      video.removeEventListener('canplaythrough', scheduleFirstFrame);
    };
  }, [videoUrl]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      onTimeUpdate(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      onDurationChange(videoRef.current.duration);
    }
  };

  if (!videoUrl) {
    return (
      <div className="flex items-center justify-center bg-secondary h-full">
        <p className="text-muted-foreground">No video loaded</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center">
      <video
        key={videoUrl}
        ref={videoRef}
        src={videoUrl}
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        className="hidden"
        {...(videoUrl.startsWith('blob:') ? {} : { crossOrigin: 'anonymous' })}
      />
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full object-contain"
        style={{ display: 'block' }}
      />
      {error && (
        <div className="absolute top-4 left-4 bg-red-500 text-white px-4 py-2 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
