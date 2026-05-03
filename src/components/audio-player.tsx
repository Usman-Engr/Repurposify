"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
    Play,
    Pause,
    Volume2,
    VolumeX,
    SkipBack,
    SkipForward,
} from "lucide-react";

interface AudioPlayerProps {
    src: string;
    onTimeUpdate?: (currentTime: number) => void;
    className?: string;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function formatTime(seconds: number): string {
    if (isNaN(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AudioPlayer({ src, onTimeUpdate, className }: AudioPlayerProps) {
    const audioRef = React.useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = React.useState(false);
    const [currentTime, setCurrentTime] = React.useState(0);
    const [duration, setDuration] = React.useState(0);
    const [volume, setVolume] = React.useState(1);
    const [isMuted, setIsMuted] = React.useState(false);
    const [speed, setSpeed] = React.useState(1);
    const [isLoaded, setIsLoaded] = React.useState(false);

    React.useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleTimeUpdate = () => {
            setCurrentTime(audio.currentTime);
            onTimeUpdate?.(audio.currentTime);
        };

        const handleLoadedMetadata = () => {
            setDuration(audio.duration);
            setIsLoaded(true);
        };

        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener("timeupdate", handleTimeUpdate);
        audio.addEventListener("loadedmetadata", handleLoadedMetadata);
        audio.addEventListener("ended", handleEnded);

        return () => {
            audio.removeEventListener("timeupdate", handleTimeUpdate);
            audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
            audio.removeEventListener("ended", handleEnded);
        };
    }, [onTimeUpdate]);

    function togglePlay() {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play().catch(() => { });
        }
        setIsPlaying(!isPlaying);
    }

    function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
        const audio = audioRef.current;
        if (!audio) return;
        const time = Number(e.target.value);
        audio.currentTime = time;
        setCurrentTime(time);
    }

    function handleVolumeChange(e: React.ChangeEvent<HTMLInputElement>) {
        const audio = audioRef.current;
        if (!audio) return;
        const vol = Number(e.target.value);
        audio.volume = vol;
        setVolume(vol);
        setIsMuted(vol === 0);
    }

    function toggleMute() {
        const audio = audioRef.current;
        if (!audio) return;
        const newMuted = !isMuted;
        audio.muted = newMuted;
        setIsMuted(newMuted);
    }

    function handleSpeedChange() {
        const audio = audioRef.current;
        if (!audio) return;
        const currentIdx = SPEED_OPTIONS.indexOf(speed);
        const nextSpeed = SPEED_OPTIONS[(currentIdx + 1) % SPEED_OPTIONS.length];
        audio.playbackRate = nextSpeed;
        setSpeed(nextSpeed);
    }

    function skip(seconds: number) {
        const audio = audioRef.current;
        if (!audio) return;
        audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
    }

    const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div
            className={cn(
                "rounded-xl border border-border bg-card p-3 sm:p-4",
                className
            )}
        >
            <audio ref={audioRef} src={src} preload="metadata" />

            {/* Progress bar */}
            <div className="mb-3">
                <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleSeek}
                    disabled={!isLoaded}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-muted accent-primary"
                    style={{
                        background: `linear-gradient(to right, var(--color-primary) ${progressPct}%, var(--color-muted) ${progressPct}%)`,
                    }}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
                {/* Skip back */}
                <button
                    onClick={() => skip(-10)}
                    disabled={!isLoaded}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-40"
                    aria-label="Skip back 10 seconds"
                >
                    <SkipBack className="w-4 h-4" />
                </button>

                {/* Play/Pause */}
                <button
                    onClick={togglePlay}
                    disabled={!isLoaded}
                    className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-40 shrink-0"
                    aria-label={isPlaying ? "Pause" : "Play"}
                >
                    {isPlaying ? (
                        <Pause className="w-4 h-4" />
                    ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                    )}
                </button>

                {/* Skip forward */}
                <button
                    onClick={() => skip(10)}
                    disabled={!isLoaded}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-40"
                    aria-label="Skip forward 10 seconds"
                >
                    <SkipForward className="w-4 h-4" />
                </button>

                {/* Speed */}
                <button
                    onClick={handleSpeedChange}
                    disabled={!isLoaded}
                    className="px-2 py-1 rounded-md text-xs font-medium bg-muted hover:bg-muted/80 transition-colors text-muted-foreground hover:text-foreground disabled:opacity-40 ml-1"
                    aria-label="Playback speed"
                >
                    {speed}×
                </button>

                {/* Volume — hidden on very small screens */}
                <div className="hidden sm:flex items-center gap-2 ml-auto">
                    <button
                        onClick={toggleMute}
                        className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                        {isMuted || volume === 0 ? (
                            <VolumeX className="w-4 h-4" />
                        ) : (
                            <Volume2 className="w-4 h-4" />
                        )}
                    </button>
                    <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="w-20 h-1 rounded-full appearance-none cursor-pointer accent-primary"
                        aria-label="Volume"
                    />
                </div>
            </div>
        </div>
    );
}
