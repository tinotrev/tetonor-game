'use client';

import { GridCell } from '@/lib/types';

interface GameCellProps {
  cell: GridCell;
  row: number;
  col: number;
  onNumberClick: (row: number, col: number, numIdx: 0 | 1) => void;
  onOperationClick: (row: number, col: number) => void;
}

export function GameCell({ cell, row, col, onNumberClick, onOperationClick }: GameCellProps) {
  return (
    <div className="grid-cell">
      <div className="cell-result">{cell.result}</div>
      <div className="cell-equation">
        <div
          className={`cell-number ${cell.numbers[0] !== null ? 'filled' : 'empty'}`}
          onClick={() => onNumberClick(row, col, 0)}
        >
          {cell.numbers[0] ?? ''}
        </div>
        <div 
          className={`cell-operation ${cell.operation ? 'has-op' : 'no-op'}`}
          onClick={() => onOperationClick(row, col)}
        >
          {cell.operation ?? '?'}
        </div>
        <div
          className={`cell-number ${cell.numbers[1] !== null ? 'filled' : 'empty'}`}
          onClick={() => onNumberClick(row, col, 1)}
        >
          {cell.numbers[1] ?? ''}
        </div>
      </div>
    </div>
  );
}

