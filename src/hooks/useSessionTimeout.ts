import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@clerk/clerk-react';

/**
 * Automatically signs the user out after a period of inactivity.
 *
 * Listens to common user interaction events and resets the timer on activity.
 * When the timeout is reached, Clerk's signOut is called.
 *
 * @param timeoutMs - Inactivity period in milliseconds before auto sign-out.
 */
export const useSessionTimeout = (timeoutMs: number = 15 * 60 * 1000) => {
  const { isSignedIn, signOut } = useAuth();
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = useCallback(() => {
    if (!isSignedIn) return;

    clearTimer();

    timerRef.current = window.setTimeout(() => {
      // Best-effort sign out; ignore errors to avoid breaking UI
      signOut().catch((err) => {
        console.error('Failed to auto sign out:', err);
      });
    }, timeoutMs);
  }, [isSignedIn, signOut, timeoutMs]);

  useEffect(() => {
    if (!isSignedIn) {
      clearTimer();
      return;
    }

    const handleActivity = () => {
      startTimer();
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];

    // Start initial timer and attach listeners
    startTimer();
    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity);
    });

    return () => {
      clearTimer();
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });
    };
  }, [isSignedIn, startTimer]);
};
