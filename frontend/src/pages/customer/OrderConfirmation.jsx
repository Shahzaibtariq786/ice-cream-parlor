import { useEffect, useState } from "react";
import { Link, useLocation, useBlocker } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";
import { formatCurrency } from "../../utils/formatCurrency";

function OrderConfirmation() {
  const { state } = useLocation();
  
  const [saved, setSaved] = useState(false);
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    !saved && currentLocation.pathname !== nextLocation.pathname
  );
  const order = state?.order;
  const guest = Boolean(state?.guest);
  const token = state?.trackingToken;

  useEffect(() => {
    if (saved || blocker.state !== "blocked") return;
    const shouldLeave = window.confirm("Have you saved your order details? Leaving this page may make the guest tracking link difficult to recover.");
    if (shouldLeave) blocker.proceed();
    else blocker.reset();
  }, [saved, blocker]);

  useEffect(() => {
    if (saved) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved]);

  if (!order) return <section><PageTitle title="Order confirmation unavailable" /><p>This confirmation page was refreshed or opened without its order details. Please use your order tracking details or My Orders.</p><Link className="text-pink-700 underline" to="/my-orders">Go to My Orders</Link></section>;

  const trackingUrl = guest && token
    ? `${window.location.origin}/track-order/${order.orderNumber}#${token}`
    : null;
  const date = new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", day: "2-digit", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(order.createdAt));

  return <section className="mx-auto max-w-3xl">
    <div className="mb-6 rounded-xl bg-green-50 p-5 text-center"><p className="text-3xl">✓</p><h1 className="mt-2 text-2xl font-bold text-green-800">Order placed successfully!</h1><p className="mt-1 text-sm text-green-700">Thank you for choosing Sweet Scoops.</p></div>
    {guest && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-5"><h2 className="font-bold text-amber-900">Save your private tracking link</h2><p className="mt-2 text-sm text-amber-900">This order is not connected to a customer account. Keep this private link to view its status. You can also manually track it using the order number and tracking token.</p><a className="mt-3 inline-block break-all font-semibold text-pink-700 underline" href={trackingUrl}>{trackingUrl}</a><button onClick={() => navigator.clipboard.writeText(trackingUrl)} className="ml-3 mt-3 rounded bg-white px-3 py-2 text-sm">Copy link</button></div>}
    <div className="rounded-xl border bg-white p-6" id="order-receipt">
      <div className="flex flex-wrap justify-between gap-3 border-b pb-4"><div><p className="text-sm text-gray-500">Sweet Scoops receipt</p><h2 className="text-xl font-bold">Order ID - {order.orderNumber}</h2></div><div className="text-right text-sm"><p className="capitalize">{String(order.status).replaceAll("_", " ")}</p><p className="text-gray-500">{date} PKT</p></div></div>
      <div className="grid gap-5 py-5 sm:grid-cols-2"><div><h3 className="font-semibold">Order placed by</h3><p>{order.orderPlacer?.name}</p><p>{order.orderPlacer?.email}</p><p>{order.orderPlacer?.phone}</p><p>{order.orderPlacer?.address}</p></div><div><h3 className="font-semibold">Delivery recipient</h3><p>{order.recipient?.name}</p><p>{order.recipient?.phone}</p><p>{order.recipient?.address}</p></div></div>
      <h3 className="border-b pb-2 font-semibold">Items</h3>
      <div className="space-y-3 py-3">{order.items?.map((item, index) => <div key={`${item.product}-${index}`} className="flex justify-between gap-3 text-sm"><span>{item.title} × {item.quantity} <span className="text-gray-500">({formatCurrency(item.price)} each)</span></span><strong>{formatCurrency(item.subtotal)}</strong></div>)}</div>
      <div className="ml-auto max-w-xs space-y-2 border-t pt-4 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div><div className="flex justify-between"><span>Delivery fee</span><span>{formatCurrency(order.deliveryFee)}</span></div><div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatCurrency(order.totalAmount)}</span></div></div>
      {order.orderPlacer?.note && <p className="mt-5 text-sm"><strong>Note:</strong> {order.orderPlacer.note}</p>}
    </div>
    <div className="no-print mt-5 flex flex-wrap gap-3"><button onClick={() => window.print()} className="rounded-lg bg-pink-600 px-5 py-3 font-semibold text-white">Print / Save as PDF</button><label className="flex items-center gap-2 rounded-lg bg-white p-3 text-sm"><input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} /> I have saved my order details</label>{guest ? <Link to={`/track-order/${order.orderNumber}`} className="rounded-lg border px-5 py-3">Track order</Link> : <Link to="/my-orders" className="rounded-lg border px-5 py-3">My Orders</Link>}</div>
    {!saved && <p className="no-print mt-3 text-xs text-gray-500">Your browser may warn you before refreshing or closing this page until you confirm that you saved the receipt and tracking details.</p>}
    <style>{`@media print { body * { visibility: hidden !important; } #order-receipt, #order-receipt * { visibility: visible !important; } #order-receipt { position: absolute; left: 0; top: 0; width: 100%; border: 0; box-shadow: none; } .no-print { display: none !important; } }`}</style>
  </section>;
}
export default OrderConfirmation;
