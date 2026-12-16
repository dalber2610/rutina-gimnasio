import { Stack } from './stack.ts';

export class UndoRedoHistory<T> {
  #undoStack = new Stack<T>();
  #redoStack = new Stack<T>();

  push(action: T): void {
     this.#undoStack.push(action);
     this.#redoStack.clear();
  }

  undo(): T | undefined {
    const action = this.#undoStack.pop(); 
     if (action === undefined) return undefined;
    this.#redoStack.push(action);
     return action;
  }

  redo(): T | undefined {
    const action = this.#redoStack.pop(); 
     if (action === undefined) return undefined;
    this.#undoStack.push(action);
     return action;
  }

  canUndo(): boolean {
    return !this.#undoStack.isEmpty();
  }

  canRedo(): boolean {
    return !this.#redoStack.isEmpty();
  }
}