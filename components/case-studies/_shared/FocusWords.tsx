import { motion, useReducedMotion } from 'motion/react';
import { createElement } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

/* a headline that sharpens into place, one word after another. Screen
   readers get the whole line once, not word by word. */
export function FocusWords({ text, as = 'h2', className = '' }: { text: string; as?: 'h2' | 'h3' | 'p'; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return createElement(as, { className }, text);
  const words = text.split(' ');
  return createElement(
    as,
    { className: `relative ${className}` },
    <span className="sr-only">{text}</span>,
    <span aria-hidden>
      {words.map((w, i) => (
        <span key={i}>
          <motion.span
            className="inline-block"
            initial={{ opacity: 0, filter: 'blur(10px)', y: '0.2em' }}
            whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            viewport={{ once: true, margin: '-12% 0px' }}
            transition={{ duration: 0.7, delay: i * 0.045, ease: EASE }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>,
  );
}
