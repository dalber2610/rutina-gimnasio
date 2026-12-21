import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openOperationLog } from '../../src/shared/operation-log.ts';

describe('OperationLog (H5.2)', () => {
  let tempDir: string | undefined;

  afterEach(async () => {
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true });
      tempDir = undefined;
    }
  });

  it('escribe líneas JSON en modo append y cierra el descriptor limpiamente', async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'op-log-'));
    const logPath = join(tempDir, 'operaciones.log');

    const log = await openOperationLog(logPath);
    await log.write({ action: 'create', entity: 'workout', id: 1 });
    await log.write({ action: 'delete', entity: 'progress', id: 7 });
    await log.close();

    // Llamar close() dos veces no debe lanzar error
    await expect(log.close()).resolves.toBeUndefined();

    // Escribir después de cerrar debe fallar
    await expect(log.write({ action: 'update', entity: 'workout', id: 1 })).rejects.toThrow();

    const content = await readFile(logPath, 'utf8');
    const lines = content.trim().split('\n');
    expect(lines).toHaveLength(2);

    const first = JSON.parse(lines[0] ?? '{}');
    const second = JSON.parse(lines[1] ?? '{}');

    expect(first).toMatchObject({ action: 'create', entity: 'workout', id: 1 });
    expect(typeof first.timestamp).toBe('string');
    expect(second).toMatchObject({ action: 'delete', entity: 'progress', id: 7 });
  });

  it('conserva registros previos al volver a abrir el archivo (append-only)', async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'op-log-'));
    const logPath = join(tempDir, 'operaciones.log');

    const firstSession = await openOperationLog(logPath);
    await firstSession.write({ action: 'create', entity: 'workout', id: 10 });
    await firstSession.close();

    const secondSession = await openOperationLog(logPath);
    await secondSession.write({ action: 'update', entity: 'workout', id: 10 });
    await secondSession.close();

    const content = await readFile(logPath, 'utf8');
    const lines = content.trim().split('\n');
    expect(lines).toHaveLength(2);
  });
});