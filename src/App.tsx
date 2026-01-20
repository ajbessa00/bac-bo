import { useMemo, useState } from "react";
import "./index.css";
import {
  buildBigRoad,
  cloneOutcomes,
  createEmptyGrid,
  type BigRoadGrid,
  type Outcome
} from "./utils/bigRoad";
import { getFeedbackMessage } from "./utils/analysis";

const MAX_REASON_LENGTH = 120;
const STORAGE_KEY = "bacbo_sessions";

type Decision = "Entraria" | "Ficaria fora";

type RoundEntry = {
  id: string;
  decision: Decision;
  reason: string;
  timestamp: string;
  outcome?: Outcome;
  feedback?: string;
  bigRoadSnapshot: BigRoadGrid;
};

type SessionSettings = {
  targetSize: number;
  allowTie: boolean;
};

const sessionSizeOptions = [30, 50, 80];

const randomOutcome = (allowTie: boolean): Outcome => {
  const roll = Math.random();
  if (allowTie && roll < 0.03) {
    return "Empate";
  }
  return roll < 0.515 ? "Azul" : "Vermelho";
};

const formatPercent = (value: number) => `${value.toFixed(0)}%`;

const createRoundEntry = (
  decision: Decision,
  reason: string,
  outcomesSnapshot: Outcome[]
): RoundEntry => {
  const snapshotGrid = buildBigRoad(outcomesSnapshot).grid.map((row) =>
    row.map((cell) => (cell ? { ...cell } : null))
  );

  return {
    id: crypto.randomUUID(),
    decision,
    reason,
    timestamp: new Date().toISOString(),
    bigRoadSnapshot: snapshotGrid
  };
};

const saveSession = (payload: unknown) => {
  const current = localStorage.getItem(STORAGE_KEY);
  const list = current ? (JSON.parse(current) as unknown[]) : [];
  list.unshift(payload);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
};

const clearSessions = () => {
  localStorage.removeItem(STORAGE_KEY);
};

