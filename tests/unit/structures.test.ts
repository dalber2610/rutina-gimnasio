// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { Queue } from '../../src/shared/structures/queue.ts';
import { HashTable } from '../../src/shared/structures/hash-table.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('Sentadilla');
    list.append('Peso muerto');
    list.prepend('Press banca');

    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['Press banca', 'Sentadilla', 'Peso muerto']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<string>();
    list.append('A');
    list.append('B');
    list.append('C');
    list.append('D');

    expect(list.removeAt(1)).toBe('B');
    expect(list.toArray()).toEqual(['A', 'C', 'D']);

    expect(list.removeAt(0)).toBe('A');
    expect(list.removeAt(1)).toBe('D');
    expect(list.toArray()).toEqual(['C']);
    expect(list.size).toBe(1);

    expect(list.removeAt(0)).toBe('C');
    expect(list.size).toBe(0);
    expect(list.removeAt(0)).toBeUndefined();
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<number>();
    expect(list.toArray()).toEqual([]);

    list.append(10);
    list.append(20);
    list.prepend(5);
    expect(list.toArray()).toEqual([5, 10, 20]);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    expect(queue.isEmpty()).toBe(true);
    expect(queue.dequeue()).toBeUndefined();

    queue.enqueue('Press banca');
    queue.enqueue('Sentadilla');
    queue.enqueue('Peso muerto');

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe('Press banca');
    expect(queue.dequeue()).toBe('Press banca');
    expect(queue.dequeue()).toBe('Sentadilla');
    expect(queue.dequeue()).toBe('Peso muerto');
    expect(queue.isEmpty()).toBe(true);
    expect(queue.dequeue()).toBeUndefined();
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;

    for (let i = 0; i < total; i += 1) {
      queue.enqueue(i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i += 1) {
      if (queue.dequeue() !== i) {
        throw new Error(`Se esperaba ${i}`);
      }
    }
    const elapsedMs = performance.now() - start;
    expect(queue.isEmpty()).toBe(true);
    expect(elapsedMs).toBeLessThan(200);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>();

    table.set('pecho', 'Press banca');
    table.set('pierna', 'Sentadilla');

    expect(table.size).toBe(2);
    expect(table.get('pecho')).toBe('Press banca');
    expect(table.has('pierna')).toBe(true);
    expect(table.has('espalda')).toBe(false);

    // Actualizar clave existente no aumenta size
    table.set('pecho', 'Press inclinado');
    expect(table.get('pecho')).toBe('Press inclinado');
    expect(table.size).toBe(2);

    // Eliminar clave
    expect(table.delete('pierna')).toBe(true);
    expect(table.delete('pierna')).toBe(false);
    expect(table.get('pierna')).toBeUndefined();
    expect(table.size).toBe(1);
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>(2);

    table.set('a', 1);
    table.set('b', 2);
    table.set('c', 3);
    table.set('d', 4);

    expect(table.size).toBe(4);
    expect(table.get('a')).toBe(1);
    expect(table.get('b')).toBe(2);
    expect(table.get('c')).toBe(3);
    expect(table.get('d')).toBe(4);
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>(4);

    table.set('k1', 10);
    table.set('k2', 20);
    table.set('k3', 30);
    table.set('k4', 40); // 4 / 4 = 1.0 > 0.75 -> dispara rehash

    expect(table.capacity).toBeGreaterThan(4);
    expect(table.size).toBe(4);
    expect(table.get('k1')).toBe(10);
    expect(table.get('k2')).toBe(20);
    expect(table.get('k3')).toBe(30);
    expect(table.get('k4')).toBe(40);
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    const total = 10_000;

    for (let i = 0; i < total; i += 1) {
      table.set(`key-${i}`, i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i += 1) {
      if (table.get(`key-${i}`) !== i) {
        throw new Error(`Valor inesperado para key-${i}`);
      }
    }
    const elapsedMs = performance.now() - start;

    expect(elapsedMs).toBeLessThan(100);
  });
});