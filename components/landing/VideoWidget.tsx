'use client';

import { useEffect, useRef, useState } from 'react';

export default function VideoWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const floatingBtnRef = useRef<HTMLButtonElement>(null);

  // Initialize and check localStorage
  useEffect(() => {
    const hasSeen = localStorage.getItem('demoVideoSeen');
    if (!hasSeen) {
      // Auto-open on first load
      setIsOpen(true);
      setIsMounted(true);
      localStorage.setItem('demoVideoSeen', 'true');
    }
  }, []);

  // Handle open/close state transitions for exit animation
  const handleOpen = () => {
    setIsAnimatingOut(false);
    setIsOpen(true);
    setIsMounted(true);
  };

  const handleClose = () => {
    setIsAnimatingOut(true);
    // Wait for the fadeOut animation to finish (250ms) before unmounting
    setTimeout(() => {
      setIsOpen(false);
      setIsMounted(false);
      setIsAnimatingOut(false);
      // Restore focus to the trigger button for accessibility
      floatingBtnRef.current?.focus();
    }, 250);
  };

  // Keyboard navigation & accessibility (Escape to close, Focus trapping)
  useEffect(() => {
    if (!isMounted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }

      if (e.key === 'Tab') {
        if (!containerRef.current) return;
        
        // Find focusable elements in the widget
        const focusableElements = containerRef.current.querySelectorAll<HTMLElement>(
          'button, [tabindex="0"], video'
        );
        
        if (focusableElements.length === 0) return;

        const firstEl = focusableElements[0];
        const lastEl = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          // Shift + Tab: trap backwards focus
          if (document.activeElement === firstEl) {
            lastEl.focus();
            e.preventDefault();
          }
        } else {
          // Tab: trap forwards focus
          if (document.activeElement === lastEl) {
            firstEl.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Focus the close button or container upon open
    const focusable = containerRef.current?.querySelectorAll<HTMLElement>('button');
    if (focusable && focusable.length > 0) {
      focusable[0].focus();
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMounted]);

  // Adjust video element muted property reactively
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <>
      {/* CSS Styles and Animations */}
      <style>{`
        @keyframes vwFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes vwFadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes vwScaleIn {
          from {
            transform: perspective(1200px) translate3d(0, 50px, -150px) rotateX(12deg) rotateY(-6deg) scale(0.92);
            opacity: 0;
            box-shadow: 0 0 0 rgba(0,0,0,0);
          }
          to {
            transform: perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1);
            opacity: 1;
            box-shadow: 0 32px 80px rgba(0,0,0,0.28), 0 0 50px rgba(91,82,232,0.15);
          }
        }
        @keyframes vwScaleOut {
          from {
            transform: perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1);
            opacity: 1;
          }
          to {
            transform: perspective(1200px) translate3d(0, 30px, -100px) rotateX(10deg) rotateY(-4deg) scale(0.95);
            opacity: 0;
          }
        }
        
        .vw-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(8px);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          animation: vwFadeIn 0.3s ease forwards;
        }

        .vw-overlay.animating-out {
          animation: vwFadeOut 0.25s ease forwards;
        }

        .vw-overlay.animating-out .vw-container {
          animation: vwScaleOut 0.25s ease forwards;
        }

        .vw-container {
          background: rgba(250, 247, 244, 0.92);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.5);
          border-radius: 24px;
          box-shadow: 0 24px 60px rgba(0,0,0,0.22);
          overflow: hidden;
          width: 100%;
          max-width: 640px; /* Medium size */
          animation: vwScaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          font-family: 'DM Sans', sans-serif;
          transition: transform 0.35s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.35s ease;
          transform-style: preserve-3d;
        }

        .vw-container:hover {
          transform: perspective(1200px) rotateX(2.5deg) rotateY(-2.5deg) translate3d(0, -6px, 12px);
          box-shadow: 0 36px 90px rgba(0,0,0,0.3), 0 0 60px rgba(91,82,232,0.25);
        }

        .vw-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 20px;
          border-bottom: 1px solid rgba(239, 236, 231, 0.5);
        }

        .vw-title {
          font-size: 11px;
          font-weight: 700;
          color: #57534e;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .vw-close-btn {
          background: rgba(239, 236, 231, 0.8);
          border: none;
          border-radius: 50%;
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 11px;
          color: #57534e;
          transition: all 0.2s;
        }
        
        .vw-close-btn:hover {
          background: #e0dbd3;
          transform: rotate(90deg);
        }

        .vw-video-wrapper {
          position: relative;
          width: 100%;
          padding-top: 56.25%; /* 16:9 Aspect Ratio */
          background: #000;
        }

        .vw-video {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .vw-controls {
          position: absolute;
          bottom: 16px;
          right: 16px;
          z-index: 10;
        }

        .vw-mute-btn {
          background: rgba(28, 25, 23, 0.85);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 20px;
          padding: 8px 16px;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          backdrop-filter: blur(4px);
          transition: all 0.2s;
        }

        .vw-mute-btn:hover {
          background: rgba(28, 25, 23, 0.95);
          transform: scale(1.05);
        }

        .vw-floating-trigger {
          position: fixed;
          bottom: 24px;
          right: 24px;
          background: var(--accent);
          color: white;
          border: none;
          border-radius: 99px;
          padding: 10px 18px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(91,82,232,0.4);
          display: flex;
          align-items: center;
          gap: 8px;
          z-index: 990;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          font-family: 'DM Sans', sans-serif;
        }

        .vw-floating-trigger:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(91,82,232,0.5);
          filter: brightness(1.06);
        }

        @media (max-width: 640px) {
          .vw-overlay {
            padding: 12px;
          }
          .vw-container {
            border-radius: 16px;
          }
          .vw-floating-trigger {
            bottom: 16px;
            right: 16px;
            padding: 8px 14px;
            font-size: 12px;
          }
        }
      `}</style>

      {/* Floating Trigger Button (Manual Replay) */}
      {!isOpen && (
        <button
          ref={floatingBtnRef}
          onClick={handleOpen}
          className="vw-floating-trigger"
          aria-label="Watch how it works demo video"
        >
          <span>▶</span> Watch how it works
        </button>
      )}

      {/* Video Modal/Widget Player */}
      {isMounted && (
        <div
          className={`vw-overlay ${isAnimatingOut ? 'animating-out' : ''}`}
          onClick={handleClose}
        >
          <div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Product Demo Video Player"
            className="vw-container"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="vw-header">
              <span className="vw-title">📺 Product Demo</span>
              <button
                onClick={handleClose}
                className="vw-close-btn"
                aria-label="Close video player"
              >
                ✕
              </button>
            </div>

            {/* Video Content */}
            <div className="vw-video-wrapper">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                loop
                preload="metadata"
                className="vw-video"
              >
                <source src="/assets/resAi.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Mute Overlay Control */}
              <div className="vw-controls">
                <button
                  onClick={toggleMute}
                  className="vw-mute-btn"
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                >
                  <span>{isMuted ? '🔇' : '🔊'}</span>
                  <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
