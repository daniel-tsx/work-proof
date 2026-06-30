import { Badge } from "@/components/ui/badge";
import { goalStatusLabel } from "@/lib/constants";

const VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  active: "default",
  paused: "secondary",
  completed: "outline",
};

export function GoalStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={VARIANT[status] ?? "secondary"}>
      {goalStatusLabel(status)}
    </Badge>
  );
}
