import { Badge } from "@/components/ui/badge";
import { learningSourceTypeLabel } from "@/lib/constants";

export function LearningSourceBadge({ sourceType }: { sourceType: string }) {
  return (
    <Badge variant="secondary">{learningSourceTypeLabel(sourceType)}</Badge>
  );
}
