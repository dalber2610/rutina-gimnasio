// Repositorio: el ÚNICO lugar donde se escribe SQL para la entidad "exercises".
// Toda consulta es parametrizada ($1, $2...) para prevenir inyección SQL.
import type { Pool } from '../shared/db.ts';
import type { Equipment, Exercise, ExerciseInput, MuscleGroup } from './exercise.model.ts';

type ExerciseRow = {
  id: number;
  name: string;
  muscle_group: MuscleGroup;
  equipment: Equipment;
  created_at: Date;
};

const COLUMNS = 'id, name, muscle_group, equipment, created_at';

function toExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    name: row.name,
    muscleGroup: row.muscle_group,
    equipment: row.equipment,
    createdAt: row.created_at.toISOString(),
  };
}

export function createExerciseRepository(pool: Pool) {
  return {
    async list(): Promise<Exercise[]> {
      const { rows } = await pool.query<ExerciseRow>(
        `SELECT ${COLUMNS} FROM exercises ORDER BY name ASC, id ASC LIMIT 500`,
      );
      return rows.map(toExercise);
    },

    async findById(id: number): Promise<Exercise | null> {
      const { rows } = await pool.query<ExerciseRow>(
        `SELECT ${COLUMNS} FROM exercises WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toExercise(row) : null;
    },

    async create(input: ExerciseInput): Promise<Exercise> {
      const { rows } = await pool.query<ExerciseRow>(
        `INSERT INTO exercises (name, muscle_group, equipment)
         VALUES ($1, $2, $3)
         RETURNING ${COLUMNS}`,
        [input.name, input.muscleGroup, input.equipment],
      );
      return toExercise(rows[0]!);
    },

    async update(id: number, input: ExerciseInput): Promise<Exercise | null> {
      const { rows } = await pool.query<ExerciseRow>(
        `UPDATE exercises
         SET name = $2, muscle_group = $3, equipment = $4
         WHERE id = $1
         RETURNING ${COLUMNS}`,
        [id, input.name, input.muscleGroup, input.equipment],
      );
      const row = rows[0];
      return row ? toExercise(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM exercises WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type ExerciseRepository = ReturnType<typeof createExerciseRepository>;