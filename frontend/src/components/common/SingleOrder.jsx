
const SingleOrder = (orderNo, orderId, orderDate, orderItems, orderPrice, orderAddress, orderStatus) => {
  return (
    <tr key={orderId} className="singleOrder">
        <td>{orderNo}</td>
        <td>{orderId}</td>
        <td>{orderDate}</td>
        <td>{orderItems}</td>
        <td>{orderPrice}</td>
        <td>{orderAddress}</td>
        <td>{orderStatus}</td>
    </tr>
  )
}

export default SingleOrder