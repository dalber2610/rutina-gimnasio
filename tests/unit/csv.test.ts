import { describe, expect, it } from 'vitest';
import { exportToCsv, importFromCsv } from '../../src/shared/csv.ts';

type ExerciseRow = {
  name: string;
  muscleGroup: string;
  sets: number;
};

function parseExerciseRow(record: Record<string, string>): ExerciseRow {
  const name = record.name ?? '';
  const muscleGroup = record.muscleGroup ?? '';
  const sets = Number(record.sets);

  if (!name) {
    throw new Error('El nombre del ejercicio es obligatorio');
  }
  if (!muscleGroup) {
    throw new Error('El grupo muscular es obligatorio');
  }
  if (!Number.isInteger(sets) || sets <= 0) {
    throw new Error('Las series deben ser un entero positivo');
  }

  return { name, muscleGroup, sets };
}

describe('CSV Import/Export (H5.3)', () => {
  it('exporta registros a CSV escapando comas y comillas', () => {
    const data: ExerciseRow[] = [
      { name: 'Press banca, inclinado', muscleGroup: 'Pecho', sets: 4 },
      { name: 'Remo "Pendlay"', muscleGroup: 'Espalda', sets: 3 },
    ];

    const csv = exportToCsv(data, ['name', 'muscleGroup', 'sets']);
    const lines = csv.split('\n');

    expect(lines[0]).toBe('name,muscleGroup,sets');
    expect(lines[1]).toBe('"Press banca, inclinado",Pecho,4');
    expect(lines[2]).toBe('"Remo ""Pendlay""",Espalda,3');
  });

  it('importa CSV respetando campos entre comillas y saltos CRLF', () => {
    const csv = [
      'name,muscleGroup,sets',
      '"Press banca, inclinado",Pecho,4',
      '"Remo ""Pendlay""",Espalda,3',
    ].join('\r\n');

    const result = importFromCsv(csv, parseExerciseRow);

    expect(result.errors).toHaveLength(0);
    expect(result.rows).toEqual([
      { name: 'Press banca, inclinado', muscleGroup: 'Pecho', sets: 4 },
      { name: 'Remo "Pendlay"', muscleGroup: 'Espalda', sets: 3 },
    ]);
  });

  it('importa 1.000 filas y reporta errores línea por línea sin detener la carga', () => {
    const lines: string[] = ['name,muscleGroup,sets'];

    for (let i = 1; i <= 1000; i += 1) {
      if (i === 10) {
        // Línea 11: nombre vacío
        lines.push(',Pecho,4');
      } else if (i === 500) {
        // Línea 501: series inválidas
        lines.push('Sentadilla,Pierna,-2');
      } else if (i === 999) {
        // Línea 1000: columnas faltantes
        lines.push('Peso muerto,Espalda');
      } else {
        lines.push(`Ejercicio ${i},General,3`);
      }
    }

    const result = importFromCsv(lines.join('\n'), parseExerciseRow);

    expect(result.rows).toHaveLength(997);
    expect(result.errors).toHaveLength(3);
    expect(result.errors[0]?.line).toBe(11);
    expect(result.errors[1]?.line).toBe(501);
    expect(result.errors[2]?.line).toBe(1000);
  });
});