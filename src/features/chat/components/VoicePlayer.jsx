'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Mic, Activity } from 'lucide-react';

export default function VoicePlayer({ src, initialDuration = 0, isMe = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration || 0);
  const [hasError, setHasError] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration) && audio.duration > 0) {
        setDuration(Math.round(audio.duration));
      } else if (initialDuration) {
        setDuration(Math.round(initialDuration));
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if ((!duration || duration === 0) && audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(Math.round(audio.duration));
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleError = () => {
      setHasError(true);
      setIsPlaying(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [src, initialDuration, duration]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.error('Audio play error:', err);
        setHasError(true);
      });
    }
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio) return;
    const seekTime = parseFloat(e.target.value);
    audio.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const formatTime = (secs) => {
    if (!secs || isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Waveform bars simulation
  const waveformBars = [40, 70, 30, 85, 60, 95, 45, 80, 50, 100, 75, 40, 90, 65, 35, 80, 55, 70, 30, 60];

  return (
    <div className={`flex items-center gap-3.5 py-2 px-3.5 rounded-2xl min-w-[260px] max-w-[300px] select-none transition-all shadow-sm ${
      isMe ? 'bg-purple-700 text-white' : 'bg-slate-100 text-slate-800'
    }`}>
      <audio ref={audioRef} src={src} preload="auto" />

      {/* Play/Pause Button */}
      <button
        type="button"
        onClick={togglePlay}
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform active:scale-95 shadow-sm flex-shrink-0 ${
          isMe
            ? 'bg-white text-purple-700 hover:bg-purple-50'
            : 'bg-purple-600 text-white hover:bg-purple-700'
        }`}
        title={isPlaying ? 'Pause' : 'Play voice message'}
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      {/* Interactive Waveform & Time */}
      <div className="flex-1 flex flex-col justify-center gap-1.5 min-w-0">
        <div className="relative w-full h-7 flex items-center gap-[3px] cursor-pointer">
          {waveformBars.map((barHeight, idx) => {
            const barPercent = ((idx + 1) / waveformBars.length) * 100;
            const isFilled = progress >= barPercent;
            return (
              <span
                key={idx}
                className={`flex-1 rounded-full transition-all duration-75 ${
                  isFilled
                    ? isMe ? 'bg-white' : 'bg-purple-600'
                    : isMe ? 'bg-purple-400/50' : 'bg-slate-300'
                }`}
                style={{ height: `${barHeight}%` }}
              />
            );
          })}

          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
        </div>

        <div className="flex items-center justify-between text-[11px] font-medium opacity-85 leading-none">
          <span>{formatTime(currentTime)}</span>
          <span className="flex items-center gap-1">
            <Mic className="w-3 h-3 opacity-60" />
            {formatTime(duration || initialDuration)}
          </span>
        </div>
      </div>

      <Volume2 className="w-4 h-4 opacity-75 flex-shrink-0" />
    </div>
  );
}
