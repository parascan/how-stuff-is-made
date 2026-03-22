import { useState } from "react";

interface Props {
  onExplain: (object: string) => void;
  loading: boolean;
}

const EXAMPLES = [
  { label: "Chocolate bar", icon: "🍫" },
  { label: "Blue jeans", icon: "👖" },
  { label: "Glass bottle", icon: "🍾" },
  { label: "Pencil", icon: "✏️" },
  { label: "Sneakers", icon: "👟" },
  { label: "Paper", icon: "📄" },
];

export function HomeScreen({ onExplain, loading }: Props) {
  const [text, setText] = useState("");

  function handleExample(label: string) {
    setText(label);
  }

  function handleSubmit() {
    if (!text.trim()) return;
    onExplain(text.trim());
  }

  const canSubmit = text.trim().length > 0 && !loading;

  return (
    <div className="home-screen">
      <div className="hero">
        <img src="/icon.svg" className="hero-icon" alt="" />
        <h1>How Stuff is Made</h1>
        <p className="subtitle">
          Type any everyday object and get a step-by-step breakdown of exactly how it's made.
        </p>
      </div>

      <div className="examples-section">
        <h2>Quick examples</h2>
        <div className="examples-grid">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              className={`example-btn${text === ex.label ? " active" : ""}`}
              onClick={() => handleExample(ex.label)}
              disabled={loading}
            >
              <span className="example-icon">{ex.icon}</span>
              <span className="example-label">{ex.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="input-section">
        <textarea
          className="part-input"
          placeholder="Or type any object... (e.g. 'pencil', 'glass bottle', 'chocolate')"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          disabled={loading}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
      </div>

      <button
        className="analyze-btn"
        onClick={handleSubmit}
        disabled={!canSubmit}
      >
        {loading ? (
          <span className="loading-row">
            <span className="spinner" /> Explaining…
          </span>
        ) : (
          "Explain How It's Made"
        )}
      </button>
    </div>
  );
}
