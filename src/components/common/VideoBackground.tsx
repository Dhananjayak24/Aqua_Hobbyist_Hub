import React, { useRef, useEffect, useState } from 'react';

interface VideoBackgroundProps {
  videoUrl?: string;
  posterUrl?: string;
  overlayOpacity?: string;
}

export const VideoBackground: React.FC<VideoBackgroundProps> = ({
  videoUrl = '/assets/banner_video.mp4',
  posterUrl = '/assets/other ornamental fishes.jpg',
  overlayOpacity = 'bg-ocean-950/75',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // Mobile browsers require muted property explicitly set on DOM element
      video.defaultMuted = true;
      video.muted = true;

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay was prevented by mobile browser power saving or policy;
          // Keep video element visible so poster / first frame shows without crashing to blank state
        });
      }
    }
  }, [videoUrl]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 select-none w-full h-full">
      {!hasError ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={posterUrl}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover scale-105"
        >
          <source src={videoUrl} type="video/mp4" />
          <source src="/assets/banner_video.mp4" type="video/mp4" />
          <source src="/videos/hero-fish-loop.mp4" type="video/mp4" />
        </video>
      ) : (
        <div
          className="w-full h-full bg-cover bg-center transition-opacity duration-1000"
          style={{
            backgroundImage: `url('${posterUrl}')`,
          }}
        />
      )}

      {/* Bioluminescent Dark Gradient Overlay */}
      <div className={`absolute inset-0 ${overlayOpacity} backdrop-blur-[1px]`} />
      
      {/* Decorative Cyan Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyanGlow/10 rounded-full blur-3xl pointer-events-none animate-pulse-subtle" />
      <div className="absolute bottom-1/3 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-marineGlow/10 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
};
