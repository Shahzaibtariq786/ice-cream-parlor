to place and order after cart has been created use following example on the:

/api/orders

{
  "orderPlacer": {
    "name": "Muzammil",
    "email": "muzammil_123@gmail.com",
    "phone": "03001234567",
    "whatsapp": "03001234567",
    "address": "Main Road, Multan",
    "note": "Please call me when you reach the delivery place."
  },
  "recipient": {
    "name": "Zain",
    "email": "zain_shop@gmail.com",
    "phone": "03111234567",
    "whatsapp": "03111234567",
    "address": "Street 5, Multan",
    "note": "Happy birthday! Zain."
  }
}

OPTION 2:
I liked this approach. I would like to include a few things:
1) Make sure the user can change orderPlacer details even if they are prefilled already using the logged in user. 
details.
2) There should be an option for the order receiver like same as order placer. Selecting that option will 
automatically fill the order placer info and user will not have to enter those details again.
3) There should be a clear message at the checkout page that delivery is available currently only in "Multan"
or some similar friendly message. So that outside city customers know that no delivery is available outside multan.
4) All your details are good: 
A success message.
Order number, such as Order ID – 1010.
Order status, such as Pending.
Order date.
Customer information.
Recipient information.
Ordered products.
Quantities.
Unit prices.
Subtotal.
Delivery fee.
Total amount.
Customer note, if provided.

Make sure the order date is shown in Pakistani date pattern. So customers should easily understand the date and time.

4) I prefer the Option A: Print / Save as PDF
5) Will customers receive their order details by email?
Order receipt on the website
The customer sees the complete order on the Thank You page and can print or save it as PDF. We will implement this
6) Option B — Fetch the order from the backend
- Navigate using the order number or order ID.
- Fetch the order from MongoDB when the page loads.
- Refreshing the page is supported.
Limitation: it requires an additional API request and a suitable authorization mechanism.
Also I want before the customer close the tab. It should see a popup that make sure to save the order details
or take a screenshot. So in case of any issues you can get in touch with us.