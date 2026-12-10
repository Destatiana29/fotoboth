import React from 'react';
import { Check, LayoutGrid, Camera, Wand2, Sparkles } from 'lucide-react';

const STEPS = [
  { id: 'layout', label: 'Pilih Layout', icon: LayoutGrid },
  { id: 'camera', label: 'Sesi Foto', icon: Camera },
  { id: 'editor', label: 'Edit & Stiker', icon: Wand2 },
  { id: 'result', label: 'Hasil Akhir', icon: Sparkles },
];

export default function SessionStepper({ currentStep }) {
  const currentIdx = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="no-print mx-auto mb-6 max-w-2xl px-2">
      <div className="flex items-center justify-between rounded-2xl border-2 border-[#493D48]/15 dark:border-[#FFD9E3]/15 bg-white/80 dark:bg-[#2F242D]/85 px-3 py-2.5 shadow-sm">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx < currentIdx;
          const isCurrent = idx === currentIdx;

          return (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border-2 text-xs font-bold transition-all ${
                    isCurrent
                      ? 'border-[#493D48] bg-[#FFD9E3] text-[#493D48] scale-105'
                      : isDone
                      ? 'border-[#493D48] bg-[#B9D9C2] text-[#493D48]'
                      : 'border-[#493D48]/20 bg-[#FFF8F3] dark:bg-[#231B22] text-[#493D48]/45 dark:text-[#FFF8F3]/45'
                  }`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <span
                  className={`hidden sm:inline text-xs font-bold ${
                    isCurrent
                      ? 'text-[#493D48] dark:text-[#FFF8F3]'
                      : isDone
                      ? 'text-[#493D48]/80 dark:text-[#B9D9C2]'
                      : 'text-[#493D48]/45 dark:text-[#FFF8F3]/45'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`mx-1 h-0.5 flex-1 rounded-full ${
                    idx < currentIdx ? 'bg-[#B9D9C2]' : 'bg-[#493D48]/15 dark:bg-[#FFD9E3]/15'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
