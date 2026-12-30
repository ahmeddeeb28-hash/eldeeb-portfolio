/* ────────────────────────────────────────────────────────────────────────────
 * SectionHeader: the one section heading used across the site.
 * A two-tone h2 (statement in white, closing phrase in grey) with an
 * optional subtitle underneath. The heading lights up word by word as it
 * scrolls in, like the bio in the opening.
 * ──────────────────────────────────────────────────────────────────────── */

import { motion, useReducedMotion, useScroll } from 'motion/react';
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { ds } from '../styles/designSystem';
import { useLang } from '../lib/i18n';
import { LitWords } from './home/LitWords';

export interface SectionHeaderProps {
  /** Ignored. Kept so older call sites still compile; headings have no eyebrow. */
  eyebrow?: string;
  /** First part of the heading, in white. */
  title: ReactNode;
  /** Second part of the heading, in grey, on the same line. */
  flourish?: ReactNode;
  /** Supporting paragraph under the heading (optional). */
  subtitle?: ReactNode;
  /** Max width of the header container. */
  maxWidth?: string | number;
  /** Margin below the whole header block. */
  marginBottom?: string | number;
  /** Extra style overrides on the outer wrapper. */
  style?: CSSProperties;
  /** Text alignment, centered by default. */
  align?: 'center' | 'left';
  /** id for the h2, for aria-labelledby. */
  id?: string;
}

export function SectionHeader({
  title,
  flourish,
  subtitle,
  maxWidth = 760,
  marginBottom = 48,
  style,
  align = 'center',
  id,
}: SectionHeaderProps) {
  const isCenter = align === 'center';
  const { isAr } = useLang();
  const reduced = useReducedMotion();
  const head = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: head, offset: ['start 0.95', 'start 0.6'] });
  const lit = (part: ReactNode, from: number, to: number) =>
    typeof part === 'string' && !reduced ? <LitWords text={part} progress={scrollYProgress} from={from} to={to} /> : part;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={ds.motion.viewport}
      transition={{ duration: 0.9, ease: ds.motion.ease as any }}
      style={{
        maxWidth,
        margin: isCenter ? '0 auto' : undefined,
        padding: `0 ${ds.layout.gutter}`,
        marginBottom,
        textAlign: isCenter ? 'center' : 'left',
        display: 'flex',
        flexDirection: 'column',
        alignItems: isCenter ? 'center' : 'flex-start',
        gap: 16,
        ...style,
      }}
    >
      <h2
        ref={head}
        id={id}
        style={{
          fontFamily: "'Inter Tight', Inter, system-ui, -apple-system, sans-serif",
          fontSize: 'clamp(34px, 4.2vw, 58px)',
          fontWeight: 600,
          letterSpacing: '-0.042em',
          lineHeight: isAr ? 1.3 : 1.02,
          color: '#FFFFFF',
          margin: 0,
          textWrap: 'balance',
        }}
      >
        {lit(title, 0, flourish ? 0.6 : 1)}
        {flourish && (
          <>
            {' '}
            <span style={{ color: 'rgba(255,255,255,0.42)' }}>{lit(flourish, 0.4, 1)}</span>
          </>
        )}
      </h2>

      {subtitle && (
        <p
          className="text-white/60"
          style={{
            fontSize: 17,
            lineHeight: isAr ? 1.85 : 1.55,
            fontWeight: 400,
            maxWidth: 560,
            margin: 0,
            fontFamily: ds.font.body,
          }}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
