import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Artisans from "./pages/Artisans";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import PaymentCallback from "./pages/PaymentCallback";
import Products from "./pages/Products";
import AdminDashboard from "./admin/pages/Dashboard";
import AdminProducts from "./admin/pages/Products";
import AdminUsers from "./admin/pages/Users";
import AdminImages from "./admin/pages/Images";
import AdminLogin from "./admin/components/login";
import AdminRegister from "./admin/components/register";
import ProtectedRoute from "./admin/components/ProtectedRoute";

import "./css/styles.css";
import "./css/footer.css";
import "./css/cart.css";
import "./css/checkout.css";
import "./css/art.css";
import "./css/bag.css";
import "./css/clay.css";
import "./css/jute.css";
import "./css/pasmina.css";
import "./css/slide.css";
import "./css/wall.css";
import "./css/wooden.css";

function AppContent() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <CartProvider>
      {!isAdmin && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/artisans" element={<Artisans />} />

        {/* Payment callback routes */}
        <Route path="/payment/esewa/success" element={<PaymentCallback />} />
        <Route path="/payment/esewa/failure" element={<PaymentCallback />} />

        {/* Product category routes — matched to actual DB categories */}
        <Route path="/steel" element={<Products category="Steel Items" title="Steel Items" />} />
        <Route path="/hulas" element={<Products category="Nepali Hulas" title="Nepali Hulas" />} />
        <Route path="/kasa" element={<Products category="Kasa" title="Kasa Items" />} />
        <Route path="/tama" element={<Products category="Tama" title="Tama Items" />} />
        <Route path="/pital" element={<Products category="Pital" title="Pital Items" />} />
        <Route path="/electronic" element={<Products category="Electronic Items" title="Electronic Items" />} />

        {/* Admin routes */}
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/register" element={<AdminRegister />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute><AdminProducts /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/images" element={<ProtectedRoute><AdminImages /></ProtectedRoute>} />
      </Routes>
      {!isAdmin && <Footer />}
    </CartProvider>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;