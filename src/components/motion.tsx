import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { fadeUp, SOFT_SPRING, staggerParent } from './motionPresets';


/** Fades and lifts its content into place the first time it scrolls into view. */
export const Reveal: React.FC<{ children: React.ReactNode; className?: string; delay?: number; as?: 'div' | 'section' }> = ({ children, className, delay = 0, as = 'div' }) => {
  const reduce = useReducedMotion();
  const Comp = as === 'section' ? motion.section : motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ ...SOFT_SPRING, delay }}
    >
      {children}
    </Comp>
  );
};

/** Container whose direct <StaggerItem> children animate in one after another. */
export const Stagger: React.FC<{ children: React.ReactNode; className?: string; stagger?: number; as?: 'div' | 'ul' | 'ol' | 'section' }> = ({ children, className, stagger = 0.06, as = 'div' }) => {
  const reduce = useReducedMotion();
  const Comp = { div: motion.div, ul: motion.ul, ol: motion.ol, section: motion.section }[as];
  return (
    <Comp className={className} variants={staggerParent(stagger)} initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, margin: '-30px' }}>
      {children}
    </Comp>
  );
};

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string; as?: 'div' | 'li' }> = ({ children, className, as = 'div' }) => {
  const Comp = as === 'li' ? motion.li : motion.div;
  return <Comp className={className} variants={fadeUp}>{children}</Comp>;
};

/** Counts up to a number the first time it becomes visible. */
export const CountUp: React.FC<{ value: number; decimals?: number; className?: string; duration?: number }> = ({ value, decimals = 0, className, duration = 1.1 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, value, reduce, mv, duration]);

  return <motion.span ref={ref} className={className}>{text}</motion.span>;
};

/** Semi-circular gauge that sweeps to the value. */
export const Gauge: React.FC<{ value: number; max: number; color: string; size?: number; stroke?: number; children?: React.ReactNode }> = ({ value, max, color, size = 220, stroke = 18, children }) => {
  const r = (size - stroke) / 2;
  const circumference = Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <div className="relative" style={{ width: size, height: size / 2 + stroke }}>
      <svg width={size} height={size / 2 + stroke} viewBox={`0 0 ${size} ${size / 2 + stroke}`} aria-hidden="true">
        <path d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={stroke} strokeLinecap="round" />
        <motion.path
          d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - pct) }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">{children}</div>
    </div>
  );
};

/** Gentle floating dust specks for hero backgrounds. Purely decorative. */
export const DustParticles: React.FC<{ count?: number; className?: string }> = ({ count = 14, className = '' }) => {
  const specks = Array.from({ length: count }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const rnd = (n: number) => ((seed * (n + 1)) % 1000) / 1000;
    return {
      left: `${rnd(1) * 100}%`,
      top: `${rnd(2) * 100}%`,
      size: 4 + rnd(3) * 10,
      d: `${10 + rnd(4) * 12}s`,
      x: `${(rnd(5) - 0.5) * 80}px`,
      y: `${(rnd(6) - 0.5) * 80}px`,
    };
  });
  return (
    <div className={`dust-bg ${className}`} aria-hidden="true">
      {specks.map((s, i) => (
        <span key={i} style={{ left: s.left, top: s.top, width: s.size, height: s.size, ['--d' as string]: s.d, ['--x' as string]: s.x, ['--y' as string]: s.y }} />
      ))}
    </div>
  );
};
