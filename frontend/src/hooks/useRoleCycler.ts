import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/**
 * Cycles through a list of role strings with a typewriter-style effect.
 * Falls back to simply showing the first role (no animation) when the user
 * prefers reduced motion.
 */
export function useRoleCycler(roles: readonly string[], typingSpeedMs = 60, pauseMs = 1400): string {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayText, setDisplayText] = useState(roles[0] ?? '');

  useEffect(() => {
    if (prefersReducedMotion || roles.length === 0) {
      setDisplayText(roles[0] ?? '');
      return;
    }

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const tick = () => {
      const currentRole = roles[roleIndex];

      if (!isDeleting) {
        charIndex += 1;
        setDisplayText(currentRole.slice(0, charIndex));
        if (charIndex === currentRole.length) {
          isDeleting = true;
          timeoutId = setTimeout(tick, pauseMs);
          return;
        }
      } else {
        charIndex -= 1;
        setDisplayText(currentRole.slice(0, charIndex));
        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }

      timeoutId = setTimeout(tick, isDeleting ? typingSpeedMs / 2 : typingSpeedMs);
    };

    timeoutId = setTimeout(tick, typingSpeedMs);
    return () => clearTimeout(timeoutId);
  }, [roles, typingSpeedMs, pauseMs, prefersReducedMotion]);

  return displayText;
}
