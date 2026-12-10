import "./App.css";
import { StackVisualizer } from "./components/stack/StackVisualizer";

// App é um "componente": uma função que retorna um pedaço de interface (JSX).
function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Simulador brabo de estruturas de dados</h1>
      </header>

      <main className="app-main">
        {/* Por enquanto só a pilha. Fila, lista ligada e árvore binária entram nas próximas etapas. */}
        <StackVisualizer />
      </main>
    </div>
  );
}

export default App;
