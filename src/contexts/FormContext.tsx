import React, { createContext, useContext, useState } from 'react';
import { EditableProposalData } from '@/types/proposalV2';

interface FormContextType {
  formData: EditableProposalData;
  updateFormData: (updates: Partial<EditableProposalData>) => void;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

export function useFormContext() {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
}

interface FormProviderProps {
  initialData: EditableProposalData;
  children: React.ReactNode;
  onSave?: (updatedData: EditableProposalData) => Promise<void>;
}

export function FormProvider({ initialData, children, onSave }: FormProviderProps) {
  const [formData, setFormData] = useState<EditableProposalData>(initialData);

  const handleUpdate = (updates: Partial<EditableProposalData>) => {
    setFormData(prev => {
      const newData = { ...prev, ...updates };
      // DO NOT call onSave here - it should only be called when the user clicks "Save"
      // Calling onSave on every update causes infinite loops and database spam
      return newData;
    });
  };

  return (
    <FormContext.Provider value={{ formData, updateFormData: handleUpdate }}>
      {children}
    </FormContext.Provider>
  );
}