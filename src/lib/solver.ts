import { Puzzle, CheckResult } from './types';

export function checkSolution(puzzle: Puzzle): CheckResult {
  const { grid } = puzzle;
  
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const cell = grid[row][col];
      
      if (cell.numbers[0] === null || cell.numbers[1] === null) {
        return {
          valid: false,
          message: 'Faltan números por colocar',
        };
      }
      
      if (cell.operation === null) {
        return {
          valid: false,
          message: 'Faltan operaciones por elegir',
        };
      }
      
      const a = cell.numbers[0];
      const b = cell.numbers[1];
      const expected = cell.operation === '×' ? a * b : a + b;
      
      if (expected !== cell.result) {
        return {
          valid: false,
          message: `Error en fila ${row + 1}, columna ${col + 1}`,
        };
      }
    }
  }
  
  return {
    valid: true,
    message: '¡Felicidades! ¡Puzzle resuelto correctamente!',
  };
}

export function solvePuzzle(puzzle: Puzzle): Puzzle {
  const newGrid = puzzle.grid.map((row) =>
    row.map((cell) => ({
      ...cell,
      numbers: [...cell.solution.numbers] as [number | null, number | null],
      operation: cell.solution.operation,
    }))
  );
  
  // Marcar todos los slots del pool como usados (2 veces cada uno)
  const newPool = puzzle.numberPool.map((slot) => ({
    ...slot,
    usedCount: 2,
  }));
  
  return {
    ...puzzle,
    grid: newGrid,
    numberPool: newPool,
  };
}

