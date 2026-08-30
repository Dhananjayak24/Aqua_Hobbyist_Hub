import React, { useState } from 'react';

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
  const [videoError, setVideoError] = useState(false);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 select-none">
      {videoUrl && !videoError ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoError(true)}
          poster={posterUrl}
          className="w-full h-full object-cover scale-105"
        >
          <source src={videoUrl} type="video/mp4" />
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
