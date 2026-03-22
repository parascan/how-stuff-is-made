import type { HowItsMadeResult } from "../lib/api";

interface Props {
  result: HowItsMadeResult;
  onReset: () => void;
}

const PROCESS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "injection-molding": { bg: "#1a2e1a", text: "#86efac", border: "#1e3a1e" },
  "cnc-milling":       { bg: "#1a1a2e", text: "#93c5fd", border: "#1e2040" },
  "cnc-turning":       { bg: "#1a1a2e", text: "#93c5fd", border: "#1e2040" },
  "3d-printing":       { bg: "#1a0e2e", text: "#c4b5fd", border: "#2a1a3e" },
  "casting":           { bg: "#2e1a0e", text: "#fbbf24", border: "#3e2a0e" },
  "stamping":          { bg: "#2e1e1a", text: "#fca5a5", border: "#3e2e1a" },
  "forging":           { bg: "#2e1a0a", text: "#fb923c", border: "#3e2a0a" },
  "extrusion":         { bg: "#0e1a2e", text: "#7dd3fc", border: "#0e2040" },
  "welding":           { bg: "#2e1a1a", text: "#f87171", border: "#3e2a1a" },
  "thermoforming":     { bg: "#1a2e2e", text: "#5eead4", border: "#1a3e3e" },
  "mixing":            { bg: "#1a2e1a", text: "#86efac", border: "#1e3a1e" },
  "weaving":           { bg: "#2e1a2e", text: "#f0abfc", border: "#3e1a4e" },
  "assembly":          { bg: "#1a1a2e", text: "#93c5fd", border: "#1e2040" },
  "refining":          { bg: "#2e1a0e", text: "#fbbf24", border: "#3e2a0e" },
  "growing":           { bg: "#0e2e1a", text: "#6ee7b7", border: "#0e4a2a" },
  "unknown":           { bg: "#1c1c1c", text: "#9ca3af", border: "#2d2d2d" },
};

export function ResultScreen({ result, onReset }: Props) {
  const colors = PROCESS_COLORS[result.processId] ?? PROCESS_COLORS["unknown"]!;

  return (
    <div className="result-screen">
      {/* Header */}
      <div className="result-header">
        <button className="back-btn" onClick={onReset}>← Back</button>
        <div className="result-header-right">
          <span
            className="process-badge"
            style={{ background: colors.bg, color: colors.text, borderColor: colors.border }}
          >
            {result.primaryProcess}
          </span>
        </div>
      </div>

      {/* Item name + material */}
      <div className="result-hero">
        <h2 className="result-item-name">{result.itemName}</h2>
        <span className="material-badge">{result.material}</span>
      </div>

      {/* Why this process */}
      <div className="why-box">
        <span className="why-icon">💡</span>
        <p>{result.whyThisProcess}</p>
      </div>

      {/* Steps */}
      <div className="steps-section">
        <h3 className="section-title">How It's Made</h3>
        <div className="steps-list">
          {result.steps.map((s) => (
            <div key={s.step} className="step-card">
              <div
                className="step-header"
                style={{ borderLeftColor: colors.text }}
              >
                <span
                  className="step-num"
                  style={{ background: colors.text, color: "#0f0f0f" }}
                >
                  {s.step}
                </span>
                <div className="step-title-group">
                  <div className="step-title">{s.title}</div>
                  <div className="step-desc">{s.description}</div>
                </div>
              </div>
              {s.detail && (
                <div className="step-detail">
                  <span className="detail-icon">⚙️</span>
                  {s.detail}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Key facts */}
      <div className="facts-section">
        <h3 className="section-title">Key Facts</h3>
        <div className="facts-grid">
          {result.keyFacts.map((fact, i) => (
            <div key={i} className="fact-chip">{fact}</div>
          ))}
        </div>
      </div>

      {/* Fun fact */}
      {result.funFact && (
        <div className="fun-fact-box">
          <span className="why-icon">✨</span>
          <p>{result.funFact}</p>
        </div>
      )}

      <button className="analyze-btn" onClick={onReset}>
        Explain Another Object
      </button>
    </div>
  );
}
