
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Header from "./components/Header.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

import Contact from "./pages/Contact";
import Checkout from "./pages/Checkout.jsx";
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import Cart from "./pages/Cart.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import BookDetails from "./pages/BookDetails.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import Account from "./pages/Account.jsx";

import Blog from "./pages/Blog.jsx";
import BlogDetails from "./pages/BlogDetails.jsx";

import { StoreProvider } from "./context/StoreContext.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Header />
        <Navbar />

        <Routes>
          {/* HOME */}
          <Route path="/" element={<Home />} />

          {/* SHOP */}
          <Route path="/shop" element={<Shop />} />
          <Route path="/book/:id" element={<BookDetails />} />

          {/* SHOPPING */}
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />

          {/* ACCOUNT */}
          <Route path="/account" element={<Account />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* BLOG */}
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetails />} />

          {/* CONTACT */}
          <Route path="/contact" element={<Contact />} />
        </Routes>

        <Footer />
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
