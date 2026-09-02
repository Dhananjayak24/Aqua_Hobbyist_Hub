import React, { useRef, useEffect } from 'react';

interface VideoBackgroundProps {
  videoUrl?: string;
  posterUrl?: string;
  overlayOpacity?: string;
}

export const VideoBackground: React.FC<VideoBackgroundProps> = ({
  videoUrl = '/assets/banner_video.mp4',
  posterUrl = '/assets/other ornamental fishes.jpg',
  overlayOpacity = 'bg-gradient-to-b from-ocean-950/50 via-ocean-950/40 to-ocean-950/85',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      video.setAttribute('playsinline', 'true');
      video.setAttribute('webkit-playsinline', 'true');

      const handleCanPlay = () => {
        video.play().catch((err) => {
          console.warn('Video autoplay pending user gesture or battery saver mode:', err);
        });
      };

      video.addEventListener('canplay', handleCanPlay);
      video.addEventListener('loadeddata', handleCanPlay);

      // Attempt immediate play
      video.play().catch(() => {});

      return () => {
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('loadeddata', handleCanPlay);
      };
    }
  }, [videoUrl]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none w-full h-full">
      {/* Video Element (Strictly 100% width, no scale overflow) */}
      <video
        ref={videoRef}
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={posterUrl}
        className="w-full h-full object-cover max-w-full"
        style={{
          opacity: 0.9,
          filter: 'brightness(0.9) contrast(1.1)',
        }}
      >
        <source src={videoUrl} type="video/mp4" />
        <source src="/assets/banner_video.mp4" type="video/mp4" />
        <source src="/videos/hero-fish-loop.mp4" type="video/mp4" />
      </video>

      {/* Bioluminescent Gradient Overlay (Ensures text readability without hiding the video) */}
      <div className={`absolute inset-0 ${overlayOpacity} pointer-events-none max-w-full`} />

      {/* Ambient Highlights Contained Within Viewport (No translate-x-1/2 or overflow) */}
      <div className="absolute inset-0 bg-gradient-to-tr from-cyanGlow/10 via-transparent to-marineGlow/10 pointer-events-none" />
    </div>
  );
};
