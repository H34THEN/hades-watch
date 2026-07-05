"use client";

const LABELS: { max: number; label: string }[] = [
  { max: 0, label: "0 — not present" },
  { max: 3, label: "1–3 — quiet" },
  { max: 6, label: "4–6 — noticeable" },
  { max: 8, label: "7–8 — strong" },
  { max: 10, label: "9–10 — very strong" },
];

function labelFor(value: number): string {
  if (value === 0) return LABELS[0]!.label;
  if (value <= 3) return LABELS[1]!.label;
  if (value <= 6) return LABELS[2]!.label;
  if (value <= 8) return LABELS[3]!.label;
  return LABELS[4]!.label;
}

interface IntensitySliderProps {
  value: number;
  onChange: (value: number) => void;
}

export function IntensitySlider({ value, onChange }: IntensitySliderProps) {
  return (
    <div className="space-y-4">
      <p className="font-mono text-sm text-primary">{labelFor(value)}</p>
      <input
        type="range"
        min={0}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[hsl(320,80%,55%)]"
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuenow={value}
      />
      <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>0</span>
        <span>{value}</span>
        <span>10</span>
      </div>
    </div>
  );
}
