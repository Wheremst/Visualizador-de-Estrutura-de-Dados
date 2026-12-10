import type { StackItem } from "./StackVisualizer";

// "Props" são os parâmetros que um componente recebe de quem o usa.
interface StackViewProps {
  items: readonly StackItem[];
  capacity: number;
  removingId: number | null; // id do item que está animando a saída (pop)
  highlightedId: number | null; // id do item destacado (peek)
}

/**
 * Componente "burro" (apresentacional): só DESENHA a pilha que recebe.
 * Não guarda estado nem decide nada; quem decide é o StackVisualizer.
 */
export function StackView({ items, capacity, removingId, highlightedId }: StackViewProps) {
  const topIndex = items.length - 1;

  return (
    <div className="stack-view">
      {/* A altura do "copo" depende da capacidade, para o usuário ver quanto espaço sobra */}
      <div
        className="stack-container"
        style={{ height: `calc(${capacity} * var(--stack-slot) + 1rem)` }}
      >
        {items.length === 0 && <p className="stack-empty">Pilha vazia</p>}

        {items.map((item, index) => {
          const classes = ["stack-item"];
          if (index === topIndex) classes.push("is-top");
          if (item.id === removingId) classes.push("is-removing");
          if (item.id === highlightedId) classes.push("is-highlighted");

          return (
            // key: identifica o item entre renderizações. Usamos o id (estável),
            // e não o índice, para o React não "reaproveitar" o elemento errado.
            <div key={item.id} className={classes.join(" ")}>
              <span className="stack-item-value">{item.value}</span>
              {index === topIndex && <span className="stack-top-label">← topo</span>}
            </div>
          );
        })}
      </div>

      <p className="stack-size">
        Tamanho: {items.length} / {capacity}
      </p>
    </div>
  );
}
