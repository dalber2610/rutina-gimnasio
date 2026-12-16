// Pantalla de la funcionalidad "tareas": TypeScript + DOM, sin framework.
// src/app/web/main.ts la arranca con startTaskView().
import { taskApi } from './task.api.ts';
import type { Task } from './task.model.ts';
import { UndoRedoHistory } from '../shared/structures/undo-redo.ts';

type HistoryAction =
  | { type: 'create'; task: Task }
  | { type: 'delete'; task: Task }
  | { type: 'toggle'; task: Task };

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startTaskView(): void {
  const form = byId<HTMLFormElement>('task-form');
  const titleInput = byId<HTMLInputElement>('task-title');
  const formError = byId<HTMLParagraphElement>('form-error');
  const list = byId<HTMLUListElement>('task-list');
  const count = byId<HTMLSpanElement>('task-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');

  let tasks: Task[] = [];
  const history = new UndoRedoHistory<HistoryAction>();
  function render(): void {
    list.replaceChildren(
      ...tasks.map((task) => {
        const item = document.createElement('li');
        item.className = task.done ? 'task done' : 'task';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        checkbox.id = `task-${task.id}`;
        checkbox.addEventListener('change', () => void toggle(task));

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = task.title; // textContent, nunca innerHTML: evita XSS (H11.3)

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar ${task.title}`);
        remove.addEventListener('click', () => void removeTask(task));

        item.append(checkbox, label, remove);
        return item;
      }),
    );
    count.textContent = `(${tasks.length})`;
    emptyState.hidden = tasks.length > 0;
  }

  async function load(): Promise<void> {
    tasks = await taskApi.list();
    render();
  }

  async function toggle(task: Task): Promise<void> {
    const updated = await taskApi.update(task.id, { title: task.title, done: !task.done });
    tasks = tasks.map((t) => (t.id === updated.id ? updated : t));
    history.push({ type: 'toggle', task: updated });
    render();
  }

  async function removeTask(task: Task): Promise<void> {
    await taskApi.remove(task.id);
    tasks = tasks.filter((t) => t.id !== task.id);
    history.push({ type: 'delete', task });
    render();
  }
async function handleUndo(): Promise<void> {
    const action = history.undo();
    if (!action) return;

    if (action.type === 'create') {
      await taskApi.remove(action.task.id);
      tasks = tasks.filter((t) => t.id !== action.task.id);
    } else if (action.type === 'delete') {
      const recreated = await taskApi.create({
        title: action.task.title,
        done: action.task.done,
      });
      action.task = recreated;
      tasks = [recreated, ...tasks];
    } else if (action.type === 'toggle') {
      const reverted = await taskApi.update(action.task.id, {
        title: action.task.title,
        done: !action.task.done,
      });
      action.task = reverted;
      tasks = tasks.map((t) => (t.id === reverted.id ? reverted : t));
    }
    render();
  }

  async function handleRedo(): Promise<void> {
    const action = history.redo();
    if (!action) return;

    if (action.type === 'create') {
      const recreated = await taskApi.create({
        title: action.task.title,
        done: action.task.done,
      });
      action.task = recreated;
      tasks = [recreated, ...tasks];
    } else if (action.type === 'delete') {
      await taskApi.remove(action.task.id);
      tasks = tasks.filter((t) => t.id !== action.task.id);
    } else if (action.type === 'toggle') {
      const reapplied = await taskApi.update(action.task.id, {
        title: action.task.title,
        done: !action.task.done,
      });
      action.task = reapplied;
      tasks = tasks.map((t) => (t.id === reapplied.id ? reapplied : t));
    }
    render();
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';
    try {
      const created = await taskApi.create({ title: titleInput.value, done: false });
      tasks = [created, ...tasks];
      history.push({ type: 'create', task: created });
      titleInput.value = '';
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
    }
  });
 window.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }
    const isModifier = event.ctrlKey || event.metaKey;
    if (!isModifier) return;

    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) {
      event.preventDefault();
      void handleUndo();
    } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
      event.preventDefault();
      void handleRedo();
    }
  });
  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
