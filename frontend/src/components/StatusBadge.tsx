import type { BookingStatus } from "../types";

const statusLabels: Record<BookingStatus, string> = {
  pending: "Ожидает",
  confirmed: "Подтверждено",
  cancelled: "Отменено"
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`status status-${status}`}>{statusLabels[status]}</span>;
}
