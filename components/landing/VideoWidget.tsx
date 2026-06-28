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
        @keyframes videoWidgetSlideUp {
          from {
            opacity: 0;
            transform: translateY(24px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes videoWidgetFadeOut {
          from {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          to {
            opacity: 0;
            transform: translateY(12px) scale(0.95);
          }
        }
        
        .vw-container {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 380px;
          background: #faf7f4;
          border: 1px solid #e0dbd3;
          border-radius: 16px;
          box-shadow: 0 16px 40px rgba(0,0,0,0.12);
          overflow: hidden;
          z-index: 1000;
          font-family: 'DM Sans', sans-serif;
          animation: videoWidgetSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .vw-container.animating-out {
          animation: videoWidgetFadeOut 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .vw-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          border-bottom: 1px solid #efece7;
        }

        .vw-title {
          font-size: 11px;
          font-weight: 700;
          color: #57534e;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .vw-close-btn {
          background: #efece7;
          border: none;
          border-radius: 50%;
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 10px;
          color: #57534e;
          transition: background 0.15s;
        }
        
        .vw-close-btn:hover {
          background: #e0dbd3;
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
          bottom: 12px;
          right: 12px;
          z-index: 10;
        }

        .vw-mute-btn {
          background: rgba(28, 25, 23, 0.85);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 20px;
          padding: 6px 12px;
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
          transform: scale(1.03);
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
          .vw-container {
            bottom: 0;
            right: 0;
            left: 0;
            width: 100%;
            border-radius: 20px 20px 0 0;
            border-left: none;
            border-right: none;
            border-bottom: none;
            animation: videoWidgetSlideUpMobile 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }

          .vw-container.animating-out {
            animation: videoWidgetFadeOutMobile 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }

          .vw-floating-trigger {
            bottom: 16px;
            right: 16px;
            padding: 8px 14px;
            font-size: 12px;
          }

          @keyframes videoWidgetSlideUpMobile {
            from {
              transform: translateY(100%);
            }
            to {
              transform: translateY(0);
            }
          }

          @keyframes videoWidgetFadeOutMobile {
            from {
              transform: translateY(0);
              opacity: 1;
            }
            to {
              transform: translateY(100%);
              opacity: 0;
            }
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
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Product Demo Video Player"
          className={`vw-container ${isAnimatingOut ? 'animating-out' : ''}`}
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
      )}
    </>
  );
}
