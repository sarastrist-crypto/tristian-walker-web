import { useEffect, useRef, useState } from 'react';

// Adds "on" once an element scrolls into view. One observer per element,
// disconnected after the first hit, so nothing keeps running while you scroll.
export function useOn({ threshold = 0.35, rootMargin = '0px 0px -8% 0px' } = {}) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setOn(true); return undefined; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setOn(true); io.disconnect(); }
    }, { threshold, rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin]);
  return [ref, on];
}

// Motion stays on even when the phone asks for Reduce Motion (Tristian, December 6, 2026).
export function useReducedMotion() {
  return false;
}

// A highlighted phrase: the marker sweeps in when it is seen.
export function Mark({ children, delay = 0 }) {
  const [ref, on] = useOn({ threshold: 0.9 });
  return (
    <mark ref={ref} className={`mk${on ? ' on' : ''}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </mark>
  );
}

// A block that rises in once when seen.
export function Reveal({ as: Tag = 'div', delay = 0, className = '', style, children, ...rest }) {
  const [ref, on] = useOn({ threshold: 0.15 });
  return (
    <Tag
      ref={ref}
      className={`rv${on ? ' on' : ''}${className ? ` ${className}` : ''}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export const BOOK_MAIL =
  'mailto:tristian@cobbledworks.com?subject=' +
  encodeURIComponent('Booking Tristian Walker to speak');
export const SHOW_MAIL =
  'mailto:tristian@cobbledworks.com?subject=' +
  encodeURIComponent('Having Tristian Walker on our show');
export const EP1 = 'https://cobbledworks.com/ai-in-plain-english/episode-1/';
export const EP2 = 'https://cobbledworks.com/ai-in-plain-english/episode-2/';
export const EP4 = 'https://cobbledworks.com/ai-in-plain-english/episode-4/';
export const EP5 = 'https://cobbledworks.com/ai-in-plain-english/episode-5/';
export const SHOW = 'https://cobbledworks.com/ai-in-plain-english/';
