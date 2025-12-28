import { Difficulty, Puzzle, GridCell, PoolSlot } from './types';

interface DifficultyConfig {
  minNum: number;
  maxNum: number;
  prefilledCount: number; // Cuántas casillas del pool vienen con número (5-9)
}

const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: { minNum: 2, maxNum: 9, prefilledCount: 9 },
  medium: { minNum: 2, maxNum: 12, prefilledCount: 7 },
  hard: { minNum: 2, maxNum: 15, prefilledCount: 5 },
};

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function generateRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generatePuzzle(difficulty: Difficulty = 'medium'): Puzzle {
  const config = DIFFICULTY_CONFIG[difficulty];
  
  // Generar 8 pares únicos de números
  const pairs: [number, number][] = [];
  const usedPairs = new Set<string>();
  
  while (pairs.length < 8) {
    const a = generateRandomNumber(config.minNum, config.maxNum);
    const b = generateRandomNumber(config.minNum, config.maxNum);
    const key = `${Math.min(a, b)},${Math.max(a, b)}`;
    
    if (!usedPairs.has(key) && a !== b) {
      usedPairs.add(key);
      pairs.push([a, b]);
    }
  }
  
  // Crear 16 celdas: para cada par, una con × y otra con +
  const cells: GridCell[] = [];
  
  for (const [a, b] of pairs) {
    cells.push({
      result: a * b,
      operation: null,
      numbers: [null, null],
      solution: { numbers: [a, b], operation: '×' },
    });
    
    cells.push({
      result: a + b,
      operation: null,
      numbers: [null, null],
      solution: { numbers: [a, b], operation: '+' },
    });
  }
  
  // Mezclar las celdas y organizar en grilla 4x4
  const shuffledCells = shuffleArray(cells);
  const grid: GridCell[][] = [];
  for (let row = 0; row < 4; row++) {
    grid.push(shuffledCells.slice(row * 4, row * 4 + 4));
  }
  
  // Los 16 números únicos (los valores de los 8 pares)
  const allNumbers = pairs.flat();
  allNumbers.sort((a, b) => a - b);
  
  // Decidir cuáles casillas vienen pre-llenadas
  const shuffledIndices = shuffleArray([...Array(16).keys()]);
  const prefilledIndices = new Set(shuffledIndices.slice(0, config.prefilledCount));
  
  // Crear el pool con 16 casillas
  const numberPool: PoolSlot[] = allNumbers.map((value, index) => ({
    value: prefilledIndices.has(index) ? value : null,
    prefilled: prefilledIndices.has(index),
    usedCount: 0,
  }));
  
  return {
    grid,
    numberPool,
  };
}

