import { describe, expect, it } from "vitest";
import { buildBigRoad } from "../utils/bigRoad";

const A = "Azul" as const;
const V = "Vermelho" as const;
const E = "Empate" as const;

describe("buildBigRoad", () => {
  it("stacks same color vertically", () => {
    const state = buildBigRoad([A, A, A]);
    expect(state.grid[0][0]?.color).toBe(A);
    expect(state.grid[1][0]?.color).toBe(A);
    expect(state.grid[2][0]?.color).toBe(A);
  });

  it("moves to new column on color change", () => {
    const state = buildBigRoad([A, A, V]);
    expect(state.grid[0][0]?.color).toBe(A);
    expect(state.grid[1][0]?.color).toBe(A);
    expect(state.grid[0][1]?.color).toBe(V);
  });

  it("breaks to the right when hitting last row", () => {
    const state = buildBigRoad([A, A, A, A, A, A, A]);
    expect(state.grid[5][0]?.color).toBe(A);
    expect(state.grid[5][1]?.color).toBe(A);
  });

  it("tracks ties on current cell", () => {
    const state = buildBigRoad([A, E, E, V]);
    expect(state.grid[0][0]?.tieCount).toBe(2);
    expect(state.grid[0][1]?.color).toBe(V);
  });
});
