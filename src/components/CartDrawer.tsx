import React from "react";
import { X, Trash2, ShoppingBag, ShieldCheck } from "lucide-react";
import { ICartItem } from "../types.js";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: ICartItem[];
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  checkoutCart: () => void;
}

export default function CartDrawer({ isOpen, onClose, cart, removeFromCart, clearCart, checkoutCart }: CartDrawerProps) {
  const totalPricing = cart.reduce((sum, item) => sum + item.selectedOption.price * item.quantity, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-drawer-container">
      {/* Backdrop overlay */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
      />

      {/* Floating container body */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10" id="cart-drawer-panel">
        <div className="w-screen max-w-md bg-[#0f111a] border-l border-indigo-500/20 shadow-[0_0_50px_rgba(0,0,0,0.6)] flex flex-col">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-indigo-500/10 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
              <ShoppingBag className="h-5 w-5 text-[#00f2fe]" />
              <span className="uppercase tracking-wider">Your Shopping Cart</span>
            </h2>
            <button
              onClick={onClose}
              className="p-2 -mr-2 rounded-lg text-gray-400 hover:text-white hover:bg-indigo-500/10 transition-colors"
              id="close-cart-btn"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart items list scrolling pane */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                <div className="p-4 rounded-full bg-indigo-500/5 border border-indigo-500/10 text-gray-400">
                  <ShoppingBag className="h-10 w-10 text-gray-500" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-300">Your cart is empty</h3>
                  <p className="text-xs text-gray-400 max-w-xs mt-1">
                    Select a gaming diamond package and top-up your player profile directly to populate the cart.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-400">Recharges ({cart.length})</span>
                  <button 
                    onClick={clearCart}
                    className="text-gray-400 hover:text-rose-400 font-medium transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                {cart.map((item, index) => (
                  <div 
                    key={index}
                    className="p-4 bg-[#121625] border border-indigo-500/10 hover:border-indigo-500/25 rounded-2xl flex items-start justify-between space-x-4 transition-all"
                  >
                    <img 
                      src={item.product.image} 
                      alt={item.product.title} 
                      className="w-12 h-12 rounded-xl object-cover border border-indigo-500/20 shrink-0"
                      referrerPolicy="no-referrer"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="font-extrabold text-xs text-white truncate">
                        {item.product.gameName}
                      </div>
                      <div className="text-[10px] text-gray-300 font-semibold truncate leading-none">
                        Option: <span className="text-cyan-400">{item.selectedOption.name}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 space-y-0.5 leading-tight font-mono">
                        <div>Player ID: <span className="text-yellow-400 font-bold">{item.playerId}</span></div>
                        {item.zoneId && <div>Zone ID: <span className="text-yellow-400 font-bold">{item.zoneId}</span></div>}
                        {item.server && <div>Server: <span className="text-yellow-400 font-bold">{item.server}</span></div>}
                      </div>
                      
                      <div className="flex items-center space-x-1 text-[11px] text-[#00f2fe] font-mono mt-2 leading-none">
                        <span>${item.selectedOption.price.toFixed(2)}</span>
                        {item.quantity > 1 && <span className="text-gray-400 text-[10px]">x {item.quantity}</span>}
                      </div>
                    </div>

                    <button
                      onClick={() => removeFromCart(index)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-rose-400 hover:bg-rose-500/5 transition-all self-start shrink-0 cursor-pointer"
                      title="Remove product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Pricing summary footer */}
          {cart.length > 0 && (
            <div className="border-t border-indigo-500/15 bg-indigo-950/20 p-6 space-y-4 shrink-0">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-400">
                  <span>Cart Subtotal</span>
                  <span className="text-white font-mono font-bold">${totalPricing.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Processing Fee</span>
                  <span className="text-emerald-400 font-mono">FREE</span>
                </div>
                <div className="border-t border-indigo-500/10 pt-2 flex justify-between items-baseline font-bold">
                  <span className="text-gray-200">GRAND TOTAL</span>
                  <span className="text-lg text-emerald-400 font-mono">${totalPricing.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={checkoutCart}
                className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-center text-[#0f111a] bg-gradient-to-r from-[#00f2fe] to-indigo-500 hover:from-[#00f2fe]/90 hover:to-indigo-500/90 hover:shadow-[0_0_20px_rgba(0,242,254,0.3)] transition-all cursor-pointer"
                id="cart-checkout-btn"
              >
                Proceed to Checkout
              </button>

              <div className="flex items-center justify-center space-x-1.5 text-[9px] text-gray-500 uppercase tracking-widest font-mono">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>Instant dispatch after validation</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
