import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { createOrder, createGuestOrder } from "../../services/orderService";
import { formatCurrency } from "../../utils/formatCurrency";

const blankPerson = { name: "", email: "", phone: "", whatsapp: "", address: "", note: "" };

function Checkout() {
  const { user } = useAuth();
  const { cartItems, cartSubtotal, cartLoading, emptyCart } = useCart();
  const navigate = useNavigate();
  const [checkoutType, setCheckoutType] = useState("account");
  const [orderPlacer, setOrderPlacer] = useState({ ...blankPerson, email: user?.email || "" });
  const [recipient, setRecipient] = useState({ name: "", phone: "", whatsapp: "", address: "", note: "" });
  const [sameRecipient, setSameRecipient] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setOrderPlacer((previous) => ({
        ...previous,
        name: previous.name || user.username || "",
        email: previous.email || user.email || "",
      }));
    }
  }, [user]);

  const updatePlacer = (e) => setOrderPlacer((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const updateRecipient = (e) => setRecipient((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setError(""); setSubmitting(true);
    const finalRecipient = sameRecipient ? {
      name: orderPlacer.name, phone: orderPlacer.phone, whatsapp: orderPlacer.whatsapp,
      address: orderPlacer.address, note: orderPlacer.note,
    } : recipient;
    try {
      const payload = { orderPlacer, recipient: finalRecipient };
      let result;
      if (checkoutType === "account" && user) {
        result = await createOrder(payload);
      } else {
        payload.items = cartItems.map((item) => ({ productId: item.product._id, quantity: item.quantity }));
        result = await createGuestOrder(payload);
      }
      await emptyCart();
      navigate("/order-confirmation", { state: { order: result.order, trackingToken: result.trackingToken || null, guest: checkoutType === "guest" || !user } });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not place your order.");
    } finally { setSubmitting(false); }
  };

  if (cartLoading) return <p>Loading checkout...</p>;
  if (!cartItems.length) return <section><PageTitle title="Checkout" /><p>Your cart is empty. <Link className="text-pink-700 underline" to="/products">Browse products</Link></p></section>;

  const inputClass = "w-full rounded-lg border border-gray-300 px-3 py-2.5";
  const field = (label, name, value, onChange, required = false, type = "text") => (
    <label className="block text-sm font-medium text-gray-700">{label}
      <input className={`${inputClass} mt-1`} name={name} type={type} value={value || ""} onChange={onChange} required={required} />
    </label>
  );

  return (
    <section className="mx-auto max-w-5xl">
      <PageTitle title="Checkout" subtitle="Enter the details for your order and delivery." />
      <div className="mb-5 rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
        Delivery is currently arranged for Multan. Orders from other cities may require confirmation before dispatch.
      </div>
      {user && <div className="mb-6 rounded-xl bg-white p-4">
        <p className="font-semibold">How would you like to place this order?</p>
        <div className="mt-3 flex flex-wrap gap-5 text-sm">
          <label><input type="radio" checked={checkoutType === "account"} onChange={() => setCheckoutType("account")} /> Registered order (saved in My Orders)</label>
          <label><input type="radio" checked={checkoutType === "guest"} onChange={() => setCheckoutType("guest")} /> Guest order (private tracking link)</label>
        </div>
      </div>}
      {!user && <p className="mb-5 rounded-lg bg-pink-50 p-3 text-sm text-pink-900">You are checking out as a guest. Your email is required so you can identify your order details.</p>}
      {checkoutType === "guest" && user && <p className="mb-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">This order will not appear in My Orders. You will receive a private tracking link and can also look it up using your order number and tracking token.</p>}
      <form onSubmit={submit} className="grid gap-7 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">Person placing the order</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("Full name", "name", orderPlacer.name, updatePlacer, true)}
              {field("Email address", "email", orderPlacer.email, updatePlacer, true, "email")}
              {field("Phone number", "phone", orderPlacer.phone, updatePlacer, true, "tel")}
              {field("WhatsApp (optional)", "whatsapp", orderPlacer.whatsapp, updatePlacer, false, "tel")}
              <div className="sm:col-span-2">{field("Delivery address", "address", orderPlacer.address, updatePlacer, true)}</div>
              <label className="block text-sm font-medium text-gray-700 sm:col-span-2">Order note (optional)
                <textarea className={`${inputClass} mt-1`} name="note" rows="3" value={orderPlacer.note} onChange={updatePlacer} />
              </label>
            </div>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={sameRecipient} onChange={(e) => setSameRecipient(e.target.checked)} /> Recipient is the same as the person placing the order</label>
            {!sameRecipient && <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {field("Recipient name", "name", recipient.name, updateRecipient, true)}
              {field("Recipient phone", "phone", recipient.phone, updateRecipient, true, "tel")}
              {field("Recipient WhatsApp", "whatsapp", recipient.whatsapp, updateRecipient)}
              <div className="sm:col-span-2">{field("Recipient delivery address", "address", recipient.address, updateRecipient, true)}</div>
              <label className="block text-sm font-medium text-gray-700 sm:col-span-2">Recipient note
                <textarea className={`${inputClass} mt-1`} name="note" rows="2" value={recipient.note} onChange={updateRecipient} />
              </label>
            </div>}
          </div>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>
        <aside className="h-fit rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="my-4 space-y-3 text-sm">{cartItems.map((item) => <div key={item.product._id} className="flex justify-between gap-3"><span>{item.product.title} × {item.quantity}</span><span>{formatCurrency(item.product.price * item.quantity)}</span></div>)}</div>
          <div className="border-t pt-4 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(cartSubtotal)}</span></div><div className="mt-2 flex justify-between"><span>Delivery</span><span>Free</span></div><div className="mt-4 flex justify-between text-base font-bold"><span>Total</span><span className="text-pink-700">{formatCurrency(cartSubtotal)}</span></div></div>
          <button disabled={submitting} className="mt-6 w-full rounded-lg bg-pink-600 px-4 py-3 font-semibold text-white hover:bg-pink-700 disabled:opacity-60">{submitting ? "Placing order..." : "Place order"}</button>
        </aside>
      </form>
    </section>
  );
}
export default Checkout;
