export type Difficulty = 'easy' | 'medium' | 'hard';

export type Operation = '+' | '×' | null;

// Estado de un número en el pool
export interface PoolSlot {
  value: number | null;  // null = casilla vacía
  prefilled: boolean;    // true = vino pre-colocada, no se puede editar
  usedCount: number;     // 0, 1, o 2 - se apaga cuando llega a 2
}

// Cada celda tiene un resultado y dos números que lo producen
export interface GridCell {
  result: number;
  operation: Operation;
  numbers: [number | null, number | null];
  solution: {
    numbers: [number, number];
    operation: '+' | '×';
  };
}

export interface Puzzle {
  grid: GridCell[][];
  // Pool de 16 casillas (siempre visible)
  numberPool: PoolSlot[];
}

export interface GameState {
  puzzle: Puzzle | null;
  selectedPoolIndex: number | null;
  editingPoolIndex: number | null; // índice de casilla del pool que está siendo editada
  message: { text: string; type: 'success' | 'error' | 'info' } | null;
}

export interface CheckResult {
  valid: boolean;
  message: string;
}
