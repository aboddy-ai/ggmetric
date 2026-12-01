import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

const tone: Record<string, string> = {
  Hit: "border-hit text-hit",
  Solid: "border-solid text-solid",
  Mixed: "border-mixed text-mixed",
  Flop: "border-flop text-flop",
};

export function BandPill({ band, label }: { band: string | null; label?: string }) {
  if (!band) {
    return (
      <Badge variant="outline" className="border-border text-muted-foreground">
        {label ?? "Unscored"}
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className={cn("bg-transparent", tone[band] ?? "text-foreground")}>
      {label ? `${label} ${band}` : band}
    </Badge>
  );
}
