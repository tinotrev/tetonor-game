'use client';

import { useState, useCallback } from 'react';
import { Difficulty, GameState, Operation } from '@/lib/types';
import { generatePuzzle } from '@/lib/generator';
import { checkSolution, solvePuzzle } from '@/lib/solver';

const initialState: GameState = {
  puzzle: null,
  selectedPoolIndex: null,
  editingPoolIndex: null,
  message: null,
};

export function useTetonor() {
  const [state, setState] = useState<GameState>(initialState);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  const newGame = useCallback(() => {
    const puzzle = generatePuzzle(difficulty);
    setState({
      puzzle,
      selectedPoolIndex: null,
      editingPoolIndex: null,
      message: null,
    });
  }, [difficulty]);

  // Seleccionar un número del pool
  const selectPoolNumber = useCallback((index: number) => {
    setState((prev) => {
      if (!prev.puzzle) return prev;
      
      const poolItem = prev.puzzle.numberPool[index];
      // Solo se puede seleccionar si tiene valor y no está completamente usado (< 2)
      if (poolItem.value === null || poolItem.usedCount >= 2) return prev;
      
      // Si ya está seleccionado, deseleccionar
      if (prev.selectedPoolIndex === index) {
        return { ...prev, selectedPoolIndex: null };
      }
      
      return { ...prev, selectedPoolIndex: index, editingPoolIndex: null, message: null };
    });
  }, []);

  // Iniciar edición de una casilla del pool (solo no-prefilled)
  const startEditingPool = useCallback((index: number) => {
    setState((prev) => {
      if (!prev.puzzle) return prev;
      const poolItem = prev.puzzle.numberPool[index];
      // Solo se puede editar si no es prefilled y no ha sido usada
      if (poolItem.prefilled || poolItem.usedCount > 0) return prev;
      
      return { ...prev, editingPoolIndex: index, selectedPoolIndex: null };
    });
  }, []);

  // Establecer el valor de una casilla del pool (con validación de orden)
  const setPoolValue = useCallback((index: number, value: number | null) => {
    setState((prev) => {
      if (!prev.puzzle) return prev;
      
      // Validar orden ascendente
      if (value !== null) {
        const pool = prev.puzzle.numberPool;
        
        // Verificar que sea >= al valor anterior (si existe)
        for (let i = index - 1; i >= 0; i--) {
          if (pool[i].value !== null) {
            if (value < pool[i].value!) {
              return {
                ...prev,
                editingPoolIndex: null,
                message: { text: `El número debe ser ≥ ${pool[i].value}`, type: 'error' as const },
              };
            }
            break;
          }
        }
        
        // Verificar que sea <= al valor siguiente (si existe)
        for (let i = index + 1; i < pool.length; i++) {
          if (pool[i].value !== null) {
            if (value > pool[i].value!) {
              return {
                ...prev,
                editingPoolIndex: null,
                message: { text: `El número debe ser ≤ ${pool[i].value}`, type: 'error' as const },
              };
            }
            break;
          }
        }
      }
      
      const newPool = prev.puzzle.numberPool.map((item, i) => {
        if (i === index) {
          return { ...item, value };
        }
        return item;
      });
      
      return {
        ...prev,
        puzzle: { ...prev.puzzle, numberPool: newPool },
        editingPoolIndex: null,
        message: null,
      };
    });
  }, []);

  // Click en un número de la celda
  const clickCellNumber = useCallback((row: number, col: number, numIdx: 0 | 1) => {
    setState((prev) => {
      if (!prev.puzzle) return prev;
      
      const cell = prev.puzzle.grid[row][col];
      const currentValue = cell.numbers[numIdx];
      
      // Si el slot tiene un valor, devolverlo al pool (decrementar usedCount)
      if (currentValue !== null) {
        const newGrid = prev.puzzle.grid.map((r, ri) =>
          r.map((c, ci) => {
            if (ri === row && ci === col) {
              const newNumbers = [...c.numbers] as [number | null, number | null];
              newNumbers[numIdx] = null;
              return { ...c, numbers: newNumbers };
            }
            return c;
          })
        );
        
        // Decrementar usedCount del primer slot que coincida con el valor y tenga usedCount > 0
        let decremented = false;
        const newPool = prev.puzzle.numberPool.map((item) => {
          if (!decremented && item.value === currentValue && item.usedCount > 0) {
            decremented = true;
            return { ...item, usedCount: item.usedCount - 1 };
          }
          return item;
        });
        
        return {
          ...prev,
          puzzle: { ...prev.puzzle, grid: newGrid, numberPool: newPool },
          message: null,
        };
      }
      
      // Si hay un número seleccionado del pool, colocarlo
      if (prev.selectedPoolIndex !== null) {
        const poolItem = prev.puzzle.numberPool[prev.selectedPoolIndex];
        
        // Verificar que aún se pueda usar (usedCount < 2)
        if (poolItem.usedCount >= 2) {
          return { ...prev, selectedPoolIndex: null };
        }
        
        const newGrid = prev.puzzle.grid.map((r, ri) =>
          r.map((c, ci) => {
            if (ri === row && ci === col) {
              const newNumbers = [...c.numbers] as [number | null, number | null];
              newNumbers[numIdx] = poolItem.value;
              return { ...c, numbers: newNumbers };
            }
            return c;
          })
        );
        
        // Incrementar usedCount en el pool
        const newPool = prev.puzzle.numberPool.map((item, i) => {
          if (i === prev.selectedPoolIndex) {
            return { ...item, usedCount: item.usedCount + 1 };
          }
          return item;
        });
        
        return {
          ...prev,
          puzzle: { ...prev.puzzle, grid: newGrid, numberPool: newPool },
          selectedPoolIndex: null,
          message: null,
        };
      }
      
      return prev;
    });
  }, []);

  // Click en la operación para alternar entre +, ×, y null
  const clickOperation = useCallback((row: number, col: number) => {
    setState((prev) => {
      if (!prev.puzzle) return prev;
      
      const cell = prev.puzzle.grid[row][col];
      
      // Alternar: null -> + -> × -> null
      let newOperation: Operation;
      if (cell.operation === null) {
        newOperation = '+';
      } else if (cell.operation === '+') {
        newOperation = '×';
      } else {
        newOperation = null;
      }
      
      const newGrid = prev.puzzle.grid.map((r, ri) =>
        r.map((c, ci) => {
          if (ri === row && ci === col) {
            return { ...c, operation: newOperation };
          }
          return c;
        })
      );
      
      return {
        ...prev,
        puzzle: { ...prev.puzzle, grid: newGrid },
        message: null,
      };
    });
  }, []);

  const checkAnswer = useCallback(() => {
    if (!state.puzzle) return;
    
    const result = checkSolution(state.puzzle);
    setState((prev) => ({
      ...prev,
      message: {
        text: result.message,
        type: result.valid ? 'success' : 'error',
      },
    }));
  }, [state.puzzle]);

  const solve = useCallback(() => {
    if (!state.puzzle) return;
    
    const solvedPuzzle = solvePuzzle(state.puzzle);
    setState((prev) => ({
      ...prev,
      puzzle: solvedPuzzle,
      selectedPoolIndex: null,
      message: {
        text: '¡Aquí está la solución!',
        type: 'info',
      },
    }));
  }, [state.puzzle]);

  return {
    state,
    difficulty,
    setDifficulty,
    newGame,
    selectPoolNumber,
    startEditingPool,
    setPoolValue,
    clickCellNumber,
    clickOperation,
    checkAnswer,
    solve,
  };
}

