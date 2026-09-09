import { useEffect } from 'react';

/**
 * Robust scroll-lock hook that prevents background scrolling across:
 * - Desktop browsers (mousewheel, trackpad, scrollbar chaining)
 * - Mobile WebKit / Safari (rubber-banding, touchmove propagation)
 * - Android Chrome (overscroll chaining)
 *
 * Preserves the exact user scroll position upon open & close.
 */
export function useBodyScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return;

    // Capture current scroll offset
    const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;

    // Cache existing styles
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyWidth = document.body.style.width;

    // Lock both html and body
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';

    return () => {
      // Revert styles
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;

      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.width = prevBodyWidth;

      // Restore original scroll position without jumping
      window.scrollTo(0, scrollY);
    };
  }, [isLocked]);
}
