
```
ice-cream-parlor
├─ backend
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ project_planning.md
│  ├─ server.js
│  ├─ src
│  │  ├─ app.js
│  │  ├─ config
│  │  │  └─ db.js
│  │  ├─ controllers
│  │  │  ├─ admin.controller.js
│  │  │  ├─ auth.controller.js
│  │  │  ├─ cart.controller.js
│  │  │  ├─ order.controller.js
│  │  │  └─ product.controller.js
│  │  ├─ middlewares
│  │  │  └─ auth.middleware.js
│  │  ├─ models
│  │  │  ├─ cart.model.js
│  │  │  ├─ counter.model.js
│  │  │  ├─ order.model.js
│  │  │  ├─ product.model.js
│  │  │  └─ users.model.js
│  │  ├─ routes
│  │  │  ├─ admin.route.js
│  │  │  ├─ auth.route.js
│  │  │  ├─ cart.route.js
│  │  │  ├─ order.route.js
│  │  │  └─ product.route.js
│  │  ├─ services
│  │  │  └─ storage.service.js
│  │  └─ utils
│  │     └─ getNextOrderNumber.js
│  └─ testing_details.md
└─ frontend
   ├─ eslint.config.js
   ├─ index.html
   ├─ package-lock.json
   ├─ package.json
   ├─ public
   │  ├─ favicon.svg
   │  └─ icons.svg
   ├─ README.md
   ├─ src
   │  ├─ App.jsx
   │  ├─ assets
   │  ├─ components
   │  │  ├─ admin
   │  │  │  └─ products
   │  │  │     ├─ AdminProductDetails.jsx
   │  │  │     └─ AllProducts.jsx
   │  │  ├─ common
   │  │  │  ├─ Button.jsx
   │  │  │  ├─ Icons.jsx
   │  │  │  ├─ Loader.jsx
   │  │  │  ├─ PageTitle.jsx
   │  │  │  ├─ Pagination.jsx
   │  │  │  ├─ SingleOrder.jsx
   │  │  │  ├─ StatusBadge.jsx
   │  │  │  └─ ThemeToggle.jsx
   │  │  ├─ layout
   │  │  │  ├─ Footer.jsx
   │  │  │  ├─ Navbar.jsx
   │  │  │  ├─ Sidebar.jsx
   │  │  │  └─ TopBar.jsx
   │  │  └─ products
   │  │     ├─ ProductCard.jsx
   │  │     └─ ProductGrid.jsx
   │  ├─ constants
   │  │  └─ orderStatus.js
   │  ├─ context
   │  │  ├─ AuthContext.jsx
   │  │  └─ CartContext.jsx
   │  ├─ hooks
   │  │  └─ useTheme.js
   │  ├─ index.css
   │  ├─ layouts
   │  │  ├─ AdminLayout.jsx
   │  │  └─ CustomerLayout.jsx
   │  ├─ main.jsx
   │  ├─ pages
   │  │  ├─ admin
   │  │  │  ├─ Dashboard.jsx
   │  │  │  ├─ ManageOrders.jsx
   │  │  │  ├─ ManageProducts.jsx
   │  │  │  └─ OrderDetails.jsx
   │  │  ├─ auth
   │  │  │  ├─ Login.jsx
   │  │  │  └─ Register.jsx
   │  │  └─ customer
   │  │     ├─ Cart.jsx
   │  │     ├─ Checkout.jsx
   │  │     ├─ Home.jsx
   │  │     ├─ MyOrders.jsx
   │  │     ├─ OrderConfirmation.jsx
   │  │     ├─ ProductDetails.jsx
   │  │     ├─ Products.jsx
   │  │     └─ TrackOrder.jsx
   │  ├─ routes
   │  │  └─ router.jsx
   │  ├─ services
   │  │  ├─ api.js
   │  │  ├─ authService.js
   │  │  ├─ cartService.js
   │  │  ├─ orderService.js
   │  │  └─ productService.js
   │  └─ utils
   │     └─ formatCurrency.js
   └─ vite.config.js

```