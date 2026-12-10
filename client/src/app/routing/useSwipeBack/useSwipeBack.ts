import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { SWIPE_BACK_THRESHOLDS } from '#app/routing/useSwipeBack/swipe-back-thresholds';

export const useSwipeBack = (): void => {
  const navigate = useNavigate();

  useEffect(() => {
    const mobileQuery = window.matchMedia('(pointer: coarse)');
    let start = { x: 0, y: 0 };

    const handleTouchStart = (event: TouchEvent): void => {
      if (!mobileQuery.matches || event.touches.length !== 1) {
        return;
      }

      const touch = event.touches[0];
      if (!touch || touch.clientX > SWIPE_BACK_THRESHOLDS.startEdgePx) {
        return;
      }

      start = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (event: TouchEvent): void => {
      if (!mobileQuery.matches || start.x === 0) {
        return;
      }

      const touch = event.changedTouches[0];
      if (!touch) {
        return;
      }

      const deltaX = touch.clientX - start.x;
      const deltaY = Math.abs(touch.clientY - start.y);
      start = { x: 0, y: 0 };

      if (
        deltaX >= SWIPE_BACK_THRESHOLDS.triggerDistancePx &&
        deltaX > deltaY * SWIPE_BACK_THRESHOLDS.directionRatio
      ) {
        void navigate(-1);
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [navigate]);
};
