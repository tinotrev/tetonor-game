'use client';

import { useState, useRef, useEffect } from 'react';
import { PoolSlot } from '@/lib/types';

interface NumberPoolProps {
  numbers: PoolSlot[];
  selectedIndex: number | null;
  editingIndex: number | null;
  onNumberClick: (index: number) => void;
  onStartEditing: (index: number) => void;
  onSetPoolValue: (index: number, value: number | null) => void;
}

export function NumberPool({ 
  numbers, 
  selectedIndex, 
  editingIndex,
  onNumberClick, 
  onStartEditing,
  onSetPoolValue 
}: NumberPoolProps) {
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingIndex !== null && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingIndex]);

  // Click simple: seleccionar para colocar en la grilla
  const handleSlotClick = (index: number) => {
    const item = numbers[index];
    
    // Si está completamente usada (2 veces), no hacer nada
    if (item.usedCount >= 2) return;
    
    // Si tiene valor, seleccionarla para colocar en la grilla
    if (item.value !== null) {
      onNumberClick(index);
    } else {
      // Si está vacía y no es prefilled, entrar en modo edición
      if (!item.prefilled) {
        setEditValue('');
        onStartEditing(index);
      }
    }
  };

  // Doble click: editar el valor (solo para no-prefilled que no han sido usados)
  const handleSlotDoubleClick = (index: number) => {
    const item = numbers[index];
    
    // Solo se puede editar si no es prefilled y no ha sido usada aún
    if (item.prefilled || item.usedCount > 0) return;
    
    // Entrar en modo edición con el valor actual
    setEditValue(item.value !== null ? String(item.value) : '');
    onStartEditing(index);
  };

  const handleInputBlur = () => {
    if (editingIndex === null) return;
    
    const num = parseInt(editValue, 10);
    if (!isNaN(num) && num > 0) {
      onSetPoolValue(editingIndex, num);
    } else {
      onSetPoolValue(editingIndex, null);
    }
    setEditValue('');
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleInputBlur();
    } else if (e.key === 'Escape') {
      // Cancelar edición sin cambiar el valor
      onSetPoolValue(editingIndex!, numbers[editingIndex!].value);
      setEditValue('');
    }
  };

  return (
    <div className="number-pool">
      {numbers.map((item, index) => {
        const isEditing = editingIndex === index;
        const hasValue = item.value !== null;
        const isFullyUsed = item.usedCount >= 2;
        const isPartiallyUsed = item.usedCount === 1;
        const isEmpty = !hasValue && !item.prefilled;
        const isUserFilled = hasValue && !item.prefilled;
        
        const className = [
          'pool-number',
          selectedIndex === index ? 'selected' : '',
          item.prefilled && hasValue ? 'prefilled' : '',
          isFullyUsed ? 'used' : '',
          isPartiallyUsed ? 'partial' : '',
          isEmpty ? 'empty' : '',
          isUserFilled ? 'user-filled' : '',
          isEditing ? 'editing' : '',
        ].filter(Boolean).join(' ');
        
        return (
          <div
            key={index}
            className={className}
            onClick={() => !isEditing && handleSlotClick(index)}
            onDoubleClick={() => !isEditing && handleSlotDoubleClick(index)}
          >
            {isEditing ? (
              <input
                ref={inputRef}
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleInputBlur}
                onKeyDown={handleInputKeyDown}
                className="pool-input"
                min="1"
              />
            ) : (
              hasValue ? item.value : ''
            )}
          </div>
        );
      })}
    </div>
  );
}

