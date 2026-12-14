import { getRecordStageLabel, getRecordStatusLabel } from "../../lib/labels";
import type { RecordStage, RecordStatus } from "../../types/api";

type StatusStageLabelProps =
  | { status: RecordStatus; stage?: never }
  | { stage: RecordStage; status?: never };

export function StatusStageLabel(props: StatusStageLabelProps) {
  if (props.status) {
    return (
      <span className="inline-flex rounded-md border border-nexova-accent bg-white px-2.5 py-1 text-xs font-semibold text-nexova-primary">
        {getRecordStatusLabel(props.status)}
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-md border border-nexova-border bg-nexova-surface px-2.5 py-1 text-xs font-semibold text-nexova-primary">
      {getRecordStageLabel(props.stage)}
    </span>
  );
}
