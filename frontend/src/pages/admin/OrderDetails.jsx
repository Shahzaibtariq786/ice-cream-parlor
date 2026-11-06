import { useParams } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";

function OrderDetails() {
  const { id } = useParams();
  return <section><PageTitle title="Order Details" subtitle={`Order reference: ${id}`} /><p className="rounded-lg bg-white p-5 text-gray-600">The selected order details will be loaded here later.</p></section>;
}

export default OrderDetails;
