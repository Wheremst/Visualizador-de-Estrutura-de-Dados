import { useEffect, useRef, useState, type FormEvent } from "react";
import { Stack } from "../../structures/Stack";
import { StackView } from "./StackView";
import "./StackVisualizer.css";

// Cada elemento visual da pilha tem um id único (para o React) e o valor em si.
export interface StackItem {
  id: number;
  value: number;
}

type LogKind = "success" | "error" | "info";

interface LogEntry {
  id: number;
  text: string;
  kind: LogKind;
}

const CAPACITY = 8;
const MIN_VALUE = -999;
const MAX_VALUE = 999;
const MAX_LOG_ENTRIES = 6;
// Precisa bater com a duração das animações em StackVisualizer.css
const POP_ANIMATION_MS = 300;
const PEEK_HIGHLIGHT_MS = 1000;

/**
 * Componente "inteligente" (container): guarda o ESTADO e trata as AÇÕES do usuário.
 * O desenho da pilha em si é delegado ao <StackView />.
 */
export function StackVisualizer() {
  // ---------- Estado ----------
  // useState(() => ...) cria a pilha só na primeira renderização (inicialização preguiçosa).
  const [stack, setStack] = useState(() => new Stack<StackItem>(CAPACITY));
  const [inputValue, setInputValue] = useState("");
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);

  // ---------- Refs (valores que persistem, mas NÃO causam re-renderização) ----------
  const nextItemId = useRef(0);
  const nextLogId = useRef(0);
  // Set (e não array) porque o modificamos no próprio objeto com add/delete:
  // assim a função de limpeza abaixo sempre enxerga o conjunto atualizado.
  const pendingTimeouts = useRef(new Set<number>());

  // Quando o componente sai da tela, cancela os timers pendentes.
  useEffect(() => {
    const timeouts = pendingTimeouts.current;
    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      timeouts.clear();
    };
  }, []);

  // ---------- Funções auxiliares ----------
  function schedule(callback: () => void, delayMs: number) {
    const id = window.setTimeout(() => {
      pendingTimeouts.current.delete(id);
      callback();
    }, delayMs);
    pendingTimeouts.current.add(id);
  }

  function addLog(text: string, kind: LogKind) {
    const entry: LogEntry = { id: nextLogId.current++, text, kind };
    // Mais recente primeiro; mantém só as últimas MAX_LOG_ENTRIES.
    setLog((previous) => [entry, ...previous].slice(0, MAX_LOG_ENTRIES));
  }

  // Valor DERIVADO do estado: não precisa de useState próprio.
  const isAnimating = removingId !== null;

  // ---------- Ações ----------
  function handlePush(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // impede o formulário de recarregar a página

    const trimmed = inputValue.trim();
    if (trimmed === "") {
      addLog("Digite um valor para empilhar.", "error");
      return;
    }

    const value = Number(trimmed);
    if (!Number.isInteger(value) || value < MIN_VALUE || value > MAX_VALUE) {
      addLog(`Use um número inteiro entre ${MIN_VALUE} e ${MAX_VALUE}.`, "error");
      return;
    }

    if (stack.isFull()) {
      addLog(`push(${value}) falhou: stack overflow (capacidade ${stack.capacity}).`, "error");
      return;
    }

    setStack(stack.push({ id: nextItemId.current++, value }));
    addLog(`push(${value}) → ${value} é o novo topo.`, "success");
    setInputValue("");
  }

  function handlePop() {
    const top = stack.peek();
    if (top === undefined) {
      addLog("pop() falhou: stack underflow (pilha vazia).", "error");
      return;
    }

    // 1) Marca o item para tocar a animação de saída...
    setRemovingId(top.id);
    addLog(`pop() → removeu ${top.value}.`, "success");

    // 2) ...e só remove de verdade quando a animação terminar.
    schedule(() => {
      setStack((current) => current.pop().stack);
      setRemovingId(null);
    }, POP_ANIMATION_MS);
  }

  function handlePeek() {
    const top = stack.peek();
    if (top === undefined) {
      addLog("peek() → pilha vazia, não há topo.", "info");
      return;
    }

    setHighlightedId(top.id);
    addLog(`peek() → o topo é ${top.value}.`, "info");
    schedule(() => setHighlightedId(null), PEEK_HIGHLIGHT_MS);
  }

  function handleClear() {
    if (stack.isEmpty()) {
      addLog("A pilha já está vazia.", "info");
      return;
    }
    setStack(stack.clear());
    setHighlightedId(null);
    addLog("clear() → pilha esvaziada.", "success");
  }

  // ---------- Interface ----------
  return (
    <section className="stack-visualizer">
      <h2>Pilha (Stack)</h2>
      <p className="stack-description">
        LIFO: <strong>Last In, First Out</strong>. O último elemento a entrar é o primeiro a sair.
        Só é possível mexer no <strong>topo</strong>.
      </p>

      {/* Usar <form> faz a tecla Enter disparar o push automaticamente */}
      <form className="stack-controls" onSubmit={handlePush}>
        <input
          type="number"
          placeholder="Valor"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          disabled={isAnimating}
          aria-label="Valor para empilhar"
        />
        <button type="submit" disabled={isAnimating}>
          Push
        </button>
        <button type="button" onClick={handlePop} disabled={isAnimating}>
          Pop
        </button>
        <button type="button" onClick={handlePeek} disabled={isAnimating}>
          Peek
        </button>
        <button type="button" className="secondary" onClick={handleClear} disabled={isAnimating}>
          Limpar
        </button>
      </form>

      <div className="stack-body">
        <StackView
          items={stack.toArray()}
          capacity={stack.capacity}
          removingId={removingId}
          highlightedId={highlightedId}
        />

        <aside className="stack-log">
          <h3>Operações</h3>
          {log.length === 0 ? (
            <p className="stack-log-empty">Nenhuma operação ainda.</p>
          ) : (
            <ul>
              {log.map((entry) => (
                <li key={entry.id} className={`log-${entry.kind}`}>
                  {entry.text}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}
