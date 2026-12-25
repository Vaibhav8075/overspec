/** Below this width the figure does not fit between the arrows, so it goes beside them. */
const ROOM_FOR_FIGURE = 0.3;
/** Below this one the arrowheads would run into each other, so only the ticks stay. */
const ROOM_FOR_ARROWS = 0.1;

interface MeasuredBarProps {
  /** Length as a share of the longest bar, 0 to 1. */
  length: number;
  figure: string;
  /** The bar itself. It fills the measured length. */
  children: React.ReactNode;
}

/** A bar drawn to scale with a dimension line under it, as on a technical drawing. */
export function MeasuredBar({ length, figure, children }: MeasuredBarProps) {
  const inside = length >= ROOM_FOR_FIGURE;
  // A bar always stays visible, even when it is a tiny part of the longest one.
  const width = `max(3px, ${length * 100}%)`;
  return (
    <div>
      <div className="flex h-7" style={{ width }}>
        {children}
      </div>
      <div className="mt-1 flex items-center gap-2.5">
        <div
          className={`dimension shrink-0 ${length < ROOM_FOR_ARROWS ? "dimension-ticks" : ""}`}
          style={{ width }}
        >
          {inside && <span className="px-2.5 text-xl font-semibold">{figure}</span>}
        </div>
        {!inside && <span className="text-xl font-semibold">{figure}</span>}
      </div>
    </div>
  );
}
