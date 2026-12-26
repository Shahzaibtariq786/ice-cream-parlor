import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SmoothScroll from "../components/common/SmoothScroll";

function CustomerLayout() {
  const { pathname } = useLocation();

  // The homepage is made of colored bands that run edge to edge, so it gets no
  // padding. Every other storefront page keeps the padded container.
  const isHome = pathname === "/";

  return (
    <SmoothScroll>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className={isHome ? "w-full flex-1" : "mx-auto w-full flex-1 px-5 py-8"}>
          <Outlet />
        </main>
        <Footer />
      </div>
    </SmoothScroll>
  );
}

export default CustomerLayout;