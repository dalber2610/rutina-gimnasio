// Datos de prueba para Rutina Gimnasio (historia H10.3). Ejecuta: npm run seed
//
// Inserta 20 ejercicios, 5 rutinas, sus relaciones M:N, 500 sesiones y
// 10.000 series (workout_sets) usando generate_series de PostgreSQL.
// El script es reproducible: limpia las tablas y deja siempre los mismos datos.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_WORKOUTS = 500;
const SETS_PER_WORKOUT = 20; // 4 ejercicios x 5 series = 20 series por sesión
const TOTAL_SETS = TOTAL_WORKOUTS * SETS_PER_WORKOUT; // 10.000 registros

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(
    'TRUNCATE workout_sets, workouts, routine_exercises, routines, exercises RESTART IDENTITY CASCADE',
  );

  // 1. Catálogo base de 20 ejercicios
  await client.query(`
    INSERT INTO exercises (name, muscle_group, equipment) VALUES
      ('Press de banca con barra', 'pecho', 'barra'),
      ('Press inclinado con mancuernas', 'pecho', 'mancuernas'),
      ('Aperturas en polea', 'pecho', 'polea'),
      ('Dominadas', 'espalda', 'peso_corporal'),
      ('Remo con barra', 'espalda', 'barra'),
      ('Jalón al pecho en polea', 'espalda', 'polea'),
      ('Sentadilla trasera con barra', 'piernas', 'barra'),
      ('Prensa de piernas', 'piernas', 'maquina'),
      ('Peso muerto rumano', 'piernas', 'barra'),
      ('Zancadas con mancuernas', 'piernas', 'mancuernas'),
      ('Press militar con barra', 'hombros', 'barra'),
      ('Elevaciones laterales con mancuernas', 'hombros', 'mancuernas'),
      ('Face pull en polea', 'hombros', 'polea'),
      ('Curl de bíceps con barra', 'brazos', 'barra'),
      ('Curl martillo con mancuernas', 'brazos', 'mancuernas'),
      ('Extensión de tríceps en polea', 'brazos', 'polea'),
      ('Fondos en paralelas', 'brazos', 'peso_corporal'),
      ('Plancha abdominal', 'core', 'peso_corporal'),
      ('Crunch en polea', 'core', 'polea'),
      ('Swing con kettlebell', 'cuerpo_completo', 'kettlebell')
  `);

  // 2. 5 plantillas de rutinas
  await client.query(`
    INSERT INTO routines (name, notes) VALUES
      ('Empuje A', 'Enfoque en pecho, hombros y tríceps'),
      ('Tirón A', 'Enfoque en espalda y bíceps'),
      ('Piernas A', 'Enfoque en cuádriceps e isquiotibiales'),
      ('Torso completo', 'Sesión balanceada de tren superior'),
      ('Cuerpo completo', 'Rutina general de fuerza 3 días')
  `);

  // 3. Relación muchos a muchos (routine_exercises)
  await client.query(`
    INSERT INTO routine_exercises (routine_id, exercise_id, position, target_sets, target_reps, default_rest_seconds) VALUES
      (1, 1, 1, 4, 8, 120),
      (1, 2, 2, 3, 10, 90),
      (1, 11, 3, 3, 8, 90),
      (1, 16, 4, 3, 12, 60),
      (2, 4, 1, 4, 8, 120),
      (2, 5, 2, 4, 8, 120),
      (2, 6, 3, 3, 10, 90),
      (2, 14, 4, 3, 12, 60),
      (3, 7, 1, 4, 6, 150),
      (3, 8, 2, 3, 10, 120),
      (3, 9, 3, 3, 8, 120),
      (3, 10, 4, 3, 12, 90),
      (4, 1, 1, 3, 8, 120),
      (4, 5, 2, 3, 8, 120),
      (4, 12, 3, 3, 15, 60),
      (4, 15, 4, 3, 12, 60),
      (5, 7, 1, 3, 8, 120),
      (5, 1, 2, 3, 8, 120),
      (5, 4, 3, 3, 8, 90),
      (5, 20, 4, 3, 15, 60)
  `);

  // 4. 500 sesiones de entrenamiento históricas
  await client.query(
    `INSERT INTO workouts (routine_id, name, started_at, finished_at)
     SELECT
       ((w - 1) % 5) + 1,
       'Sesión de entrenamiento #' || w,
       now() - (($1::int - w) || ' days')::interval,
       now() - (($1::int - w) || ' days')::interval + interval '65 minutes'
     FROM generate_series(1, $1::int) AS w`,
    [TOTAL_WORKOUTS],
  );

  // 5. 10.000 series registradas (20 por cada una de las 500 sesiones)
  await client.query(
    `INSERT INTO workout_sets (workout_id, exercise_id, set_number, weight_kg, reps, completed, completed_at)
     SELECT
       ((n - 1) / 20) + 1 AS workout_id,
       (((((n - 1) / 20) * 4 + (((n - 1) % 20) / 5)) % 20) + 1) AS exercise_id,
       (((n - 1) % 5) + 1) AS set_number,
       ROUND((20 + (((n - 1) / 20) * 0.15) + ((n % 5) * 2.5))::numeric, 2) AS weight_kg,
       6 + (n % 7) AS reps,
       true AS completed,
       now() - (($2::int - (((n - 1) / 20) + 1)) || ' days')::interval + (((n % 20) * 3) || ' minutes')::interval AS completed_at
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_SETS, TOTAL_WORKOUTS],
  );

  await client.query('COMMIT');
  console.log(
    `Listo: 20 ejercicios, 5 rutinas, ${TOTAL_WORKOUTS} sesiones y ${TOTAL_SETS.toLocaleString('es-VE')} series insertadas.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}