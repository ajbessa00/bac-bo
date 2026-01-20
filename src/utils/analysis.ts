import type { Outcome } from "./bigRoad";

export const getRecentNonTieOutcomes = (outcomes: Outcome[]): Outcome[] =>
  outcomes.filter((outcome) => outcome !== "Empate");

export const detectShortStreak = (outcomes: Outcome[]): boolean => {
  const nonTie = getRecentNonTieOutcomes(outcomes);
  if (nonTie.length < 3) {
    return false;
  }
  const last = nonTie[nonTie.length - 1];
  let count = 0;
  for (let i = nonTie.length - 1; i >= 0; i -= 1) {
    if (nonTie[i] === last) {
      count += 1;
    } else {
      break;
    }
  }
  return count >= 3;
};

export const detectAlternating = (outcomes: Outcome[], length = 6): boolean => {
  const nonTie = getRecentNonTieOutcomes(outcomes);
  if (nonTie.length < length) {
    return false;
  }
  const recent = nonTie.slice(-length);
  for (let i = 1; i < recent.length; i += 1) {
    if (recent[i] === recent[i - 1]) {
      return false;
    }
  }
  return true;
};

export const detectConfusing = (outcomes: Outcome[], length = 10): boolean => {
  const nonTie = getRecentNonTieOutcomes(outcomes);
  if (nonTie.length < length) {
    return false;
  }
  const recent = nonTie.slice(-length);
  let changes = 0;
  for (let i = 1; i < recent.length; i += 1) {
    if (recent[i] !== recent[i - 1]) {
      changes += 1;
    }
  }
  return changes >= Math.floor(length * 0.6);
};

export const getFeedbackMessage = (outcomes: Outcome[]): string => {
  if (detectShortStreak(outcomes)) {
    return "Sequência curta aparecendo.";
  }
  if (detectAlternating(outcomes)) {
    return "Alternância forte.";
  }
  if (detectConfusing(outcomes)) {
    return "Ritmo confuso: melhor observar.";
  }
  return "Observação contínua: mantenha o foco no padrão do jogo.";
};
