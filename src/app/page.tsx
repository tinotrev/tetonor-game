'use client';

import { useEffect } from 'react';
import { useTetonor } from '@/hooks/useTetonor';
import { GameBoard } from '@/components/GameBoard';
import { NumberPool } from '@/components/NumberPool';
import { Controls } from '@/components/Controls';

export default function Home() {
  const {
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
  } = useTetonor();

  useEffect(() => {
    newGame();
  }, [newGame]);

  return (
    <div className="container">
      <header>
        <h1>Tetonor</h1>
        <p className="subtitle">Coloca los números y elige la operación.</p>
      </header>

      <Controls
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        onNewGame={newGame}
        onCheck={checkAnswer}
        onSolve={solve}
      />

      {state.puzzle ? (
        <>
          <GameBoard
            grid={state.puzzle.grid}
            onNumberClick={clickCellNumber}
            onOperationClick={clickOperation}
          />

          <NumberPool
            numbers={state.puzzle.numberPool}
            selectedIndex={state.selectedPoolIndex}
            editingIndex={state.editingPoolIndex}
            onNumberClick={selectPoolNumber}
            onStartEditing={startEditingPool}
            onSetPoolValue={setPoolValue}
          />
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          Cargando juego...
        </div>
      )}

      {state.message && (
        <div className={`message ${state.message.type}`}>
          {state.message.text}
        </div>
      )}
    </div>
  );
}

