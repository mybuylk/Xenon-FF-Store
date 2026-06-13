import React, { useState, useEffect } from "react";
import Header from "./components/Header.js";
import CartDrawer from "./components/CartDrawer.js";
import Home from "./pages/Home.js";
import ProductDetail from "./components/ProductDetail.js";
import Dashboard from "./pages/Dashboard.js";
import Login from "./pages/Login.js";
import Admin from "./pages/Admin.js";
import { ICategory, IProduct, IBanner, IUser, ICartItem } from "./types.js";
import { Gamepad2, ShieldCheck, Mail, Heart } from "lucide-react";

export default function App() {
  // Navigation / Router state
  const [currentView, setCurrentView] = useState<string>("home");
  
  // Selection references
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  
  // Auth state
  const [user, setUser] = useState<IUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("g4d_token"));

  // Cart State
  const [cart, setCart] = useState<ICartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Database metadata
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [banners, setBanners] = useState<IBanner[]>([]);
  const [loading, setLoading] = useState(false);

  // Initialize and load core records
  useEffect(() => {
    fetchCategories();
    fetchProducts();
    fetchBanners();
    if (token) {
      loadUserProfile(token);
    }
  }, [token]);

  const loadUserProfile = async (authToken: string) => {
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
      } else {
        // Token is invalid/expired
        logout();
      }
    } catch {
      logout();
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (res.ok) setCategories(data);
    } catch (err) {
      console.error("Failed fetching categories metadata:", err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (res.ok) setProducts(data);
    } catch (err) {
      console.error("Failed fetching products catalog:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBanners = async () => {
    try {
      const res = await fetch("/api/banners");
      const data = await res.json();
      if (res.ok) setBanners(data);
    } catch (err) {
      console.error("Failed fetching banners catalog:", err);
    }
  };

  const setView = (view: string, extra?: { productId?: string; orderNumber?: string }) => {
    setCurrentView(view);
    if (extra?.productId) {
      setSelectedProductId(extra.productId);
    }
    // Auto scroll back to peak on view triggers
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const login = (authToken: string, loggedInUser: IUser) => {
    localStorage.setItem("g4d_token", authToken);
    setToken(authToken);
    setUser(loggedInUser);
  };

  const logout = () => {
    localStorage.removeItem("g4d_token");
    setToken(null);
    setUser(null);
    setView("home");
  };

  // --- CART OPERATIONS ---
  const addToCart = (item: ICartItem) => {
    setCart([...cart, item]);
    setCartOpen(true);
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCart([]);
  };

  const checkoutCart = () => {
    setCartOpen(false);
    // Standard topup design is highly product centered. Take the first item in cart
    // and guide user to finalize their payments on the dedicated details view.
    if (cart.length > 0) {
      setSelectedProductId(cart[0].product._id);
      setView("product");
    }
  };

  // Locate product record currently selected
  const activeProduct = products.find((p) => p._id === selectedProductId);

  return (
    <div className="min-h-screen bg-[#0a0b12] text-white flex flex-col font-sans selection:bg-[#00f2fe] selection:text-black">
      
      {/* Header bar Navigation */}
      <Header
        currentView={currentView}
        setView={setView}
        user={user}
        logout={logout}
        cart={cart}
        setCartOpen={setCartOpen}
      />

      {/* Slide-over cart list */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
        checkoutCart={checkoutCart}
      />

      {/* Main Page Layout Switcher */}
      <main className="flex-1">
        {currentView === "home" && (
          <Home
            categories={categories}
            products={products}
            banners={banners}
            loading={loading}
            onSelectProduct={(p) => setView("product", { productId: p._id })}
          />
        )}

        {currentView === "product" && activeProduct && (
          <ProductDetail
            product={activeProduct}
            onBack={() => setView("home")}
            addToCart={addToCart}
            setView={setView}
          />
        )}

        {currentView === "dashboard" && (
          <Dashboard
            user={user}
            token={token}
            setView={setView}
          />
        )}

        {currentView === "login" && (
          <Login
            onAuthSuccess={login}
            setView={setView}
          />
        )}

        {currentView === "admin" && (
          <Admin
            token={token}
            categories={categories}
            refreshCategories={fetchCategories}
            products={products}
            refreshProducts={fetchProducts}
            banners={banners}
            refreshBanners={fetchBanners}
          />
        )}
      </main>

      {/* Premium Dark Esports Footer */}
      <footer className="bg-[#0c0d16] border-t border-indigo-500/10 py-10 text-xs text-gray-500 text-center space-y-4 font-sans ml-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-2 justify-center sm:justify-start">
            <Gamepad2 className="h-5 w-5 text-[#00f2fe]" />
            <span className="font-extrabold text-white uppercase tracking-wider text-sm">
              GAMING<span className="text-[#00f2fe]">R4D</span>
            </span>
          </div>

          <p className="text-gray-400">
            &copy; 2026 Gaming R4D Diamond Store. All platform credit assets are registered trademarks of their respective publisher corporations.
          </p>

          <div className="flex items-center justify-center space-x-1.5 text-[10px] text-gray-500 uppercase font-mono">
            <ShieldCheck className="h-4 w-4 text-[#00f2fe]" />
            <span>Secure Topup Desk</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

