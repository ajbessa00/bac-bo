export type Outcome = "Azul" | "Vermelho" | "Empate";

export type BigRoadCell = {
  color: Exclude<Outcome, "Empate">;
  tieCount: number;
};

export type BigRoadGrid = (BigRoadCell | null)[][];

export type BigRoadState = {
  grid: BigRoadGrid;
  currentColumn: number;
  currentRow: number;
  lastColor: Exclude<Outcome, "Empate"> | null;
  pendingTies: number;
};

export const createEmptyGrid = (rows = 6, columns = 30): BigRoadGrid =>
  Array.from({ length: rows }, () => Array.from({ length: columns }, () => null));

export const buildBigRoad = (
  outcomes: Outcome[],
  rows = 6,
  columns = 30
): BigRoadState => {
  const grid = createEmptyGrid(rows, columns);
  let currentColumn = 0;
  let currentRow = 0;
  let lastColor: BigRoadState["lastColor"] = null;
  let pendingTies = 0;

  const placeCell = (row: number, column: number, color: BigRoadCell["color"]) => {
    if (column >= columns || row >= rows) {
      return;
    }
    grid[row][column] = { color, tieCount: pendingTies };
    pendingTies = 0;
  };

  for (const outcome of outcomes) {
    if (outcome === "Empate") {
      if (lastColor === null) {
        pendingTies += 1;
      } else if (grid[currentRow][currentColumn]) {
        grid[currentRow][currentColumn] = {
          ...grid[currentRow][currentColumn]!,
          tieCount: grid[currentRow][currentColumn]!.tieCount + 1
        };
      }
      continue;
    }

    if (lastColor === null) {
      currentColumn = 0;
      currentRow = 0;
      placeCell(currentRow, currentColumn, outcome);
      lastColor = outcome;
      continue;
    }

    if (outcome === lastColor) {
      const canGoDown =
        currentRow < rows - 1 &&
        grid[currentRow + 1][currentColumn] === null;

      if (canGoDown) {
        currentRow += 1;
      } else {
        currentColumn += 1;
      }
      placeCell(currentRow, currentColumn, outcome);
    } else {
      currentColumn += 1;
      currentRow = 0;
      placeCell(currentRow, currentColumn, outcome);
      lastColor = outcome;
    }
  }

  return {
    grid,
    currentColumn,
    currentRow,
    lastColor,
    pendingTies
  };
};

export const cloneOutcomes = (outcomes: Outcome[]): Outcome[] => outcomes.slice();
