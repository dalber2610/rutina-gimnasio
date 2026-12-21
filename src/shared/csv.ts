export type CsvRowError = {
  line: number;
  message: string;
  raw: string;
};

export type CsvImportResult<T> = {
  rows: T[];
  errors: CsvRowError[];
};

export type CsvRowParser<T> = (record: Record<string, string>, line: number) => T;

function escapeCsvField(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function exportToCsv<T extends Record<string, unknown>>(
  rows: readonly T[],
  headers?: readonly (keyof T & string)[],
): string {
  const columns =
    headers ?? (rows[0] ? (Object.keys(rows[0]) as (keyof T & string)[]) : []);

  if (columns.length === 0) {
    return '';
  }

  const headerLine = columns.map((col) => escapeCsvField(col)).join(',');
  const dataLines = rows.map((row) =>
    columns.map((col) => escapeCsvField(row[col])).join(','),
  );

  return [headerLine, ...dataLines].join('\n');
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i] ?? '';

    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      fields.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  if (inQuotes) {
    throw new Error('Comillas sin cerrar en la fila');
  }

  fields.push(current.trim());
  return fields;
}

export function importFromCsv<T>(
  csvContent: string,
  parseRow: CsvRowParser<T>,
): CsvImportResult<T> {
  const rows: T[] = [];
  const errors: CsvRowError[] = [];

  const normalized = csvContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');

  const headerLine = lines[0]?.trim();
  if (!headerLine) {
    return { rows, errors };
  }

  const headers = parseCsvLine(headerLine);

  for (let i = 1; i < lines.length; i += 1) {
    const raw = lines[i] ?? '';
    const lineNumber = i + 1; // Línea 1 es el encabezado

    if (raw.trim() === '') {
      continue;
    }

    try {
      const values = parseCsvLine(raw);

      if (values.length !== headers.length) {
        errors.push({
          line: lineNumber,
          message: `Se esperaban ${headers.length} columnas y se recibieron ${values.length}`,
          raw,
        });
        continue;
      }

      const record: Record<string, string> = {};
      for (let col = 0; col < headers.length; col += 1) {
        const key = headers[col];
        if (key !== undefined) {
          record[key] = values[col] ?? '';
        }
      }

      rows.push(parseRow(record, lineNumber));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al procesar la fila';
      errors.push({ line: lineNumber, message, raw });
    }
  }

  return { rows, errors };
}