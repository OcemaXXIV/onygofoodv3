"use client";

export function QuantityStepper({ value, onChange, min = 1 }: { value: number; onChange: (v: number) => void; min?: number }) {
  const button = "grid size-10 place-items-center rounded-full bg-white text-xl font-bold shadow-sm disabled:opacity-40";
  return (
    <div className="inline-flex items-center gap-4 rounded-full bg-fond p-1">
      <button type="button" aria-label="Retirer un" className={button} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <span className="w-6 text-center font-bold" aria-live="polite">{value}</span>
      <button type="button" aria-label="Ajouter un" className={`${button} text-vert`} disabled={value >= 20} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
