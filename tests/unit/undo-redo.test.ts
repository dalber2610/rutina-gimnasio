import { describe, expect, it } from 'vitest';
import { UndoRedoHistory } from '../../src/shared/structures/undo-redo.ts';

describe('UndoRedoHistory (H3.2)', () => {
  it('empieza vacío sin poder deshacer ni rehacer', () => {
    const history = new UndoRedoHistory<string>();
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
    expect(history.undo()).toBeUndefined();
    expect(history.redo()).toBeUndefined();
  });

  it('undo devuelve acciones en orden LIFO y habilita redo', () => {
    const history = new UndoRedoHistory<string>();
    history.push('Agregar Press banca');
    history.push('Agregar Sentadilla');
    expect(history.undo()).toBe('Agregar Sentadilla')
    expect(history.canRedo()).toBe(true)
    expect(history.undo()).toBe('Agregar Press banca')
    expect(history.canUndo()).toBe(false);
    
 
  });

  it('redo vuelve a aplicar lo que se deshizo', () => {
    const history = new UndoRedoHistory<string>();
    history.push('Serie 1');
    history.undo();
    expect(history.redo()).toBe('Serie 1')
    expect(history.canUndo()).toBe(true)
    expect(history.canRedo()).toBe(false)
  });

  it('hacer push después de undo limpia el historial de rehacer', () => {
    const history = new UndoRedoHistory<string>();
    history.push('Acción 1');
    history.push('Acción 2');
    history.undo();
    history.push('Acción 3');
    expect(history.canRedo()).toBe(false)
    expect(history.redo()).toBeUndefined();
  });
});