import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { DEFAULT_THEMES, DEFAULT_ANIMATIONS } from '@/lib/portfolio-defaults';
import PortfolioCanvas from '../renderer/PortfolioCanvas';
import { Check } from 'lucide-react';
import { Portfolio } from '@/types/portfolio';

interface TemplateCardProps {
  templateId: string;
  name: string;
  isSelected: boolean;
  onSelect: () => void;
}

export default function TemplateCard({ templateId, name, isSelected, onSelect }: TemplateCardProps) {
  // Memoize mock portfolio data to prevent unnecessary redraws
  const mockPortfolio = useMemo<Portfolio>(() => {
    return {
      id: 'mock',
      userId: 'mock',
      slug: 'mock',
      domainStatus: 'none',
      template: templateId,
      theme: { ...DEFAULT_THEMES[0] }, // Minimal indigo
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      sections: [
        {
          id: '1',
          type: 'hero',
          visible: true,
          order: 0,
          content: { name: 'Alex Johnson', title: 'Product Designer' },
          animation: { ...DEFAULT_ANIMATIONS.hero },
        },
        {
          id: '2',
          type: 'about',
          visible: true,
          order: 1,
          content: { bio: 'Passionate about crafting clean and responsive digital interfaces.' },
          animation: { ...DEFAULT_ANIMATIONS.about },
        },
      ],
    };
  }, [templateId]);

  return (
    <div
      onClick={onSelect}
      style={{
        position: 'relative',
        width: 200,
        height: 140,
        borderRadius: 16,
        overflow: 'hidden',
        border: `3px solid ${isSelected ? '#5b52e8' : '#e5e7eb'}`,
        cursor: 'pointer',
        boxShadow: isSelected ? '0 10px 24px rgba(91,82,232,0.15)' : '0 2px 8px rgba(0,0,0,0.02)',
        background: 'white',
        transition: 'all 0.2s',
      }}
    >
      {/* 4x scale down of a 800x560px mock layout */}
      <div
        style={{
          width: 800,
          height: 560,
          transform: 'scale(0.25)',
          transformOrigin: 'top left',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <PortfolioCanvas portfolio={mockPortfolio} isPreview={true} />
      </div>

      {/* Selected checkmark indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: '#5b52e8',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
          }}
        >
          <Check size={14} strokeWidth={3} />
        </motion.div>
      )}

      {/* Hover Selection Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(91,82,232,0.02)',
          opacity: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'opacity 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
      >
        <div
          style={{
            padding: '6px 14px',
            background: 'rgba(15, 23, 42, 0.85)',
            color: 'white',
            fontSize: 11,
            fontWeight: 700,
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        >
          {isSelected ? 'Selected' : 'Use Template'}
        </div>
      </div>

      {/* Info Label banner */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(255, 255, 255, 0.95)',
          borderTop: '1px solid #f3f4f6',
          padding: '6px 10px',
          fontSize: 11,
          fontWeight: 700,
          color: '#374151',
          textAlign: 'center',
          backdropFilter: 'blur(4px)',
        }}
      >
        {name}
      </div>
    </div>
  );
}
