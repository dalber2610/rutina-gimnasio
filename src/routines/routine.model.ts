export interface Routine {
  id: number;
  name: string;
  notes: string;
  createdAt: string;
}

export interface RoutineExercise {
  id: number;
  routineId: number;
  exerciseId: number;
  position: number;
  targetSets: number;
  targetReps: number;
  defaultRestSeconds: number;
}