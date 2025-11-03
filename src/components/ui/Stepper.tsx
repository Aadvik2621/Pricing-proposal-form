import React from "react";

interface StepperProps {
  steps: string[];
  currentStep: number;
  completed: boolean[];
  onStepClick?: (step: number) => void;
}

const Stepper: React.FC<StepperProps> = ({ steps, currentStep, completed, onStepClick }) => {
  return (
    <div className="flex items-center justify-center gap-4 mb-8">
      {steps.map((label, idx) => (
        <div key={label} className="flex items-center gap-2">
          <button
            type="button"
            className={`rounded-full w-8 h-8 flex items-center justify-center font-bold border-2 transition-colors
              ${idx === currentStep ? "bg-primary text-white border-primary" : completed[idx] ? "bg-green-500 text-white border-green-500" : "bg-white text-gray-400 border-gray-300"}
            `}
            disabled={!(completed[idx] || idx === currentStep)}
            aria-current={idx === currentStep ? "step" : undefined}
            onClick={() => onStepClick && onStepClick(idx)}
          >
            {idx + 1}
          </button>
          <span className={`text-sm ${idx === currentStep ? "text-primary font-semibold" : "text-gray-500"}`}>{label}</span>
          {idx < steps.length - 1 && <span className="w-8 h-1 bg-gray-200 rounded-full" />}
        </div>
      ))}
    </div>
  );
};

export default Stepper;
