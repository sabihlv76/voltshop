import type { OrderStatus } from "@/lib/config";

const styles: Record<OrderStatus, string> = {
  pending: "bg-warning/15 text-warning",
  paid: "bg-accent/15 text-accent",
  processing: "bg-accent/15 text-accent",
  shipped: "bg-[#7A3CFF]/15 text-[#a07bff]",
  delivered: "bg-success/15 text-success",
  cancelled: "bg-deal/15 text-deal",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>{status}</span>;
}
