import { STATUS_LABEL, statusTone } from "@/lib/status";

export function StatusPill({
  status,
  labels,
}: {
  status: string;
  labels?: Record<string, string>;
}) {
  const tone = statusTone(status);
  return <span className={`pill ${tone}`.trim()}>{labels?.[status] || STATUS_LABEL[status] || status}</span>;
}
