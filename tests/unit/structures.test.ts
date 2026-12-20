// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { Queue } from '../../src/shared/structures/queue.ts';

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
  it.todo('set y get guardan y recuperan por clave');
  it.todo('resuelve colisiones sin perder datos');
  it.todo('crece (rehash) al superar el factor de carga');
  it.todo('busca en tiempo constante promedio con 10.000 claves');
});