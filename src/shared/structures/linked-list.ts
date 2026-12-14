// Nodo interno de la lista: guarda el valor y las referencias a ambos vecinos.
interface ListNode<T> {
  value: T;
  prev: ListNode<T> | null;
  next: ListNode<T> | null;
}

export class DoublyLinkedList<T> {
  private head: ListNode<T> | null = null;
  private tail: ListNode<T> | null = null;
  private count = 0;

  get size(): number {
    return this.count;
  }

  // Agrega un elemento al final en O(1) usando el puntero tail.
  append(value: T): void {
    const node: ListNode<T> = { value, prev: this.tail, next: null };

    if (!this.tail) {
      // Lista vacía: el nuevo nodo es tanto el primero como el último.
      this.head = node;
      this.tail = node;
    } else {
      // Lista con elementos: el antiguo tail apunta hacia adelante al nuevo nodo.
      this.tail.next = node;
      this.tail = node;
    }

    this.count += 1;
  }

  // Agrega un elemento al inicio en O(1) usando el puntero head.
  prepend(value: T): void {
    const node: ListNode<T> = { value, prev: null, next: this.head };

    if (!this.head) {
      // Lista vacía: head y tail apuntan al mismo nodo.
      this.head = node;
      this.tail = node;
    } else {
      // Lista con elementos: el antiguo head apunta hacia atrás al nuevo nodo.
      this.head.prev = node;
      this.head = node;
    }

    this.count += 1;
  }

  // Elimina el nodo en `index`, reconecta sus vecinos y devuelve su valor (O(n)).
  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.count) {
      return undefined;
    }

    const target = this.getNodeAt(index);
    if (!target) {
      return undefined;
    }

    // Caso 1: reconectar el vecino anterior (o mover head si borramos el primero).
    if (target.prev) {
      target.prev.next = target.next;
    } else {
      this.head = target.next;
    }

    // Caso 2: reconectar el vecino siguiente (o mover tail si borramos el último).
    if (target.next) {
      target.next.prev = target.prev;
    } else {
      this.tail = target.prev;
    }

    // Limpiar referencias del nodo eliminado para facilitar la recolección de basura.
    target.prev = null;
    target.next = null;
    this.count -= 1;

    return target.value;
  }

  // Recorre de inicio (head) a fin (tail) devolviendo los valores en un arreglo (O(n)).
  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;

    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }

    return result;
  }

  // Busca el nodo por posición arrancando desde el extremo más cercano.
  private getNodeAt(index: number): ListNode<T> | null {
    if (index < this.count / 2) {
      let current = this.head;
      for (let i = 0; i < index && current !== null; i += 1) {
        current = current.next;
      }
      return current;
    }

    let current = this.tail;
    for (let i = this.count - 1; i > index && current !== null; i -= 1) {
      current = current.prev;
    }
    return current;
  }
}