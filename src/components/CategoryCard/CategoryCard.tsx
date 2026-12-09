import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CategoryInfo } from '@/types';
import { cardEntrance } from '@/motion/variants';
import { useIsMobileViewport } from '@/hooks/useOverlayBehavior';
import { ImageWithFade } from '@/components/Motion/ImageWithFade';
import './CategoryCard.css';

interface CategoryCardProps {
  category: CategoryInfo;
  count: number;
  index?: number;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  count,
  index = 0,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isMobile = useIsMobileViewport(768);

  return (
    <motion.div
      variants={cardEntrance(index, isMobile)}
      initial={prefersReducedMotion ? undefined : 'hidden'}
      whileInView={prefersReducedMotion ? undefined : 'visible'}
      viewport={{ once: true, amount: 0.12 }}
    >
      <Link to={`/category/${category.slug}`} className="gg-cat-card">
        <div className="gg-cat-card__media">
          <ImageWithFade
            src={category.cardImage}
            alt={`${category.name} collection`}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="gg-cat-card__body">
          <div>
            <h3 className="gg-cat-card__name">{category.name}</h3>
            <span className="gg-cat-card__count">{count} Curated Pieces</span>
          </div>
          <ArrowUpRight size={18} strokeWidth={1.6} aria-hidden="true" />
        </div>
      </Link>
    </motion.div>
  );
};
