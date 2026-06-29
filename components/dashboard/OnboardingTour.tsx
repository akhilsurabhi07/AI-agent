'use client';

import { useEffect, useRef, useState } from 'react';

interface TourStep {
  targetId?: string;
  title: string;
  desc: string;
  placement: 'bottom' | 'top' | 'left' | 'right' | 'center';
}

const TOUR_STEPS: TourStep[] = [
  {
    title: '🚀 Welcome to ReshireAI!',
    desc: 'Let\'s take a quick 45-second guided tour of your dashboard to learn how to land your next job.',
    placement: 'center',
  },
  {
    targetId: 'tour-new-resume',
    title: '📄 Step 1: Build a Resume',
    desc: 'Start from scratch or import your profile. Our AI builder tailors content to match specific job keyword requirements.',
    placement: 'bottom',
  },
  {
    targetId: 'tour-ats-score',
    title: '📊 Step 2: Check ATS Compatibility',
    desc: 'Upload target jobs and scan your resume. We\'ll score and guide you to fix missing keywords in real-time.',
    placement: 'bottom',
  },
  {
    targetId: 'tour-job-agent',
    title: '🤖 Step 3: AI Job Agent',
    desc: 'Activate our smart auto-apply bots. The AI finds and applies to highly matching positions matching your resume.',
    placement: 'bottom',
  },
  {
    targetId: 'tour-portfolio',
    title: '✨ Step 4: Resume to Web Portfolio',
    desc: 'Convert your PDF resume into a fully responsive, animated, hosting-ready portfolio site in one single click!',
    placement: 'left',
  },
];

