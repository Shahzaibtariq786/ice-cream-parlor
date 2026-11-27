import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";
import { trackGuestOrder } from "../../services/orderService";
import { formatCurrency } from "../../utils/formatCurrency";

function TrackOrder() {
  const { orderNumber: routeOrderNumber } = useParams();
  const [orderNumber, setOrderNumber] = useState(routeOrderNumber || "");
  const [trackingToken, setTrackingToken] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fragmentToken = window.location.hash.slice(1);
    if (!fragmentToken) return;
    setTrackingToken(fragmentToken);
    window.history.replaceState({}, "", window.location.pathname);
    submitCredentials(routeOrderNumber, fragmentToken);
  }, [routeOrderNumber]);

  const submitCredentials = async (number = orderNumber, token = trackingToken) => {
    setLoading(true); setError(""); setOrder(null);
    try {
      const response = await trackGuestOrder({ orderNumber: number, trackingToken: token });
      setOrder(response.order);
    } catch (err) {
      setError(err.response?.data?.message || "Could not find this order.");
    } finally { setLoading(false); }
  };

  const handleSubmit = (e) => { e.preventDefault(); submitCredentials(); };
  return <section className="mx-auto max-w-3xl"><PageTitle title="Track a guest order" subtitle="Enter the order number and private tracking token from your receipt." />
    <form onSubmit={handleSubmit} className="mb-6 grid gap-3 rounded-xl bg-white p-5 sm:grid-cols-2">
      <label className="text-sm font-medium">Order number<input className="mt-1 w-full rounded border p-3" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} required placeholder="1010" /></label>
      <label className="text-sm font-medium">Tracking token<input className="mt-1 w-full rounded border p-3" value={trackingToken} onChange={(e) => setTrackingToken(e.target.value)} required placeholder="Paste private token" /></label>
      <button disabled={loading} className="rounded-lg bg-pink-600 px-4 py-3 font-semibold text-white disabled:opacity-60 sm:col-span-2">{loading ? "Looking up..." : "Find order"}</button>
      {error && <p className="text-sm text-red-700 sm:col-span-2">{error}</p>}
    </form>
    {order && <article className="rounded-xl border bg-white p-5"><div className="flex justify-between gap-3"><h2 className="text-lg font-bold">Order ID - {order.orderNumber}</h2><span className="capitalize">{String(order.status).replaceAll("_", " ")}</span></div><p className="mt-1 text-sm text-gray-500">{new Date(order.createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT</p><div className="my-4 space-y-2">{order.items.map((item, i) => <div key={i} className="flex justify-between text-sm"><span>{item.title} × {item.quantity}</span><span>{formatCurrency(item.subtotal)}</span></div>)}</div><p className="border-t pt-3 text-right font-bold">Total: {formatCurrency(order.totalAmount)}</p><p className="mt-3 text-sm text-gray-600">Delivery to: {order.recipient?.name}, {order.recipient?.address}</p></article>}
  </section>;
}
export default TrackOrder;
