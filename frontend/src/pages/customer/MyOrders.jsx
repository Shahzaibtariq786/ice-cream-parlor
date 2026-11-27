import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";
import Loader from "../../components/common/Loader";
import { getMyOrders } from "../../services/orderService";
import { formatCurrency } from "../../utils/formatCurrency";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    getMyOrders().then((data) => setOrders(data.allOrders || []))
      .catch((err) => setError(err.response?.data?.message || "Could not load orders."))
      .finally(() => setLoading(false));
  }, []);
  return <section><PageTitle title="My Orders" subtitle="Your orders placed using your customer account." />
    {loading && <Loader message="Loading your orders..." />}
    {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
    {!loading && !error && !orders.length && <p className="rounded-lg bg-white p-5 text-gray-600">You have not placed any registered orders yet.</p>}
    <div className="space-y-4">{orders.map((order) => <article key={order._id} className="rounded-xl border border-pink-100 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-gray-800">Order ID - {order.orderNumber}</h2><p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT</p></div><span className="rounded-full bg-pink-50 px-3 py-1 text-sm capitalize text-pink-700">{String(order.status).replaceAll("_", " ")}</span></div>
      <div className="mt-3 flex items-center justify-between text-sm"><span>{order.items?.length || 0} product types</span><strong>{formatCurrency(order.totalAmount)}</strong></div>
    </article>)}</div>
  </section>;
}
export default MyOrders;
