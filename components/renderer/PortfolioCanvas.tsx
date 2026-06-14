import { motion } from 'framer-motion';
import { Portfolio, PortfolioSection } from '@/types/portfolio';
import MinimalTemplate from './templates/MinimalTemplate';

interface PortfolioCanvasProps {
  portfolio: Portfolio;
  isPreview?: boolean;
}

export default function PortfolioCanvas({ portfolio, isPreview = false }: PortfolioCanvasProps) {
  const getVariants = (section: PortfolioSection): any => {
    const { entrance, duration, delay, easing } = section.animation;
    const transition = {
      duration: duration / 1000,
      delay: isPreview ? 0.1 : delay / 1000,
      ease: easing === 'spring' ? [0.175, 0.885, 0.32, 1.275] : easing === 'linear' ? 'linear' : 'easeInOut',
    };

    switch (entrance) {
      case 'fadeUp':
        return {
          initial: { y: 35, opacity: 0 },
          animate: { y: 0, opacity: 1, transition },
        };
      case 'fadeIn':
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1, transition },
        };
      case 'slideLeft':
        return {
          initial: { x: -50, opacity: 0 },
          animate: { x: 0, opacity: 1, transition },
        };
      case 'slideRight':
        return {
          initial: { x: 50, opacity: 0 },
          animate: { x: 0, opacity: 1, transition },
        };
      case 'scaleUp':
        return {
          initial: { scale: 0.85, opacity: 0 },
          animate: { scale: 1, opacity: 1, transition },
        };
      case 'typewriter':
        // Fallback fadeUp with spring
        return {
          initial: { y: 15, opacity: 0 },
          animate: { y: 0, opacity: 1, transition },
        };
      default:
        return {
          initial: { opacity: 1 },
          animate: { opacity: 1 },
        };
    }
  };

  const renderSectionWrapper = (section: PortfolioSection, children: React.ReactNode) => {
    const variants = getVariants(section);

    if (isPreview) {
      // In editor preview, animate immediately on mount/update
      return (
        <motion.div
          key={section.id + JSON.stringify(section.animation) + isPreview}
          variants={variants}
          initial="initial"
          animate="animate"
        >
          {children}
        </motion.div>
      );
    }

    // In public live view, animate when the section scrolls into view
    return (
      <motion.div
        key={section.id}
        variants={variants}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-80px' }}
      >
        {children}
      </motion.div>
    );
  };

  // Switch template layout based on portfolio config (currently defaulting to MinimalTemplate)
  switch (portfolio.template) {
    case 'minimal':
    default:
      return <MinimalTemplate portfolio={portfolio} renderSectionWrapper={renderSectionWrapper} />;
  }
}
