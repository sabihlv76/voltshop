import { NextResponse, after, type NextRequest } from "next/server";
import { notifyPaymentReceived } from "@/lib/notify";
import { getOrder, markOrderPaid, markOrderPaymentFailed } from "@/lib/orders";
import { localePath } from "@/i18n/config";
import { verifyPayment } from "@/lib/payments";

// Flutterwave sends the customer back here after mobile money payment.
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const txRef = sp.get("tx_ref") ?? "";
  const transactionId = sp.get("transaction_id");
  const status = sp.get("status");
  const order = await getOrder(txRef);
  if (!order) return NextResponse.redirect(new URL("/", request.url));

  const back = new URL(localePath(order.locale, `/order/${order.id}`), request.url);
  if (status === "cancelled" || !transactionId) {
    back.searchParams.set("payment", "failed");
    return NextResponse.redirect(back);
  }

  // Always verify with Flutterwave; the query string alone can be faked.
  if (await verifyPayment(transactionId, order)) {
    const wasPaid = order.paymentStatus === "paid";
    await markOrderPaid(order.id, transactionId);
    // Alert once, even if the customer reloads this page.
    if (!wasPaid) {
      const paid = await getOrder(order.id);
      if (paid) after(() => notifyPaymentReceived(paid));
    }
  } else {
    await markOrderPaymentFailed(order.id);
    back.searchParams.set("payment", "failed");
  }
  return NextResponse.redirect(back);
}
