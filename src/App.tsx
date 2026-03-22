import { useState } from "react";
import { HomeScreen } from "./components/HomeScreen";
import { ResultScreen } from "./components/ResultScreen";
import { explainObject } from "./lib/api";
import type { HowItsMadeResult } from "./lib/api";
import "./App.css";

type Screen = "home" | "loading" | "result" | "error";

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [result, setResult] = useState<HowItsMadeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleExplain(object: string) {
    setScreen("loading");
    setError(null);
    try {
      const data = await explainObject(object);
      setResult(data);
      setScreen("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setScreen("error");
    }
  }

  function handleReset() {
    setScreen("home");
    setResult(null);
    setError(null);
  }

  return (
    <div className="app">
      {(screen === "home" || screen === "loading") && (
        <HomeScreen onExplain={handleExplain} loading={screen === "loading"} />
      )}
      {screen === "error" && (
        <div className="error-screen">
          <div className="error-card">
            <div className="error-icon">⚠️</div>
            <h2>Something went wrong</h2>
            <p className="error-msg">{error}</p>
            <button className="analyze-btn" onClick={handleReset}>
              Try Again
            </button>
          </div>
        </div>
      )}
      {screen === "result" && result !== null && (
        <ResultScreen result={result} onReset={handleReset} />
      )}
    </div>
  );
}
