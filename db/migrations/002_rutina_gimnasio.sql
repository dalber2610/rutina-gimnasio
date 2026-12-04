-- Migración 002 · Modelo de datos de Rutina Gimnasio (H10.2)
-- 5 tablas relacionales con relación muchos a muchos (routines <-> exercises vía routine_exercises).

CREATE TABLE exercises (
  id           integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name         text        NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 2 AND 100),
  muscle_group text        NOT NULL CHECK (muscle_group IN (
                             'pecho', 'espalda', 'piernas', 'hombros', 'brazos', 'core', 'cuerpo_completo'
                           )),
  equipment    text        NOT NULL CHECK (equipment IN (
                             'barra', 'mancuernas', 'maquina', 'polea', 'peso_corporal', 'kettlebell', 'banda', 'otro'
                           )),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE routines (
  id         integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text        NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 2 AND 100),
  notes      text        NOT NULL DEFAULT '' CHECK (char_length(notes) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE routine_exercises (
  id                   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  routine_id           integer NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
  exercise_id          integer NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  position             integer NOT NULL CHECK (position >= 1),
  target_sets          integer NOT NULL DEFAULT 3 CHECK (target_sets BETWEEN 1 AND 30),
  target_reps          integer NOT NULL DEFAULT 10 CHECK (target_reps BETWEEN 1 AND 200),
  default_rest_seconds integer NOT NULL DEFAULT 90 CHECK (default_rest_seconds BETWEEN 10 AND 600),
  UNIQUE (routine_id, exercise_id),
  UNIQUE (routine_id, position)
);

CREATE TABLE workouts (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  routine_id  integer     REFERENCES routines(id) ON DELETE SET NULL,
  name        text        NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz CHECK (finished_at IS NULL OR finished_at >= started_at)
);

CREATE TABLE workout_sets (
  id           integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  workout_id   integer       NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  exercise_id  integer       NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
  set_number   integer       NOT NULL CHECK (set_number >= 1),
  weight_kg    numeric(6, 2) NOT NULL DEFAULT 0 CHECK (weight_kg >= 0 AND weight_kg <= 1000),
  reps         integer       NOT NULL CHECK (reps BETWEEN 1 AND 500),
  completed    boolean       NOT NULL DEFAULT false,
  completed_at timestamptz,
  UNIQUE (workout_id, exercise_id, set_number)
);

-- Índices para acelerar consultas de historial y gráficos de progreso con 10.000+ registros
CREATE INDEX idx_workout_sets_exercise_completed ON workout_sets (exercise_id, completed_at DESC);
CREATE INDEX idx_workouts_started_at ON workouts (started_at DESC);