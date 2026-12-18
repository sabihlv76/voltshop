import { NextResponse, type NextRequest } from "next/server";
import { getOrder, markOrderPaid, markOrderPaymentFailed } from "@/lib/orders";
import { verifyPayment } from "@/lib/payments";

// Flutterwave sends the customer back here after mobile money payment.
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const txRef = sp.get("tx_ref") ?? "";
  const transactionId = sp.get("transaction_id");
  const status = sp.get("status");
  const order = getOrder(txRef);
  if (!order) return NextResponse.redirect(new URL("/", request.url));

  const back = new URL(`/order/${order.id}`, request.url);
  if (status === "cancelled" || !transactionId) {
    back.searchParams.set("payment", "failed");
    return NextResponse.redirect(back);
  }

  // Always verify with Flutterwave; the query string alone can be faked.
  if (await verifyPayment(transactionId, order)) {
    markOrderPaid(order.id, transactionId);
  } else {
    markOrderPaymentFailed(order.id);
    back.searchParams.set("payment", "failed");
  }
  return NextResponse.redirect(back);
}
