import PageTitle from "../../components/common/PageTitle";

function MyOrders() {
  return (
    <section>
      <PageTitle
        title="My Orders"
        subtitle="View your previous and current orders."
      />
      <p className="rounded-lg bg-white p-5 text-gray-600">
        Your order history will appear here.
      </p>
    </section>
  );
}

export default MyOrders;
