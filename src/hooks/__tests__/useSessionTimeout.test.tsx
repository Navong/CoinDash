import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSessionTimeout } from '../useSessionTimeout';

const signOutMock = vi.fn().mockResolvedValue(undefined);

vi.mock('@clerk/clerk-react', () => ({
  useAuth: () => ({
    isSignedIn: true,
    signOut: signOutMock,
  }),
}));

describe('useSessionTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls signOut after timeout with no activity', async () => {
    const { result } = renderHook(() => useSessionTimeout(1000)); // 1s timeout

    // Advance time beyond timeout
    await act(async () => {
      vi.advanceTimersByTime(1500);
    });

    expect(signOutMock).toHaveBeenCalled();
  });
});
