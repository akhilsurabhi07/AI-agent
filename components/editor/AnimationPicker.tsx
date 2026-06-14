import { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { AnimationConfig } from '@/types/portfolio';

interface AnimationPickerProps {
  currentConfig: AnimationConfig;
  onChange: (config: Partial<AnimationConfig>) => void;
}

const ANIMATION_TYPES: { key: AnimationConfig['entrance']; label: string }[] = [
  { key: 'fadeUp', label: 'Fade Up' },
  { key: 'fadeIn', label: 'Fade In' },
  { key: 'slideLeft', label: 'Slide Left' },
  { key: 'slideRight', label: 'Slide Right' },
  { key: 'scaleUp', label: 'Scale Up' },
  { key: 'typewriter', label: 'Typewriter' },
];

export default function AnimationPicker({ currentConfig, onChange }: AnimationPickerProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
          Entrance Animation
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          {ANIMATION_TYPES.map((type) => (
            <AnimationPreviewCard
              key={type.key}
              type={type.key}
              label={type.label}
              isSelected={currentConfig.entrance === type.key}
              onClick={() => onChange({ entrance: type.key })}
            />
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 4 }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', display: 'block', marginBottom: 4 }}>
            Duration (ms)
          </label>
          <input
            type="number"
            min="200"
            max="4000"
            step="100"
            value={currentConfig.duration}
            onChange={(e) => onChange({ duration: Number(e.target.value) })}
            style={{ width: '100%', padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13 }}
          />
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', display: 'block', marginBottom: 4 }}>
            Delay (ms)
          </label>
          <input
            type="number"
            min="0"
            max="3000"
            step="50"
            value={currentConfig.delay}
            onChange={(e) => onChange({ delay: Number(e.target.value) })}
            style={{ width: '100%', padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13 }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', display: 'block', marginBottom: 4 }}>
            Easing
          </label>
          <select
            value={currentConfig.easing}
            onChange={(e) => onChange({ easing: e.target.value as AnimationConfig['easing'] })}
            style={{ width: '100%', padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13, background: 'white' }}
          >
            <option value="spring">Spring (Dynamic)</option>
            <option value="ease">Ease (Smooth)</option>
            <option value="linear">Linear (Constant)</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 18 }}>
          <input
            type="checkbox"
            id="loop-anim"
            checked={currentConfig.loop}
            onChange={(e) => onChange({ loop: e.target.checked })}
            style={{ width: 16, height: 16, cursor: 'pointer' }}
          />
          <label htmlFor="loop-anim" style={{ fontSize: 12, fontWeight: 600, color: '#4b5563', cursor: 'pointer' }}>
            Loop Preview
          </label>
        </div>
      </div>
    </div>
  );
}

function AnimationPreviewCard({
  type,
  label,
  isSelected,
  onClick,
}: {
  type: AnimationConfig['entrance'];
  label: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const controls = useAnimation();
  const [typewriterText, setTypewriterText] = useState('');

  // Variants map
  const getVariants = (): any => {
    switch (type) {
      case 'fadeUp':
        return {
          initial: { y: 15, opacity: 0 },
          animate: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 10 } },
        };
      case 'fadeIn':
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1, transition: { duration: 0.6 } },
        };
      case 'slideLeft':
        return {
          initial: { x: -20, opacity: 0 },
          animate: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
        };
      case 'slideRight':
        return {
          initial: { x: 20, opacity: 0 },
          animate: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
        };
      case 'scaleUp':
        return {
          initial: { scale: 0.85, opacity: 0 },
          animate: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
        };
      default:
        return {
          initial: { opacity: 1 },
          animate: { opacity: 1 },
        };
    }
  };

  useEffect(() => {
    let active = true;

    async function runTypewriterLoop() {
      const fullText = 'Creative';
      while (active) {
        setTypewriterText('');
        await new Promise((r) => setTimeout(r, 200));
        for (let i = 0; i <= fullText.length; i++) {
          if (!active) break;
          setTypewriterText(fullText.slice(0, i));
          await new Promise((r) => setTimeout(r, 100));
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
    }

    async function runMotionLoop() {
      while (active) {
        await controls.set('initial');
        await controls.start('animate');
        await new Promise((r) => setTimeout(r, 1500));
      }
    }

    if (type === 'typewriter') {
      runTypewriterLoop();
    } else {
      runMotionLoop();
    }

    return () => {
      active = false;
    };
  }, [controls, type]);

  return (
    <div
      onClick={onClick}
      style={{
        border: `2px solid ${isSelected ? '#5b52e8' : '#e5e7eb'}`,
        borderRadius: 12,
        overflow: 'hidden',
        cursor: 'pointer',
        background: 'white',
        boxShadow: isSelected ? '0 4px 12px rgba(91,82,232,0.1)' : 'none',
        transition: 'all 0.2s',
      }}
    >
      {/* 140x100px preview area */}
      <div
        style={{
          height: 70,
          background: '#f9fafb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {type === 'typewriter' ? (
          <span style={{ fontSize: 13, fontWeight: 700, color: '#111827', fontFamily: 'monospace' }}>
            {typewriterText}
            <span style={{ animation: 'pulse 1s infinite' }}>|</span>
          </span>
        ) : (
          <motion.div
            variants={getVariants()}
            initial="initial"
            animate={controls}
            style={{
              padding: '6px 12px',
              background: '#5b52e8',
              color: 'white',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            Preview
          </motion.div>
        )}
      </div>
      <div style={{ padding: '8px 10px', fontSize: 12, fontWeight: 600, color: '#374151', textAlign: 'center', background: 'white', borderTop: '1px solid #f3f4f6' }}>
        {label}
      </div>
    </div>
  );
}
