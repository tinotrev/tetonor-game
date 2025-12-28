'use client';

import { Difficulty } from '@/lib/types';

interface ControlsProps {
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onNewGame: () => void;
  onCheck: () => void;
  onSolve: () => void;
}

export function Controls({
  difficulty,
  onDifficultyChange,
  onNewGame,
  onCheck,
  onSolve,
}: ControlsProps) {
  return (
    <div className="controls">
      <button onClick={onNewGame}>Nuevo Juego</button>
      <button onClick={onCheck}>Verificar</button>
      <button onClick={onSolve}>Resolver</button>
      <select
        value={difficulty}
        onChange={(e) => onDifficultyChange(e.target.value as Difficulty)}
      >
        <option value="easy">Fácil</option>
        <option value="medium">Medio</option>
        <option value="hard">Difícil</option>
      </select>
    </div>
  );
}
