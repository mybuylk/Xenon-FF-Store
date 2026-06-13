import React, { useState, useEffect } from "react";
import { Search, ShoppingBag, Clock, AlertCircle, CheckCircle, Calendar, RefreshCw } from "lucide-react";
import { IOrder, IUser } from "../types.js";

interface DashboardProps {
  user: IUser | null;
  token: string | null;
  setView: (view: string) => void;
}

export default function Dashboard({ user, token, setView }: DashboardProps) {
  // Guest order tracking states
  const [trackOrderNumber, setTrackOrderNumber] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<IOrder | null>(null);
  
  // Logged-in history states
  const [orderHistory, setOrderHistory] = useState<IOrder[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [trackLoading, setTrackLoading] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState("");
  const [trackErrorMsg, setTrackErrorMsg] = useState("");

  useEffect(() => {
    if (user && token) {
      fetchOrderHistory();
    }
  }, [user, token]);

  const fetchOrderHistory = async () => {
    setHistoryLoading(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/orders/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch purchase histories.");
      }
      setOrderHistory(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to sync checkout database.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleTrackGuestOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackErrorMsg("");
    setTrackedOrder(null);

    if (!trackOrderNumber.trim()) {
      setTrackErrorMsg("Order Reference ID is required.");
      return;
    }

    setTrackLoading(true);
    try {
      let url = `/api/orders/track/${trackOrderNumber.trim().toUpperCase()}`;
      if (trackEmail.trim()) {
        url += `?email=${encodeURIComponent(trackEmail.trim())}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Order not found. Please review the inputs.");
      }

      setTrackedOrder(data);
    } catch (err: any) {
      setTrackErrorMsg(err.message || "Order tracking failed.");
    } finally {
      setTrackLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 uppercase tracking-widest leading-none">
            <Clock className="w-3 h-3 animate-pulse text-amber-400" />
            <span>Awaiting Payment</span>
          </span>
        );
      case "processing":
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 uppercase tracking-widest leading-none">
            <RefreshCw className="w-3 h-3 animate-spin text-cyan-400" />
            <span>Processing Recharge</span>
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 uppercase tracking-widest leading-none">
            <CheckCircle className="w-3 h-3 text-emerald-500" />
            <span>Credits Dispatched</span>
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-rose-300 bg-rose-500/10 border border-rose-500/20 uppercase tracking-widest leading-none">
            <AlertCircle className="w-3 h-3 text-rose-500" />
            <span>Cancelled / Failed</span>
          </span>
        );
      default:
        return <span className="uppercase text-xs font-mono">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 pb-16" id="dashboard-page-view">
      
      {/* 2-Column Split: Guest Tracking VS User Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Guest Tracker Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#0f111a] border border-indigo-500/15 rounded-2xl p-6 sm:p-8 shadow-xl space-y-5">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                Instant Guest Tracker
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Check top-up status anonymous checkout orders. Enter your core order keys.
              </p>
            </div>

            <form onSubmit={handleTrackGuestOrder} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                  Order Reference ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={trackOrderNumber}
                  onChange={(e) => setTrackOrderNumber(e.target.value)}
                  placeholder="e.g. G4D-123456-9912"
                  className="w-full bg-[#161a30] border border-indigo-500/20 rounded-xl px-4 py-3 text-xs text-white uppercase placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                  id="track-order-number"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-1">
                  Billing Email Address
                </label>
                <span className="text-[10px] text-gray-500 block mb-2">(Optional verification check)</span>
                <input
                  type="email"
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-[#161a30] border border-indigo-500/20 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                  id="track-order-email"
                />
              </div>

              {trackErrorMsg && (
                <div className="flex items-start space-x-2 p-3 rounded-lg bg-rose-500/10 text-[11px] text-rose-400 border border-rose-500/20">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{trackErrorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={trackLoading}
                className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 hover:shadow-[0_0_15px_rgba(79,70,229,0.30)] transition-all cursor-pointer disabled:opacity-50"
                id="btn-track-submit"
              >
                <Search className="h-4 w-4" />
                <span>{trackLoading ? "Searching Order..." : "Locate My Order"}</span>
              </button>
            </form>
          </div>

          {/* Prompt User Login if anonymous */}
          {!user && (
            <div className="bg-gradient-to-br from-[#12162a] to-indigo-950/40 border border-indigo-500/10 rounded-2xl p-6 text-center space-y-4 shadow-lg">
              <h4 className="text-xs font-extrabold text-[#00f2fe] uppercase tracking-widest">Register account</h4>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Log in or create a standard user profile to bind your orders log automatically without manually keying references.
              </p>
              <button
                onClick={() => setView("login")}
                className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold text-[#0e111a] bg-gradient-to-r from-[#00f2fe] to-indigo-400 hover:from-[#00f2fe]/90 hover:to-indigo-400/90 hover:shadow-[0_0_15px_rgba(0,242,254,0.2)] transition-all cursor-pointer"
              >
                Sign In Now
              </button>
            </div>
          )}
        </div>

        {/* Right column: Main content body */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Guest Search Display Outcomes */}
          {trackedOrder && (
            <div className="bg-[#0f111a] border border-[#00f2fe]/35 rounded-2xl p-6 sm:p-8 shadow-[0_0_35px_rgba(0,242,254,0.1)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-indigo-500/10 pb-4 gap-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                    Tracked Order Record
                  </h3>
                  <div className="text-base sm:text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[#00f2fe] font-mono">
                    {trackedOrder.orderNumber}
                  </div>
                </div>
                <div>{getStatusBadge(trackedOrder.orderStatus)}</div>
              </div>

              {/* Detail fields mapping */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-sans">
                <div className="bg-[#121625] p-3 rounded-xl border border-indigo-500/5">
                  <div className="text-gray-500 font-bold uppercase text-[9px] tracking-wide">Target Game</div>
                  <div className="text-white font-bold mt-1 uppercase text-[11px]">{trackedOrder.gameName}</div>
                </div>
                <div className="bg-[#121625] p-3 rounded-xl border border-indigo-500/5">
                  <div className="text-gray-500 font-bold uppercase text-[9px] tracking-wide" id="track-details-player">Player / Character ID</div>
                  <div className="text-yellow-400 font-bold font-mono mt-1 text-[11px]">{trackedOrder.playerId}</div>
                </div>
                {trackedOrder.zoneId && (
                  <div className="bg-[#121625] p-3 rounded-xl border border-indigo-500/5">
                    <div className="text-gray-500 font-bold uppercase text-[9px] tracking-wide">Zone ID</div>
                    <div className="text-[#00f2fe] font-bold font-mono mt-1 text-[11px]">{trackedOrder.zoneId}</div>
                  </div>
                )}
                {trackedOrder.server && (
                  <div className="bg-[#121625] p-3 rounded-xl border border-indigo-500/5">
                    <div className="text-gray-500 font-bold uppercase text-[9px] tracking-wide">Server Region</div>
                    <div className="text-cyan-400 font-bold mt-1 text-[11px]">{trackedOrder.server}</div>
                  </div>
                )}
                <div className="bg-[#121625] p-3 rounded-xl border border-indigo-500/5">
                  <div className="text-gray-500 font-bold uppercase text-[9px] tracking-wide">Order Created</div>
                  <div className="text-gray-300 font-bold mt-1 text-[10px]">
                    {new Date(trackedOrder.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                <div className="bg-[#121625] p-3 rounded-xl border border-indigo-500/5">
                  <div className="text-gray-500 font-bold uppercase text-[9px] tracking-wide">Payment Status</div>
                  <div className="text-white mt-1 text-[10px]">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${trackedOrder.paymentStatus === "paid" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-rose-400 border border-rose-500/20"}`}>
                      {trackedOrder.paymentStatus.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="bg-[#121625] p-3 rounded-xl border border-indigo-500/5 col-span-2">
                  <div className="text-gray-500 font-bold uppercase text-[9px] tracking-wide">Submitted Reference Proof</div>
                  <div className="text-gray-400 font-mono mt-1 text-[10px] truncate">
                    {trackedOrder.transactionId || "Proof verification required."}
                  </div>
                </div>
              </div>

              {/* Items in the list */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300">Ordered packages</h4>
                <div className="space-y-2">
                  {trackedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-[#121526]/40 border border-indigo-500/10 rounded-xl text-xs">
                      <div>
                        <div className="font-bold text-white">{item.productTitle}</div>
                        <div className="text-[10px] text-[#00f2fe] mt-0.5">{item.optionName}</div>
                      </div>
                      <div className="text-emerald-400 font-mono font-bold">${item.price.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grand total summary */}
              <div className="flex justify-between items-baseline bg-indigo-950/20 p-4 rounded-xl border border-indigo-500/10">
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wide">Total price:</span>
                <span className="text-lg text-emerald-400 font-black font-mono">${trackedOrder.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* User Order History Log (if logged in) */}
          {user && (
            <div className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-indigo-500/10 pb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                    Purchases History log
                  </h3>
                  <p className="text-xs text-gray-400">Review historic recharges bound to your inbox.</p>
                </div>
                <button
                  onClick={fetchOrderHistory}
                  disabled={historyLoading}
                  className="p-2 rounded-lg bg-indigo-500/10 text-gray-300 hover:text-white hover:bg-indigo-500/20 transition-all cursor-pointer"
                  title="Reload history"
                >
                  <RefreshCw className={`h-4 w-4 ${historyLoading ? "animate-spin" : ""}`} />
                </button>
              </div>

              {historyLoading ? (
                <div className="py-20 text-center">
                  <div className="inline-block animate-spin h-6 w-6 border-2 border-indigo-500 rounded-full border-t-transparent mb-2" />
                  <p className="text-xs font-mono text-gray-500">Syncing database log...</p>
                </div>
              ) : errorMsg ? (
                <div className="p-4 rounded-xl bg-rose-500/10 text-xs text-rose-400 border border-rose-500/20">
                  {errorMsg}
                </div>
              ) : orderHistory.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="h-10 w-10 text-gray-600 mx-auto" />
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300">No transactions recorded</h4>
                    <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1">
                      Once you proceed to checkout and recharge, record items automatically display in this history panel.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-gray-300 min-w-[500px]" id="orders-history-table">
                    <thead>
                      <tr className="border-b border-indigo-500/10 text-gray-500 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-3 px-2">Order Reference</th>
                        <th className="py-3 px-2">Game Service</th>
                        <th className="py-3 px-2">Player Account</th>
                        <th className="py-3 px-2">Total Paid</th>
                        <th className="py-3 px-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-500/5">
                      {orderHistory.map((order) => (
                        <tr 
                          key={order._id}
                          onClick={() => {
                            setTrackedOrder(order);
                            // Scroll to tracked element smoothly
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="hover:bg-indigo-500/5 cursor-pointer transition-colors"
                        >
                          <td className="py-4.5 px-2 font-mono text-[#00f2fe] font-bold uppercase truncate max-w-[120px]">
                            {order.orderNumber}
                          </td>
                          <td className="py-4.5 px-2">
                            <div className="text-white font-bold">{order.gameName}</div>
                            <div className="text-[10px] text-gray-500 font-mono">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="py-4.5 px-2">
                            <span className="font-mono text-yellow-400 font-semibold">{order.playerId}</span>
                            {order.zoneId && <span className="text-gray-500 font-mono text-[10px]"> ({order.zoneId})</span>}
                            {order.server && <span className="text-gray-500 font-mono text-[10px]"> ({order.server})</span>}
                          </td>
                          <td className="py-4.5 px-2 font-mono text-emerald-400 font-bold">
                            ${order.totalPrice.toFixed(2)}
                          </td>
                          <td className="py-4.5 px-2">
                            {getStatusBadge(order.orderStatus)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
