import { z } from 'zod';

export const MUSCLE_GROUPS = [
  'pecho',
  'espalda',
  'piernas',
  'hombros',
  'brazos',
  'core',
  'cuerpo_completo',
] as const;

export const EQUIPMENTS = [
  'barra',
  'mancuernas',
  'maquina',
  'polea',
  'peso_corporal',
  'kettlebell',
  'banda',
  'otro',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];
export type Equipment = (typeof EQUIPMENTS)[number];

export interface Exercise {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  createdAt: string;
}

export const ExerciseInput = z.object({
  name: z.string().trim().min(2).max(100),
  muscleGroup: z.enum(MUSCLE_GROUPS),
  equipment: z.enum(EQUIPMENTS),
});

export type ExerciseInput = z.infer<typeof ExerciseInput>;