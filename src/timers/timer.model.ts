export interface RestTimerState {
  durationSeconds: number;
  startedAtMs: number | null;
  remainingSeconds: number;
  isRunning: boolean;
}
