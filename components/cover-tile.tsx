export function CoverTile({
  title,
  className = "",
  mark = false,
}: {
  title: string;
  window?: string | null;
  band?: string | null;
  className?: string;
  /** Same quiet title tile, set smaller when the title also sits beside it. */
  mark?: boolean;
}) {
  return (
    <div className={`relative grid aspect-[3/4] place-items-end overflow-hidden rounded-sm bg-[#1a1a1a] ${className}`}>
      <span className={`p-2 leading-tight font-extrabold text-white/80 ${mark ? "text-[10px]" : "text-sm"}`}>{title}</span>
    </div>
  );
}
