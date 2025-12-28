'use client';

import { GridCell } from '@/lib/types';
import { GameCell } from './Cell';

interface GameBoardProps {
  grid: GridCell[][];
  onNumberClick: (row: number, col: number, numIdx: 0 | 1) => void;
  onOperationClick: (row: number, col: number) => void;
}

export function GameBoard({ grid, onNumberClick, onOperationClick }: GameBoardProps) {
  return (
    <div className="game-board">
      {grid.map((row, rowIdx) => (
        <div key={rowIdx} className="board-row">
          {row.map((cell, colIdx) => (
            <GameCell
              key={colIdx}
              cell={cell}
              row={rowIdx}
              col={colIdx}
              onNumberClick={onNumberClick}
              onOperationClick={onOperationClick}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

