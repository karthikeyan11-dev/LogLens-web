import { useCallback, useEffect, useState } from 'react';

const ONE_SECOND_MS = 1000;

export type CooldownTimer = {
  readonly remainingSeconds: number;
  readonly isCoolingDown: boolean;
  readonly startCooldown: (seconds: number) => void;
  readonly resetCooldown: () => void;
};

export function useCooldownTimer(): CooldownTimer {
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (remainingSeconds <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setRemainingSeconds((previous) => Math.max(0, previous - 1));
    }, ONE_SECOND_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [remainingSeconds]);

  const startCooldown = useCallback((seconds: number) => {
    setRemainingSeconds(Math.max(0, Math.ceil(seconds)));
  }, []);

  const resetCooldown = useCallback(() => {
    setRemainingSeconds(0);
  }, []);

  return {
    remainingSeconds,
    isCoolingDown: remainingSeconds > 0,
    startCooldown,
    resetCooldown,
  };
}
