// Rutas HTTP de la entidad principal "exercises".
// GET    /api/exercises      200 lista
// GET    /api/exercises/:id  200 un ejercicio · 404 si no existe
// POST   /api/exercises      201 creado       · 400 si los datos no son válidos
// PUT    /api/exercises/:id  200 editado      · 400 · 404
// DELETE /api/exercises/:id  204 sin contenido · 404
import { Router } from 'express';
import { z } from 'zod';
import { ExerciseInput } from './exercise.model.ts';
import type { ExerciseRepository } from './exercise.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createExerciseRouter(exercises: ExerciseRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await exercises.list());
  });

  router.get('/:id', async (req, res) => {
    const exercise = await exercises.findById(IdParam.parse(req.params.id));
    if (!exercise) {
      res.status(404).json({ error: 'Ejercicio no encontrado' });
      return;
    }
    res.json(exercise);
  });

  router.post('/', async (req, res) => {
    const input = ExerciseInput.parse(req.body);
    res.status(201).json(await exercises.create(input));
  });

  router.put('/:id', async (req, res) => {
    const exercise = await exercises.update(
      IdParam.parse(req.params.id),
      ExerciseInput.parse(req.body),
    );
    if (!exercise) {
      res.status(404).json({ error: 'Ejercicio no encontrado' });
      return;
    }
    res.json(exercise);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await exercises.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}