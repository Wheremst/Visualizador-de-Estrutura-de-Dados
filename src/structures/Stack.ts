/**
 * Erro lançado ao tentar empilhar em uma pilha cheia ("stack overflow").
 */
export class StackOverflowError extends Error {
  constructor(capacity: number) {
    super(`Stack overflow: a pilha já tem ${capacity} elementos (capacidade máxima).`);
    this.name = "StackOverflowError";
  }
}

/**
 * Erro lançado ao tentar desempilhar de uma pilha vazia ("stack underflow").
 */
export class StackUnderflowError extends Error {
  constructor() {
    super("Stack underflow: não há elementos para remover.");
    this.name = "StackUnderflowError";
  }
}

/**
 * Pilha (Stack) genérica e IMUTÁVEL.
 *
 * - Genérica: o <T> permite guardar qualquer tipo (Stack<number>, Stack<string>...).
 * - Imutável: nenhuma operação altera a pilha atual. Operações que "modificam"
 *   (push, pop, clear) devolvem uma NOVA pilha. Isso combina com o React, que
 *   só re-renderiza quando o estado passa a apontar para um objeto novo.
 *
 * Este arquivo não sabe nada de React: é TypeScript puro, só a lógica da estrutura.
 */
export class Stack<T> {
  // O topo da pilha é sempre o ÚLTIMO elemento do array.
  private readonly items: readonly T[];
  readonly capacity: number;

  constructor(capacity: number = Infinity, items: readonly T[] = []) {
    if (capacity < 0) {
      throw new RangeError("A capacidade não pode ser negativa.");
    }
    this.capacity = capacity;
    this.items = items;
  }

  /** Empilha um valor no topo. Retorna uma nova pilha. */
  push(value: T): Stack<T> {
    if (this.isFull()) {
      throw new StackOverflowError(this.capacity);
    }
    return new Stack(this.capacity, [...this.items, value]);
  }

  /** Desempilha o valor do topo. Retorna a nova pilha E o valor removido. */
  pop(): { stack: Stack<T>; value: T } {
    if (this.isEmpty()) {
      throw new StackUnderflowError();
    }
    const value = this.items[this.items.length - 1];
    const stack = new Stack(this.capacity, this.items.slice(0, -1));
    return { stack, value };
  }

  /** Consulta o topo SEM remover. Retorna undefined se a pilha estiver vazia. */
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  /** Retorna uma pilha vazia com a mesma capacidade. */
  clear(): Stack<T> {
    return new Stack<T>(this.capacity);
  }

  size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  isFull(): boolean {
    return this.items.length >= this.capacity;
  }

  /** Cópia somente leitura dos elementos, da BASE (índice 0) até o TOPO. */
  toArray(): readonly T[] {
    return this.items;
  }
}