export default function OnboardingTour() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [activeRect, setActiveRect] = useState<DOMRect | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, opacity: 0 });

  const tooltipRef = useRef<HTMLDivElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  // Initialize: Check localStorage
  useEffect(() => {
    const hasSeen = localStorage.getItem('dashboardTourSeen');
    if (!hasSeen) {
      setIsActive(true);
    }
  }, []);

  // Update spotlight and virtual cursor when step changes or window resizes
  useEffect(() => {
    if (!isActive) {
      setActiveRect(null);
      setCursorPos(prev => ({ ...prev, opacity: 0 }));
      return;
    }

    const updateLayout = () => {
      const step = TOUR_STEPS[currentStep];
      if (step.targetId) {
        const el = document.getElementById(step.targetId);
        if (el) {
          const rect = el.getBoundingClientRect();
          setActiveRect(rect);

          // Scroll into view if needed
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });

          // Calculate center of target element
          const x = rect.left + rect.width / 2 + window.scrollX;
          const y = rect.top + rect.height / 2 + window.scrollY;
          setCursorPos({ x, y, opacity: 1 });
        } else {
          setActiveRect(null);
          setCursorPos(prev => ({ ...prev, opacity: 0 }));
        }
      } else {
        // Center step (Welcome / Finish)
        setActiveRect(null);
        setCursorPos({
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          opacity: 0,
        });
      }
    };

    // Delay slightly to allow layout calculations and scrolling to settle
    const timer = setTimeout(updateLayout, 100);

    window.addEventListener('resize', updateLayout);
    window.addEventListener('scroll', updateLayout);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateLayout);
      window.removeEventListener('scroll', updateLayout);
    };
  }, [isActive, currentStep]);

  // Trap focus within tooltip for accessibility
  useEffect(() => {
    if (!isActive || !tooltipRef.current) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = tooltipRef.current?.querySelectorAll<HTMLElement>(
          'button, [tabindex="0"]'
        );
        if (!focusable || focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            last.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === last) {
            first.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    nextBtnRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActive, currentStep]);

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    setIsActive(false);
    localStorage.setItem('dashboardTourSeen', 'true');
  };

  const handleComplete = () => {
    setIsActive(false);
    localStorage.setItem('dashboardTourSeen', 'true');
  };

  if (!isActive) return null;

  const step = TOUR_STEPS[currentStep];

  // Tooltip position style mapping
  let tooltipStyle: React.CSSProperties = {};
  if (step.placement === 'center') {
    tooltipStyle = {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 9995,
    };
  } else if (activeRect) {
    const x = activeRect.left + activeRect.width / 2 + window.scrollX;
    const y = activeRect.top + activeRect.height / 2 + window.scrollY;

    if (step.placement === 'bottom') {
      tooltipStyle = {
        position: 'absolute',
        left: x,
        top: activeRect.bottom + window.scrollY + 14,
        transform: 'translateX(-50%)',
        zIndex: 9995,
      };
    } else if (step.placement === 'top') {
      tooltipStyle = {
        position: 'absolute',
        left: x,
        top: activeRect.top + window.scrollY - 14,
        transform: 'translate(-50%, -100%)',
        zIndex: 9995,
      };
    } else if (step.placement === 'left') {
      tooltipStyle = {
        position: 'absolute',
        left: activeRect.left + window.scrollX - 16,
        top: y,
        transform: 'translate(-100%, -50%)',
        zIndex: 9995,
      };
    } else if (step.placement === 'right') {
      tooltipStyle = {
        position: 'absolute',
        left: activeRect.right + window.scrollX + 16,
        top: y,
        transform: 'translate(0, -50%)',
        zIndex: 9995,
      };
    }
  }

  return (
    <>
      <style>{`
        @keyframes cursorPulse {
          from {
            transform: scale(0.85) translate(-30%, -30%);
            opacity: 0.3;
          }
          to {
            transform: scale(1.25) translate(-30%, -30%);
            opacity: 0.75;
          }
        }
        @keyframes spotlightPulse {
          0%, 100% { border-color: rgba(200,169,81,0.8); }
          50% { border-color: rgba(200,169,81,0.4); }
        }
        @keyframes tooltipFadeIn {
          from { opacity: 0; transform: scale(0.96) translate(-50%, -46%); }
          to { opacity: 1; transform: scale(1) translate(-50%, -50%); }
        }
        
        .vw-tour-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(2px);
          z-index: 9980;
          pointer-events: auto;
        }

        .vw-tour-tooltip {
          width: 320px;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(200,169,81,0.22);
          border-radius: 18px;
          padding: 22px;
          box-shadow: 0 20px 48px rgba(0,0,0,0.18), 0 0 24px rgba(200,169,81,0.1);
          font-family: 'DM Sans', sans-serif;
          transition: all 0.45s cubic-bezier(0.25, 1, 0.5, 1);
        }

        .vw-tour-tooltip.placement-center {
          animation: tooltipFadeIn 0.3s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }

        .vw-tour-title {
          font-size: 16px;
          font-weight: 800;
          color: var(--text-primary);
          font-family: 'Syne', sans-serif;
          margin: 0 0 8px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .vw-tour-desc {
          font-size: 13px;
          color: var(--text-secondary);
          line-height: 1.5;
          margin: 0 0 16px;
        }

        .vw-tour-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .vw-tour-btn-skip {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          padding: 6px 10px;
          border-radius: 6px;
          transition: color 0.15s;
        }

        .vw-tour-btn-skip:hover {
          color: #ef4444;
        }

        .vw-tour-btn-nav {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .vw-tour-btn-back {
          background: var(--bg);
          border: 1px solid var(--border-subtle);
          color: var(--text-secondary);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          padding: 8px 14px;
          border-radius: 8px;
          transition: background 0.15s;
        }

        .vw-tour-btn-back:hover {
          background: var(--border-subtle);
        }

        .vw-tour-btn-next {
          background: var(--accent);
          border: none;
          color: var(--text-primary);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          padding: 8px 16px;
          border-radius: 8px;
          box-shadow: 0 4px 10px rgba(200,169,81,0.3);
          transition: all 0.2s;
        }

        .vw-tour-btn-next:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 14px rgba(200,169,81,0.4);
          filter: brightness(1.06);
        }

        .vw-tour-dots {
          display: flex;
          gap: 5px;
          margin-bottom: 12px;
        }

        .vw-tour-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--border-subtle);
          transition: background 0.2s, transform 0.2s;
        }

        .vw-tour-dot.active {
          background: var(--accent);
          transform: scale(1.2);
        }
      `}</style>

      {/* Backdrop for page dimming */}
      <div className="vw-tour-backdrop" onClick={handleSkip} />

      {/* Spotlight highlight focus */}
      {activeRect && (
        <div
          style={{
            position: 'absolute',
            top: activeRect.top + window.scrollY - 6,
            left: activeRect.left + window.scrollX - 6,
            width: activeRect.width + 12,
            height: activeRect.height + 12,
            borderRadius: 16,
            border: '3px solid var(--accent)',
            boxShadow: '0 0 20px rgba(200,169,81,0.4), 0 0 0 9999px rgba(15, 23, 42, 0.4)',
            zIndex: 9990,
            pointerEvents: 'none',
            transition: 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)',
            animation: 'spotlightPulse 2.5s infinite ease-in-out',
          }}
        />
      )}

      {/* Virtual Cursor */}
      {cursorPos.opacity > 0 && (
        <div
          style={{
            position: 'absolute',
            top: cursorPos.y,
            left: cursorPos.x,
            transform: 'translate(-5px, -5px)',
            zIndex: 9999,
            pointerEvents: 'none',
            opacity: cursorPos.opacity,
            transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
          }}
        >
          {/* Laser pointer / Pulse dot */}
          <span style={{
            position: 'absolute',
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: 'rgba(200,169,81,0.45)',
            animation: 'cursorPulse 1s infinite alternate',
            pointerEvents: 'none',
          }} />
          
          {/* Virtual hand pointer SVG */}
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              position: 'absolute',
              top: 5,
              left: 5,
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))',
            }}
          >
            <path
              d="M5.5 10V15C5.5 17.5 7.5 19.5 10 19.5H13C15.8 19.5 18 17.3 18 14.5V9C18 8.2 17.3 7.5 16.5 7.5C15.7 7.5 15 8.2 15 9V11H14V5.5C14 4.7 13.3 4 12.5 4C11.7 4 11 4.7 11 5.5V11H10V7.5C10 6.7 9.3 6 8.5 6C7.7 6 7 6.7 7 7.5V11H6V10C6 9.2 5.3 8.5 4.5 8.5C3.7 8.5 3 9.2 3 10C3 10.3 3.1 10.5 3.3 10.7"
              fill="var(--accent)"
              stroke="var(--text-primary)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Tooltip Dialog Bubble */}
      <div
        ref={tooltipRef}
        style={tooltipStyle}
        className={`vw-tour-tooltip ${step.placement === 'center' ? 'placement-center' : ''}`}
      >
        {/* Progress Dots */}
        <div className="vw-tour-dots">
          {TOUR_STEPS.map((_, i) => (
            <div
              key={i}
              className={`vw-tour-dot ${i === currentStep ? 'active' : ''}`}
            />
          ))}
        </div>

        {/* Step details */}
        <h4 className="vw-tour-title">{step.title}</h4>
        <p className="vw-tour-desc">{step.desc}</p>

        {/* Action Controls */}
        <div className="vw-tour-footer">
          <button onClick={handleSkip} className="vw-tour-btn-skip">
            Skip Tour
          </button>
          
          <div className="vw-tour-btn-nav">
            {currentStep > 0 && (
              <button onClick={handleBack} className="vw-tour-btn-back">
                Back
              </button>
            )}
            
            <button
              ref={nextBtnRef}
              onClick={handleNext}
              className="vw-tour-btn-next"
            >
              {currentStep === TOUR_STEPS.length - 1 ? 'Get Started! 🚀' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
