import Link from "next/link";
import { StatusStageLabel } from "../../components/ui/StatusStageLabel";
import type { RecordOut } from "../../types/api";

interface CandidateListProps {
  records: RecordOut[];
  returnTo?: string;
}

export function CandidateList({ records, returnTo = "/" }: CandidateListProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-nexova-border bg-white">
      <table className="min-w-full border-collapse text-left">
        <thead className="bg-nexova-surface text-xs font-semibold uppercase text-nexova-text-secondary">
          <tr>
            <th scope="col" className="px-4 py-3">
              Nombre completo
            </th>
            <th scope="col" className="px-4 py-3">
              Puesto
            </th>
            <th scope="col" className="px-4 py-3">
              Estado
            </th>
            <th scope="col" className="px-4 py-3">
              Etapa
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-nexova-border">
          {records.map((record) => (
            <tr key={record.id} className="hover:bg-nexova-surface">
              <td className="px-4 py-3 font-semibold text-nexova-primary">
                <Link
                  href={`/candidates/${encodeURIComponent(record.id)}?returnTo=${encodeURIComponent(returnTo)}`}
                  className="underline-offset-4 hover:underline focus-visible:underline"
                >
                  {record.full_name}
                </Link>
              </td>
              <td className="px-4 py-3 text-nexova-text-secondary">
                {record.position}
              </td>
              <td className="px-4 py-3">
                <StatusStageLabel status={record.status} />
              </td>
              <td className="px-4 py-3">
                <StatusStageLabel stage={record.stage} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
