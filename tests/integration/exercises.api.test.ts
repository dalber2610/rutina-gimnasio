// Prueba de integración: API /api/exercises contra PostgreSQL real (base app_test).
// Requisito: docker compose up -d
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
  await pool.query('TRUNCATE exercises RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/exercises', () => {
  it('crea un ejercicio, lo devuelve en la lista y permite consultarlo por id', async () => {
    const created = await request(app).post('/api/exercises').send({
      name: 'Press de banca',
      muscleGroup: 'pecho',
      equipment: 'barra',
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      name: 'Press de banca',
      muscleGroup: 'pecho',
      equipment: 'barra',
    });

    const list = await request(app).get('/api/exercises');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const one = await request(app).get('/api/exercises/1');
    expect(one.status).toBe(200);
    expect(one.body.name).toBe('Press de banca');
  });

  it('rechaza datos inválidos con 400', async () => {
    const res = await request(app).post('/api/exercises').send({
      name: ' ',
      muscleGroup: 'invalido',
      equipment: 'barra',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('edita un ejercicio existente', async () => {
    await request(app).post('/api/exercises').send({
      name: 'Sentadilla',
      muscleGroup: 'piernas',
      equipment: 'barra',
    });

    const res = await request(app).put('/api/exercises/1').send({
      name: 'Sentadilla frontal',
      muscleGroup: 'piernas',
      equipment: 'barra',
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Sentadilla frontal', muscleGroup: 'piernas' });
  });

  it('elimina un ejercicio y luego responde 404', async () => {
    await request(app).post('/api/exercises').send({
      name: 'Dominadas',
      muscleGroup: 'espalda',
      equipment: 'peso_corporal',
    });

    expect((await request(app).delete('/api/exercises/1')).status).toBe(204);
    expect((await request(app).get('/api/exercises/1')).status).toBe(404);
  });

  it('no permite inyección SQL en el nombre: se guarda como texto', async () => {
    const malicious = "x'); DROP TABLE exercises; --";
    const res = await request(app).post('/api/exercises').send({
      name: malicious,
      muscleGroup: 'core',
      equipment: 'otro',
    });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe(malicious);
    expect((await request(app).get('/api/exercises')).body).toHaveLength(1);
  });
});