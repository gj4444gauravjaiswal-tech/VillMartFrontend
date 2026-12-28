import React from 'react';
import { Minus, Plus } from 'lucide-react';
import './QuantityStepper.scss';

export interface QuantityStepperProps {
  quantity: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  max?: number;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantity,
  onAdd,
  onIncrement,
  onDecrement,
  max = 20,
  size = 'sm',
  fullWidth = false,
}) => {
  const heightCls = size === 'sm' ? 'h-8 text-xs' : 'h-10 text-sm';

  if (quantity <= 0) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onAdd();
        }}
        className={`eco-stepper ${heightCls} ${
          fullWidth ? 'w-full' : 'px-4'
        } rounded-xl border border-lime-600 bg-lime-50 hover:bg-lime-600 text-lime-700 hover:text-white font-extrabold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer`}
      >
        <span>ADD</span>
      </button>
    );
  }

  return (
    <div
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      className={`eco-stepper ${heightCls} ${
        fullWidth ? 'w-full' : 'min-w-[92px]'
      } rounded-xl bg-lime-600 text-white font-bold flex items-center justify-between px-1.5 shadow-sm`}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className="w-6 h-6 rounded-lg hover:bg-lime-700 flex items-center justify-center cursor-pointer transition"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="px-1.5 font-extrabold tabular-nums">{quantity}</span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className="w-6 h-6 rounded-lg hover:bg-lime-700 disabled:opacity-40 flex items-center justify-center cursor-pointer transition"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
