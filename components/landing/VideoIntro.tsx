'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

type VideoIntroMode = 'first-visit' | 'manual' | 'hidden';

export default function VideoIntro() {
  const [mode, setMode] = useState<VideoIntroMode>('hidden');
  const [phase, setPhase] = useState<
    'black' | 'appear' | 'expand' | 'playing' | 'fadeout' | 'done'
  >('black');
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);

  // Check localStorage on mount
  useEffect(() => {
    const hasPlayed = localStorage.getItem('introPlayed');
    if (!hasPlayed) {
      setMode('first-visit');
      // Lock body scroll
      document.body.style.overflow = 'hidden';
    }
  }, []);

  // Animation sequence for first-visit and manual modes
  useEffect(() => {
    if (mode === 'hidden' || phase === 'done') return;

    if (mode === 'first-visit' && phase === 'black') {
      // Start the cinematic sequence
      const t1 = setTimeout(() => setPhase('appear'), 300);
      return () => clearTimeout(t1);
    }

    if (mode === 'manual' && phase === 'black') {
      const t1 = setTimeout(() => setPhase('appear'), 100);
      return () => clearTimeout(t1);
    }

    if (phase === 'appear') {
      const t2 = setTimeout(() => setPhase('expand'), 100);
      return () => clearTimeout(t2);
    }

    if (phase === 'expand') {
      const t3 = setTimeout(() => {
        setPhase('playing');
        // Start video playback
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch(() => {});
        }
      }, 1600); // expansion animation duration
      return () => clearTimeout(t3);
    }
  }, [mode, phase]);

  // Track video progress
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateProgress = () => {
      if (video.duration) {
        setProgress((video.currentTime / video.duration) * 100);
      }
      animFrameRef.current = requestAnimationFrame(updateProgress);
    };

    const handlePlay = () => {
      animFrameRef.current = requestAnimationFrame(updateProgress);
    };

    const handleEnded = () => {
      cancelAnimationFrame(animFrameRef.current);
      setProgress(100);
      handleVideoEnd();
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('ended', handleEnded);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [mode]);

  const handleVideoEnd = useCallback(() => {
    setPhase('fadeout');
    setTimeout(() => {
      setPhase('done');
      setMode('hidden');
      document.body.style.overflow = '';
      localStorage.setItem('introPlayed', 'true');
    }, 900);
  }, []);

  // Manual open (from "Watch How It Works" button)
  const handleManualOpen = useCallback(() => {
    setMode('manual');
    setPhase('black');
    setProgress(0);
    setIsMuted(false);
    document.body.style.overflow = 'hidden';
  }, []);

  // Listen for custom event from Hero "Watch how it works" button
  useEffect(() => {
    const handleCustomOpen = () => handleManualOpen();
    window.addEventListener('openVideoIntro', handleCustomOpen);
    return () => window.removeEventListener('openVideoIntro', handleCustomOpen);
  }, [handleManualOpen]);

  // Close (only available in manual mode)
  const handleClose = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    cancelAnimationFrame(animFrameRef.current);
    setPhase('fadeout');
    setTimeout(() => {
      setPhase('done');
      setMode('hidden');
      document.body.style.overflow = '';
    }, 900);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      if (videoRef.current) videoRef.current.muted = !prev;
      return !prev;
    });
  }, []);

  // Get dynamic styles based on phase
  const getContainerStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'relative',
      overflow: 'hidden',
      willChange: 'transform, border-radius, width, height',
      margin: '0 auto',
    };

    switch (phase) {
      case 'black':
        return {
          ...base,
          width: '0px',
          height: '0px',
          borderRadius: '24px',
          opacity: 0,
          transform: 'scale(0.3)',
        };
      case 'appear':
        return {
          ...base,
          width: '55vw',
          height: '55vh',
          borderRadius: '24px',
          opacity: 1,
          transform: 'scale(0.85)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        };
      case 'expand':
        return {
          ...base,
          width: 'calc(100vw - 48px)',
          height: 'calc(100vh - 48px)',
          borderRadius: '24px',
          opacity: 1,
          transform: 'scale(1)',
          transition: 'all 1.5s cubic-bezier(0.16, 1, 0.3, 1)',
        };
      case 'playing':
      case 'fadeout':
        return {
          ...base,
          width: 'calc(100vw - 48px)',
          height: 'calc(100vh - 48px)',
          borderRadius: '24px',
          opacity: 1,
          transform: 'scale(1)',
        };
      default:
        return base;
    }
  };

  const getOverlayStyle = (): React.CSSProperties => ({
    position: 'fixed',
    inset: 0,
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0, 0, 0, 0.65)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    opacity: phase === 'fadeout' ? 0 : 1,
    transition: phase === 'fadeout' ? 'opacity 0.9s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
    pointerEvents: phase === 'done' ? 'none' : 'auto',
  });

  const isVisible = mode !== 'hidden' && phase !== 'done';

  return (
    <>
      {/* ═══ CSS Animations ═══ */}
      <style>{`
        @keyframes vi-pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes vi-shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        @keyframes vi-fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes vi-glow {
          0%, 100% { box-shadow: 0 0 30px rgba(200, 169, 81, 0.15); }
          50% { box-shadow: 0 0 60px rgba(200, 169, 81, 0.3); }
        }
        @keyframes vi-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .vi-mute-btn {
          position: absolute;
          bottom: 28px;
          right: 28px;
          z-index: 10;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 50px;
          padding: 10px 20px;
          color: #08090a;
          font-size: 13px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          letter-spacing: 0.02em;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
        }
        .vi-mute-btn:hover {
          background: rgba(0, 0, 0, 0.85);
          transform: scale(1.05);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .vi-close-btn {
          position: absolute;
          top: 24px;
          right: 24px;
          z-index: 10;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #08090a;
          font-size: 18px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
        }
        .vi-close-btn:hover {
          background: rgba(0, 0, 0, 0.85);
          transform: rotate(90deg) scale(1.1);
        }

        .vi-progress-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: rgba(255, 255, 255, 0.08);
          z-index: 10;
          overflow: hidden;
        }
        .vi-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #5b52e8, #7b74f0, #36E0C8);
          transition: width 0.3s linear;
          position: relative;
        }
        .vi-progress-fill::after {
          content: '';
          position: absolute;
          right: 0;
          top: -2px;
          width: 8px;
          height: 7px;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 0 12px rgba(200, 169, 81, 0.6);
        }

        .vi-watch-btn {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 990;
          background: linear-gradient(135deg, #c8a951 0%, #e8c96e 100%);
          color: #08090a;
          border: none;
          border-radius: 99px;
          padding: 12px 22px;
          font-size: 14px;
          font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          box-shadow: 0 4px 20px rgba(200, 169, 81, 0.4), 0 0 0 0 rgba(200, 169, 81, 0);
          transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          animation: vi-fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          letter-spacing: 0.01em;
        }
        .vi-watch-btn:hover {
          transform: translateY(-3px) scale(1.03);
          box-shadow: 0 8px 32px rgba(200, 169, 81, 0.5), 0 0 0 4px rgba(200, 169, 81, 0.1);
        }
        .vi-watch-btn:active {
          transform: translateY(-1px) scale(0.98);
        }

        .vi-play-icon {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(8, 9, 10, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
        }

        /* Loading shimmer for video container */
        .vi-loading-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            110deg,
            transparent 25%,
            rgba(200, 169, 81, 0.05) 37%,
            transparent 50%
          );
          animation: vi-shimmer 2s ease-in-out infinite;
        }

        @media (max-width: 768px) {
          .vi-watch-btn {
            bottom: 16px;
            right: 16px;
            padding: 10px 18px;
            font-size: 13px;
          }
          .vi-mute-btn {
            bottom: 20px;
            right: 20px;
            padding: 8px 16px;
            font-size: 12px;
          }
          .vi-close-btn {
            top: 16px;
            right: 16px;
            width: 38px;
            height: 38px;
            font-size: 15px;
          }
        }
      `}</style>

      {/* ═══ Fullscreen Video Overlay ═══ */}
      {isVisible && (
        <div
          ref={overlayRef}
          style={getOverlayStyle()}
        >
          {/* Video Container — animates from center to fullscreen */}
          <div style={getContainerStyle()}>
            {/* The Video */}
            <video
              ref={videoRef}
              muted={isMuted}
              playsInline
              preload="auto"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
                background: '#000',
              }}
            >
              <source src="/assets/resAi.mp4" type="video/mp4" />
            </video>

            {/* Loading shimmer */}
            {(phase === 'appear' || phase === 'expand') && (
              <div className="vi-loading-shimmer" />
            )}

            {/* Close button — ONLY in manual mode */}
            {mode === 'manual' && (phase === 'playing' || phase === 'expand') && (
              <button
                className="vi-close-btn"
                onClick={handleClose}
                aria-label="Close video"
              >
                ✕
              </button>
            )}

            {/* Mute / Unmute button */}
            {(phase === 'playing') && (
              <button
                className="vi-mute-btn"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                style={{
                  animation: 'vi-fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                }}
              >
                <span style={{ fontSize: 16 }}>{isMuted ? '🔇' : '🔊'}</span>
                <span>{isMuted ? 'Unmute' : 'Mute'}</span>
              </button>
            )}

            {/* Progress bar */}
            {(phase === 'playing') && (
              <div className="vi-progress-bar">
                <div
                  className="vi-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>

          {/* Brand watermark during expansion */}
          {(phase === 'appear' || phase === 'expand') && (
            <div
              style={{
                position: 'absolute',
                bottom: 48,
                left: '50%',
                transform: 'translateX(-50%)',
                color: 'rgba(255, 255, 255, 0.4)',
                fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 600,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                animation: 'vi-pulse 2s ease-in-out infinite',
                whiteSpace: 'nowrap',
              }}
            >
              ReshireAI
            </div>
          )}
        </div>
      )}

      {/* ═══ "Watch How It Works" Floating Button ═══ */}
      {mode === 'hidden' && (
        <button
          className="vi-watch-btn"
          onClick={handleManualOpen}
          aria-label="Watch how it works"
        >
          <span className="vi-play-icon">▶</span>
          Watch how it works
        </button>
      )}
    </>
  );
}

