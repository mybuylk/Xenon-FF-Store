import React from "react";
import { Gamepad2, ShoppingCart, User, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { IUser, ICartItem } from "../types.js";

interface HeaderProps {
  currentView: string;
  setView: (view: string, extra?: { categoryId?: string; productId?: string }) => void;
  user: IUser | null;
  logout: () => void;
  cart: ICartItem[];
  setCartOpen: (open: boolean) => void;
}

export default function Header({ currentView, setView, user, logout, cart, setCartOpen }: HeaderProps) {
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-[#0f111a]/95 border-b border-indigo-500/20 backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div 
            onClick={() => setView("home")} 
            className="flex items-center space-x-2 cursor-pointer group"
            id="nav-logo"
          >
            <div className="relative p-2 bg-[#1a1e35] rounded-xl border border-indigo-500/30 group-hover:border-[#00f2fe] transition-all">
              <Gamepad2 className="h-6 w-6 text-[#00f2fe] group-hover:scale-110 transition-transform" />
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-cyan-500 rounded-xl blur-md opacity-20 group-hover:opacity-40 transition-opacity"></div>
            </div>
            <div>
              <span className="text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-[#00f2fe]">
                GAMING<span className="text-[#00f2fe]">R4D</span>
              </span>
              <div className="text-[9px] tracking-widest text-[#9ca3af] uppercase font-mono leading-none">Diamond Store</div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setView("home")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === "home" ? "bg-indigo-500/10 text-[#00f2fe]" : "text-gray-300 hover:text-white"
              }`}
              id="nav-home"
            >
              Home
            </button>
            <button
              onClick={() => setView("dashboard")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === "dashboard" ? "bg-indigo-500/10 text-[#00f2fe]" : "text-gray-300 hover:text-white"
              }`}
              id="nav-dashboard"
            >
              Order Tracking
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            
            {/* Admin Panel Access */}
            {user && user.role === "admin" && (
              <button
                onClick={() => setView("admin")}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-950/20 text-red-400 hover:bg-red-900/30 hover:border-red-400 transition-all text-xs font-semibold ${
                  currentView === "admin" ? "shadow-[0_0_15px_rgba(239,68,68,0.25)] border-red-500 bg-red-950/40" : ""
                }`}
                id="header-admin-btn"
              >
                <ShieldCheck className="h-4 w-4 animate-pulse text-red-500" />
                <span className="hidden sm:inline">Admin Panel</span>
              </button>
            )}

            {/* Shopping Cart Button */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 text-gray-300 hover:text-white hover:bg-indigo-500/10 rounded-xl transition-all border border-transparent hover:border-indigo-500/20"
              id="header-cart-btn"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-[10px] font-bold text-white ring-1 ring-[#0f111a] animate-bounce">
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* User Session Interface */}
            {user ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setView("dashboard")}
                  className="flex items-center space-x-1.5 p-1.5 sm:px-3 text-gray-300 hover:text-white rounded-xl bg-[#161a30] border border-indigo-500/10 hover:border-indigo-500/30 transition-all text-sm font-medium"
                  id="header-user-btn"
                >
                  <User className="h-4 w-4 text-[#00f2fe]" />
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.username}</span>
                </button>
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-rose-400 rounded-xl hover:bg-rose-500/10 transition-colors border border-transparent hover:border-rose-500/20"
                  title="Logout"
                  id="header-logout-btn"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setView("login")}
                className="flex items-center space-x-1 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-wide border border-[#00f2fe]/40 bg-gradient-to-r from-indigo-600/20 to-cyan-500/20 text-[#00f2fe] hover:from-[#4f46e5] hover:to-[#06b6d4] hover:text-white hover:shadow-[0_0_15px_rgba(0,242,254,0.3)] transition-all cursor-pointer"
                id="header-login-btn"
              >
                <User className="h-4 w-4" />
                <span>Login</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
