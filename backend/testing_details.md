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