import React, { useRef } from 'react';

interface SwipeGestureOptions {
  onSwipeRight?: () => void;
  onSwipeDown?: () => void;
  minDistance?: number;
}

export function useSwipeGesture({
  onSwipeRight,
  onSwipeDown,
  minDistance = 60,
}: SwipeGestureOptions) {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const deltaX = touchEndX - touchStartX.current;
    const deltaY = touchEndY - touchStartY.current;

    // Detect horizontal swipe to right (Back gesture)
    if (deltaX > minDistance && Math.abs(deltaY) < deltaX * 0.8) {
      if (onSwipeRight) {
        onSwipeRight();
      }
    }
    // Detect vertical swipe down (Dismiss gesture)
    else if (deltaY > minDistance && Math.abs(deltaX) < deltaY * 0.8) {
      if (onSwipeDown) {
        onSwipeDown();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  return {
    onTouchStart,
    onTouchEnd,
  };
}
