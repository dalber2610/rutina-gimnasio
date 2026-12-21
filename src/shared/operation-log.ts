import { mkdir, open } from 'node:fs/promises';
import { dirname } from 'node:path';

export type OperationLogEntry = {
  action: string;
  entity: string;
  id?: number;
};

export type OperationLog = {
  write(entry: OperationLogEntry): Promise<void>;
  close(): Promise<void>;
};

export async function openOperationLog(filePath: string): Promise<OperationLog> {
  // Asegura que la carpeta destino (ej. data/) exista antes de abrir el archivo
  await mkdir(dirname(filePath), { recursive: true });

  // Abre el archivo UNA sola vez en modo 'a' (append: crea si no existe y siempre escribe al final)
  const handle = await open(filePath, 'a');
  console.info(`[operation-log] abierto ${filePath} (fd=${handle.fd})`);

  let closed = false;

  return {
    async write(entry: OperationLogEntry): Promise<void> {
      if (closed) {
        throw new Error('No se puede escribir en un OperationLog cerrado');
      }

      const line = `${JSON.stringify({
        timestamp: new Date().toISOString(),
        ...entry,
      })}\n`;

      await handle.write(line);
    },

    async close(): Promise<void> {
      if (closed) return;
      closed = true;
      await handle.close();
    },
  };
}