import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Portfolio, PortfolioSection } from '@/types/portfolio';
import { Play, Pause, RotateCcw, Share2, Download, X } from 'lucide-react';
import PortfolioCanvas from './PortfolioCanvas';

interface GifPreviewModalProps {
  portfolio: Portfolio;
  onClose: () => void;
}

export default function GifPreviewModal({ portfolio, onClose }: GifPreviewModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [replayKey, setReplayKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const visibleSections = portfolio.sections.filter((s) => s.visible);

  // Calculate total sequence duration to trigger loop restart
  const totalDuration = visibleSections.reduce((acc, sec) => {
    const durationMultiplier = speed === 0.5 ? 2 : speed === 2 ? 0.5 : 1;
    return acc + (sec.animation.duration * durationMultiplier) + (sec.animation.delay * durationMultiplier) + 600;
  }, 0);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      // Auto-loop: restart the sequence by incrementing key
      setReplayKey((prev) => prev + 1);
    }, totalDuration);

    return () => clearTimeout(timer);
  }, [isPlaying, totalDuration, replayKey, speed]);

  const handleShare = () => {
    const url = `${window.location.origin}/portfolio/${portfolio.slug || portfolio.id}?preview=true`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportGif = () => {
    alert('Export GIF is coming soon! Storing preview reel...');
  };

  // Modify portfolio section configs locally for the sequenced preview
  let cumulativeDelay = 0;
  const sequencedSections = visibleSections.map((sec) => {
    const speedFactor = speed === 0.5 ? 2 : speed === 2 ? 0.5 : 1;
    const computedDelay = cumulativeDelay;
    
    // Increment offset for the next section
    cumulativeDelay += (sec.animation.duration * speedFactor) + 500;

    return {
      ...sec,
      animation: {
        ...sec.animation,
        delay: computedDelay,
        duration: sec.animation.duration * speedFactor,
      },
    };
  });

  const sequencedPortfolio = {
    ...portfolio,
    sections: sequencedSections,
  };

  return (
    <AnimatePresence>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 1100,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          style={{
            background: portfolio.theme.darkMode ? '#0f172a' : '#f8fafc',
            width: '100%',
            maxWidth: 800,
            height: '85vh',
            borderRadius: 24,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            position: 'relative',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px 24px',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'between',
              background: '#1e293b',
              color: 'white',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>Animation Reel Preview</span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>Watching all sections animate in sequence</span>
            </div>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                cursor: 'pointer',
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Canvas Preview Area */}
          <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
            {isPlaying && (
              <PortfolioCanvas key={replayKey} portfolio={sequencedPortfolio} isPreview={true} />
            )}
            {!isPlaying && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: 14 }}>
                Sequence paused. Click play to resume.
              </div>
            )}
          </div>

          {/* Bottom Bar Controls */}
          <div
            style={{
              padding: '16px 24px',
              background: '#1e293b',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              color: 'white',
            }}
          >
            {/* Playbacks */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                style={{
                  background: '#5b52e8',
                  border: 'none',
                  cursor: 'pointer',
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                }}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                onClick={() => setReplayKey((prev) => prev + 1)}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  cursor: 'pointer',
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                }}
              >
                <RotateCcw size={16} />
              </button>

              {/* Speed selection */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 12 }}>
                <span style={{ fontSize: 11, color: '#94a3b8', marginRight: 6 }}>Speed:</span>
                {([0.5, 1, 2] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    style={{
                      background: speed === s ? '#5b52e8' : 'rgba(255,255,255,0.08)',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '4px 10px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'white',
                    }}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {/* Shares */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={handleShare}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px 16px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'white',
                }}
              >
                <Share2 size={14} />
                {copied ? 'Copied!' : 'Share Link'}
              </button>
              <button
                onClick={handleExportGif}
                style={{
                  background: 'linear-gradient(135deg,#5b52e8,#7c3aed)',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px 16px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'white',
                }}
              >
                <Download size={14} />
                Export GIF
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
