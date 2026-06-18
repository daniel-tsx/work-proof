import { Badge } from "@/components/ui/badge";
import { projectStatusLabel } from "@/lib/constants";

const VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  active: "default",
  paused: "secondary",
  completed: "outline",
};

export function ProjectStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={VARIANT[status] ?? "secondary"}>
      {projectStatusLabel(status)}
    </Badge>
  );
}
