import type { Level } from "@/lib/types";
import { LEVEL_LABEL } from "@/lib/utils";

const STYLES: Record<Level, string> = {
  "al-dia": "bg-blue-50 text-blue-700 ring-blue-200",
  amable: "bg-teal-50 text-teal-700 ring-teal-200",
  segundo: "bg-amber-50 text-amber-700 ring-amber-200",
  final: "bg-red-50 text-red-700 ring-red-200",
};

export default function LevelBadge({ level }: { level: Level }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[level]}`}>
      {LEVEL_LABEL[level]}
    </span>
  );
}
