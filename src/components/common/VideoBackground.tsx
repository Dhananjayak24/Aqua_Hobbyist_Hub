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
      {/* Video Element (z-0 in front of section background, behind z-10 hero text) */}
      <video
        ref={videoRef}
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={posterUrl}
        className="w-full h-full object-cover scale-105"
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
      <div className={`absolute inset-0 ${overlayOpacity} pointer-events-none`} />

      {/* Subtle Glowing Cyan Ambient Highlights */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyanGlow/15 rounded-full blur-3xl pointer-events-none animate-pulse-subtle" />
      <div className="absolute bottom-1/3 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-marineGlow/15 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
};
