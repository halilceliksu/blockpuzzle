export type VibrationPattern = number | number[];

export interface HapticsController {
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
  isSupported(): boolean;
  pickup(): void;
  hoverSnap(willClear?: boolean): void;
  place(): void;
  invalid(): void;
  lineClear(linesCleared: number): void;
  combo(streak?: number): void;
  gemCollect(): void;
  booster(): void;
  victory(): void;
  defeat(): void;
  undo(): void;
  rotate(): void;
  holdSwap(): void;
  hint(): void;
  subgridClear(): void;
  feverStart(): void;
  tickWarning(urgent?: boolean): void;
  clutchSave(): void;
  harmonyBonus(): void;
  questClaim(): void;
  starStamp(starIndex?: 1 | 2 | 3): void;
  softDeny(): void;
  timeBonus(): void;
}

let hapticsEnabled = true;

function canVibrate(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  );
}

function pulse(pattern: VibrationPattern): void {
  if (!hapticsEnabled || !canVibrate()) {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Gracefully ignore blocked or unsupported vibration calls
  }
}

export const haptics: HapticsController = {
  setEnabled(enabled: boolean): void {
    hapticsEnabled = Boolean(enabled);
  },

  isEnabled(): boolean {
    return hapticsEnabled;
  },

  isSupported(): boolean {
    return canVibrate();
  },

  pickup(): void {
    pulse(8);
  },

  hoverSnap(willClear = false): void {
    pulse(willClear ? 6 : 3);
  },

  place(): void {
    pulse(14);
  },

  invalid(): void {
    pulse([18, 28, 18]);
  },

  lineClear(linesCleared: number): void {
    const count = Math.max(1, Math.floor(linesCleared || 1));
    if (count === 1) {
      pulse(22);
    } else if (count === 2) {
      pulse([20, 24, 34]);
    } else if (count === 3) {
      pulse([20, 24, 32, 24, 42]);
    } else {
      pulse([20, 25, 35, 25, 50]);
    }
  },

  combo(streak = 2): void {
    const level = Math.max(1, Math.floor(streak || 1));
    if (level >= 4) {
      pulse([18, 20, 28, 20, 44]);
    } else if (level >= 2) {
      pulse([16, 22, 30]);
    } else {
      pulse(16);
    }
  },

  gemCollect(): void {
    pulse(12);
  },

  booster(): void {
    pulse([25, 20, 40]);
  },

  victory(): void {
    pulse([30, 40, 30, 40, 75]);
  },

  defeat(): void {
    pulse([60, 45, 80]);
  },

  undo(): void {
    pulse([12, 22, 10]);
  },

  rotate(): void {
    pulse(6);
  },

  holdSwap(): void {
    pulse([10, 18, 14]);
  },

  hint(): void {
    pulse([8, 24, 8]);
  },

  subgridClear(): void {
    pulse([18, 18, 28, 18, 36]);
  },

  feverStart(): void {
    pulse([22, 18, 30, 18, 42, 20, 62]);
  },

  tickWarning(urgent = false): void {
    pulse(urgent ? [12, 26, 12] : 9);
  },

  clutchSave(): void {
    pulse([18, 22, 26, 20, 48]);
  },

  harmonyBonus(): void {
    pulse([12, 16, 18, 16, 28]);
  },

  questClaim(): void {
    pulse([16, 24, 34, 20, 46]);
  },

  starStamp(starIndex?: 1 | 2 | 3): void {
    if (starIndex === 1) {
      pulse(20);
    } else if (starIndex === 2) {
      pulse([20, 18, 30]);
    } else if (starIndex === 3) {
      pulse([24, 18, 34, 18, 52]);
    } else {
      pulse([24, 18, 36]);
    }
  },

  softDeny(): void {
    pulse([8, 18, 8]);
  },

  timeBonus(): void {
    pulse([10, 16, 18]);
  },
};