const App = () => {
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [rounds, setRounds] = useState<RoundEntry[]>([]);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");
  const [pendingRound, setPendingRound] = useState<RoundEntry | null>(null);
  const [status, setStatus] = useState<"awaiting" | "ready" | "revealed">(
    "awaiting"
  );
  const [settings, setSettings] = useState<SessionSettings>({
    targetSize: 30,
    allowTie: true
  });
  const [lastOutcome, setLastOutcome] = useState<Outcome | null>(null);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const bigRoadState = useMemo(
    () => buildBigRoad(outcomes),
    [outcomes]
  );

  const totalRounds = rounds.length;
  const enterCount = rounds.filter((round) => round.decision === "Entraria").length;
  const outCount = rounds.filter((round) => round.decision === "Ficaria fora").length;
  const outPercent = totalRounds === 0 ? 0 : (outCount / totalRounds) * 100;

  const handleDecision = (choice: Decision) => {
    setDecision(choice);
    if (!pendingRound) {
      setPendingRound(createRoundEntry(choice, reason, cloneOutcomes(outcomes)));
    } else {
      setPendingRound({
        ...pendingRound,
        decision: choice,
        reason
      });
    }
    setStatus("ready");
  };

  const handleReasonChange = (value: string) => {
    const trimmed = value.slice(0, MAX_REASON_LENGTH);
    setReason(trimmed);
    if (pendingRound) {
      setPendingRound({
        ...pendingRound,
        reason: trimmed
      });
    }
  };

  const revealOutcome = () => {
    if (!pendingRound || status !== "ready") {
      return;
    }
    const outcome = randomOutcome(settings.allowTie);
    const nextOutcomes = [...outcomes, outcome];
    setOutcomes(nextOutcomes);
    const feedback = getFeedbackMessage(nextOutcomes);
    const completedRound: RoundEntry = {
      ...pendingRound,
      outcome,
      feedback
    };
    setRounds([completedRound, ...rounds]);
    setLastOutcome(outcome);
    setLastFeedback(feedback);
    setStatus("revealed");
  };

  const nextRound = () => {
    setDecision(null);
    setReason("");
    setPendingRound(null);
    setStatus("awaiting");
  };

  const resetSession = () => {
    setOutcomes([]);
    setRounds([]);
    setDecision(null);
    setReason("");
    setPendingRound(null);
    setStatus("awaiting");
    setLastOutcome(null);
    setLastFeedback(null);
  };

  const handleSaveSession = () => {
    const payload = {
      id: crypto.randomUUID(),
      savedAt: new Date().toISOString(),
      settings,
      totalRounds,
      enterCount,
      outCount,
      outcomes,
      rounds
    };
    saveSession(payload);
  };

  const updateTargetSize = (value: number) => {
    setSettings((current) => ({
      ...current,
      targetSize: value
    }));
  };

  const toggleTie = () => {
    setSettings((current) => ({
      ...current,
      allowTie: !current.allowTie
    }));
  };

  const bigRoadGrid = bigRoadState.grid.length
    ? bigRoadState.grid
    : createEmptyGrid();

  return (
    <div className="page">
      <header className="header">
        <div>
          <p className="eyebrow">Ferramenta de treino. Resultados são aleatórios.</p>
          <h1>Simulador de Leitura de Mesa – Bac Bo</h1>
        </div>
        <div className="session-target">
          <span>Meta:</span>
          <strong>{settings.targetSize} rodadas</strong>
        </div>
      </header>

      <main className="content">
        <section className="panel">
          <h2>Big Road</h2>
          <div className="big-road">
            <div className="big-road-grid">
              {bigRoadGrid.map((row, rowIndex) => (
                <div className="big-road-row" key={`row-${rowIndex}`}>
                  {row.map((cell, columnIndex) => {
                    const key = `cell-${rowIndex}-${columnIndex}`;
                    const classes = ["big-road-cell"];
                    if (cell?.color === "Azul") {
                      classes.push("blue");
                    }
                    if (cell?.color === "Vermelho") {
                      classes.push("red");
                    }
                    return (
                      <div className={classes.join(" ")} key={key}>
                        {cell?.tieCount ? (
                          <span className="tie-count">{cell.tieCount}</span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="hint">Grade: 6 linhas x 30 colunas. Scroll horizontal disponível.</p>
        </section>

        <section className="panel">
          <h2>Decisão da rodada</h2>
          <div className="decision-row">
            <button
              className={`action-button ${decision === "Entraria" ? "selected" : ""}`}
              onClick={() => handleDecision("Entraria")}
              type="button"
            >
              Entraria
            </button>
            <button
              className={`action-button ${decision === "Ficaria fora" ? "selected" : ""}`}
              onClick={() => handleDecision("Ficaria fora")}
              type="button"
            >
              Ficaria fora
            </button>
          </div>
          <label className="field">
            Por quê? (opcional)
            <textarea
              maxLength={MAX_REASON_LENGTH}
              value={reason}
              onChange={(event) => handleReasonChange(event.target.value)}
              placeholder="Registre seu raciocínio em até 120 caracteres."
            />
          </label>
          <div className="decision-actions">
            <button
              className="primary"
              onClick={revealOutcome}
              type="button"
              disabled={status !== "ready"}
            >
              Revelar resultado
            </button>
            <button
              className="secondary"
              onClick={nextRound}
              type="button"
              disabled={status !== "revealed"}
            >
              Próxima rodada
            </button>
          </div>
          <div className="result-box">
            <div>
              <span className="label">Resultado revelado:</span>
              <span
                className={`result-pill ${lastOutcome === "Azul" ? "blue" : ""} ${
                  lastOutcome === "Vermelho" ? "red" : ""
                }`}
              >
                {lastOutcome ?? "Aguardando"}
              </span>
            </div>
            <div>
              <span className="label">Feedback educacional:</span>
              <p className="feedback">{lastFeedback ?? "Aguardando rodada."}</p>
            </div>
          </div>
        </section>

        <section className="panel">
          <h2>Resumo da sessão</h2>
          <div className="summary-grid">
            <div>
              <span className="label">Total de rodadas</span>
              <strong>{totalRounds}</strong>
            </div>
            <div>
              <span className="label">Decisões “Ficaria fora”</span>
              <strong>{formatPercent(outPercent)}</strong>
            </div>
            <div>
              <span className="label">Decisões “Entraria”</span>
              <strong>{enterCount}</strong>
            </div>
          </div>
          <div className="decision-chart">
            {rounds
              .slice()
              .reverse()
              .map((round) => (
                <span
                  key={round.id}
                  className={`decision-dot ${
                    round.decision === "Entraria" ? "enter" : "out"
                  }`}
                  title={`${round.decision} em ${new Date(
                    round.timestamp
                  ).toLocaleString("pt-BR")}`}
                />
              ))}
          </div>
          <div className="summary-actions">
            <button className="secondary" onClick={resetSession} type="button">
              Reiniciar sessão
            </button>
            <button className="primary" onClick={handleSaveSession} type="button">
              Salvar sessão
            </button>
          </div>
        </section>

        <section className="panel">
          <h2>Configurações</h2>
          <div className="settings">
            <label className="field">
              Tamanho da sessão-alvo
              <select
                value={settings.targetSize}
                onChange={(event) =>
                  updateTargetSize(Number(event.target.value))
                }
              >
                {sessionSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option} rodadas
                  </option>
                ))}
              </select>
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.allowTie}
                onChange={toggleTie}
              />
              Permitir Empate (3%)
            </label>
            <button className="secondary" onClick={clearSessions} type="button">
              Resetar dados salvos
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
