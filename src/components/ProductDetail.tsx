import React, { useState } from "react";
import { Sparkles, ShieldCheck, AlertCircle, CreditCard, Send, CheckCircle, Smartphone } from "lucide-react";
import { IProduct, IPricingOption, ICartItem } from "../types.js";

interface ProductDetailProps {
  product: IProduct;
  onBack: () => void;
  addToCart: (item: ICartItem) => void;
  setView: (view: string, extra?: { productId?: string; orderNumber?: string }) => void;
}

export default function ProductDetail({ product, onBack, addToCart, setView }: ProductDetailProps) {
  const [selectedOption, setSelectedOption] = useState<IPricingOption | null>(
    product.pricingOptions && product.pricingOptions.length > 0 ? product.pricingOptions[0] : null
  );
  
  // Game credentials
  const [playerId, setPlayerId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [server, setServer] = useState("Asia");
  
  // Checkout details
  const [userEmail, setUserEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Credit Card");

  // Flow State
  // "input" -> "unpaid_gateway" -> "completed"
  const [orderFlow, setOrderFlow] = useState<"input" | "unpaid_gateway" | "completed">("input");
  const [generatedOrder, setGeneratedOrder] = useState<any>(null);
  const [transactionId, setTransactionId] = useState("");
  const [senderAccount, setSenderAccount] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!playerId.trim()) {
      setErrorMsg("Please enter your Player/Character ID first.");
      return;
    }
    if (product.requiresZoneId && !zoneId.trim() && product.gameName === "Mobile Legends") {
      setErrorMsg("Zone ID is required for Mobile Legends accounts.");
      return;
    }
    if (!selectedOption) {
      setErrorMsg("Please select a top-up package option.");
      return;
    }
    if (!userEmail.trim()) {
      setErrorMsg("An email address is required to track your recharge status.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail,
          gameName: product.gameName,
          playerId,
          zoneId: product.gameName === "Mobile Legends" ? zoneId : "",
          server: product.gameName === "Genshin Impact" ? server : "",
          items: [
            {
              productId: product._id,
              productTitle: product.title,
              optionName: selectedOption.name,
              price: selectedOption.price,
              quantity: 1,
              diamondCount: selectedOption.diamondCount,
            }
          ],
          paymentMethod,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Order generation failed.");
      }

      setGeneratedOrder(data);
      setOrderFlow("unpaid_gateway");
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitPaymentProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    
    if (!transactionId.trim()) {
      setErrorMsg("Verification Reference ID is required to process your transaction.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: generatedOrder._id,
          transactionId: transactionId.trim(),
          senderAccount: senderAccount.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Verification proof rejected.");
      }

      setSuccessMsg(data.message);
      setOrderFlow("completed");
    } catch (err: any) {
      setErrorMsg(err.message || "Proof evaluation failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6" id="product-detail-view">
      {/* Back navigation button */}
      <button
        onClick={onBack}
        className="mb-6 flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-[#00f2fe] transition-colors"
        id="product-back-btn"
      >
        <span>&larr; Back to Products</span>
      </button>

      {/* Main Grid container */}
      {orderFlow === "input" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left / Center - Product Details and Package Selector */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Game Badge Header */}
            <div className="bg-[#121625] border border-indigo-500/10 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <img
                src={product.image}
                alt={product.title}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-indigo-500/20 shadow-lg shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-1">
                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] uppercase tracking-widest font-semibold">
                  {product.gameName}
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {product.title}
                </h1>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>

            {/* In-Game Account Identification Form */}
            <div className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-6 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 p-1.5 bg-[#1a1e35] text-[#00f2fe] border-b border-l border-indigo-500/25 rounded-bl-xl">
                <Sparkles className="h-4 w-4 animate-pulse" />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 mb-4 flex items-center space-x-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00f2fe]/25 text-[#00f2fe] font-mono text-xs font-bold leading-none">1</span>
                <span>Enter Player Game Credentials</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Player Game ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={playerId}
                    onChange={(e) => setPlayerId(e.target.value)}
                    placeholder="Enter Character ID"
                    className="w-full bg-[#161a30] border border-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                    id="input-player-id"
                  />
                </div>

                {product.gameName === "Mobile Legends" && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Zone ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      placeholder="e.g. 1234"
                      className="w-full bg-[#161a30] border border-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                      id="input-zone-id"
                    />
                  </div>
                )}

                {product.gameName === "Genshin Impact" && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Game Server <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={server}
                      onChange={(e) => setServer(e.target.value)}
                      className="w-full bg-[#161a30] border border-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00f2fe] transition-all"
                      id="input-server-select"
                    >
                      <option value="Asia">Asia Server</option>
                      <option value="America">America Server</option>
                      <option value="Europe">Europe Server</option>
                      <option value="TW_HK_MO">TW / HK / MO Server</option>
                    </select>
                  </div>
                )}
              </div>

              {product.instructions && (
                <div className="mt-4 flex items-start space-x-2 p-3 rounded-lg bg-indigo-500/5 text-[11px] text-gray-400 border border-indigo-500/10 leading-relaxed">
                  <AlertCircle className="h-4 w-4 text-[#00f2fe] shrink-0 mt-0.5" />
                  <span>{product.instructions}</span>
                </div>
              )}
            </div>

            {/* Select Top-up Package Container */}
            <div className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-6 shadow-xl">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 mb-4 flex items-center space-x-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00f2fe]/25 text-[#00f2fe] font-mono text-xs font-bold leading-none">2</span>
                <span>Select Recharge Package Option</span>
              </h3>

              {/* Package Grid Selection */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {product.pricingOptions.map((option) => {
                  const isSelected = selectedOption?.optionId === option.optionId;
                  return (
                    <div
                      key={option.optionId}
                      onClick={() => setSelectedOption(option)}
                      className={`relative cursor-pointer p-4 rounded-xl border transition-all duration-300 flex flex-col justify-between h-[100px] overflow-hidden ${
                        isSelected
                          ? "bg-gradient-to-br from-indigo-950/40 to-[#00f2fe]/10 border-[#00f2fe] shadow-[0_0_20px_rgba(0,242,254,0.15)] scale-102"
                          : "bg-[#121526]/80 border-indigo-500/15 hover:border-indigo-500/40 hover:bg-[#121526]"
                      }`}
                    >
                      <div className="font-bold text-sm text-white tracking-wide line-clamp-1">
                        {option.name}
                      </div>

                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-[10px] font-bold text-[#00f2fe] font-mono">
                          {option.diamondCount} Unit
                        </span>
                        <div>
                          {option.originalPrice && (
                            <span className="text-[9px] text-gray-500 line-through mr-1 font-mono">
                              ${option.originalPrice}
                            </span>
                          )}
                          <span className="text-xs font-bold text-emerald-400 font-mono">
                            ${option.price.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="absolute top-1 right-1">
                          <CheckCircle className="h-3 w-3 text-[#00f2fe]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Column - Billing, Payment, Actions */}
          <div className="space-y-6">
            
            {/* Setup Payment Gateway Option */}
            <div className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 flex items-center space-x-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00f2fe]/25 text-[#00f2fe] font-mono text-xs font-bold leading-none">3</span>
                <span>Select Payment Gateway</span>
              </h3>

              <div className="space-y-2">
                {[
                  { name: "Credit Card", desc: "Visa, Mastercard, JCB" },
                  { name: "Mobile Money", desc: "Orange Money, Mobile Wallet, Wave" },
                  { name: "Paypal", desc: "International Paypal checkout" },
                  { name: "Cryptocurrency", desc: "USDT / Binance Pay QR codes" },
                ].map((gate) => {
                  const isActive = paymentMethod === gate.name;
                  return (
                    <div
                      key={gate.name}
                      onClick={() => setPaymentMethod(gate.name)}
                      className={`cursor-pointer flex items-center justify-between p-3 rounded-xl border transition-all ${
                        isActive
                          ? "bg-indigo-950/30 border-[#00f2fe] text-white"
                          : "bg-[#121526]/50 border-indigo-500/10 text-gray-400 hover:border-indigo-500/25"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <CreditCard className={`h-4 w-4 ${isActive ? "text-[#00f2fe]" : "text-gray-500"}`} />
                        <div>
                          <div className="text-xs font-bold">{gate.name}</div>
                          <div className="text-[10px] text-gray-500">{gate.desc}</div>
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isActive ? "border-[#00f2fe]" : "border-gray-500"}`}>
                        {isActive && <div className="w-2 h-2 rounded-full bg-[#00f2fe]" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Email Notification binding */}
            <div className="bg-[#121625] border border-indigo-500/15 rounded-2xl p-6 shadow-xl space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300">
                Contact & Delivery Email
              </h3>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Verification receipt containing instructions and order updates will be delivered to this inbox.
              </p>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="address@example.com"
                className="w-full bg-[#0f111a] border border-indigo-500/20 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#00f2fe] transition-all"
                id="input-delivery-email"
              />
            </div>

            {/* Billing Summary Box */}
            <div className="bg-gradient-to-br from-[#12162a] to-[#1a1e35] border border-[#00f2fe]/20 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00f2fe] border-b border-indigo-500/10 pb-2">
                Top-Up Order Summary
              </h3>

              {selectedOption ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Service:</span>
                    <span className="text-white font-medium">{product.gameName} Recharge</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Selected Package:</span>
                    <span className="text-white font-semibold">{selectedOption.name}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Payment Gateway:</span>
                    <span className="text-white font-semibold">{paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Target Player:</span>
                    <span className="text-amber-400 font-mono font-bold truncate max-w-[120px]">
                      {playerId || "--"}
                    </span>
                  </div>
                  
                  <div className="border-t border-indigo-500/10 pt-2 flex justify-between items-baseline">
                    <span className="text-gray-300 font-bold uppercase tracking-wide">Total price:</span>
                    <span className="text-lg font-black text-emerald-400 font-mono">
                      ${selectedOption.price.toFixed(2)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">Please select an option to build order bill.</p>
              )}

              {errorMsg && (
                <div className="flex items-start space-x-2 p-3 rounded-lg bg-rose-500/10 text-[11px] text-rose-400 border border-rose-500/20">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                onClick={handleCreateOrder}
                disabled={isLoading}
                className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 hover:shadow-[0_0_20px_rgba(52,211,153,0.3)] transition-all cursor-pointer disabled:opacity-50"
                id="btn-recharge-submit"
              >
                <span>{isLoading ? "Generating Order..." : "Proceed to Payment"}</span>
                <Send className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-center space-x-1.5 text-[9px] text-gray-400 uppercase tracking-widest font-mono">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>SSL Secured Transactions</span>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Payment Gateway Evaluation Screen */}
      {orderFlow === "unpaid_gateway" && generatedOrder && (
        <div className="max-w-2xl mx-auto bg-[#0f111a] border border-indigo-500/25 rounded-2xl p-6 sm:p-10 shadow-[0_15px_40px_rgba(0,0,0,0.6)] space-y-6">
          <div className="text-center space-y-1">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 mb-2">
              <Smartphone className="h-6 w-6 animate-bounce" />
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight uppercase">
              Awaiting Payment Proof Validation
            </h2>
            <p className="text-xs text-gray-400">
              Order Reference ID: <span className="font-mono text-amber-400 font-semibold">{generatedOrder.orderNumber}</span>
            </p>
          </div>

          <div className="bg-[#121526] border border-indigo-500/10 p-5 rounded-xl space-y-4 text-xs leading-relaxed">
            <h4 className="font-bold text-gray-200 uppercase tracking-wider border-b border-indigo-500/10 pb-1.5">
              How To Recharge Your Account:
            </h4>
            
            {paymentMethod === "Credit Card" && (
              <div className="space-y-2">
                <p>Please register a standard credit/debit card transfer to our processing desk account:</p>
                <div className="bg-[#0b0c16]/80 p-3 rounded-lg border border-indigo-500/10 font-mono space-y-1 text-[11px] text-yellow-300">
                  <div>Bank Name: Diamond Topup Bank International</div>
                  <div>Account Number: 9811-0023-4556-1123</div>
                  <div>Account Holder: Gaming R4D Ltd</div>
                  <div>Amount to pay: ${generatedOrder.totalPrice.toFixed(2)} USD</div>
                </div>
              </div>
            )}

            {paymentMethod === "Mobile Money" && (
              <div className="space-y-2">
                <p>Transfer the precise amount via Mobile Wallet Transfer (Orange Money, Wave, MTN, GCash, or similar transfer):</p>
                <div className="bg-[#0b0c16]/80 p-3 rounded-lg border border-indigo-500/10 font-mono space-y-1 text-[11px] text-yellow-300">
                  <div>Gateway: Orange / Wave Global Transfer</div>
                  <div>Mobile Number: +1 (555) 763-2287</div>
                  <div>Recipient: GAMING R4D MERCHANT DESK</div>
                  <div>Amount to pay: ${generatedOrder.totalPrice.toFixed(2)} USD</div>
                </div>
              </div>
            )}

            {paymentMethod === "Paypal" && (
              <div className="space-y-2">
                <p>Send standard Paypal balance to our merchant email desk:</p>
                <div className="bg-[#0b0c16]/80 p-3 rounded-lg border border-indigo-500/10 font-mono space-y-1 text-[11px] text-yellow-300">
                  <div>Merchant Email: finance@gamingr4d.com</div>
                  <div>Payment Title: Top-up Order {generatedOrder.orderNumber}</div>
                  <div>Amount to pay: ${generatedOrder.totalPrice.toFixed(2)} USD</div>
                </div>
              </div>
            )}

            {paymentMethod === "Cryptocurrency" && (
              <div className="space-y-2 text-center">
                <p className="text-left">Send the exact amount in USDT (TRC20) to the address below, or scan containing payment protocol:</p>
                <div className="inline-block p-2 bg-white rounded-lg mb-2">
                  <div className="w-28 h-28 flex items-center justify-center bg-gray-100 border border-gray-300 text-black font-mono text-[9px]">
                    {/* Mock QR placeholder */}
                    <div className="text-center font-bold">
                      TRC20 Address<br />QR CODE
                    </div>
                  </div>
                </div>
                <div className="bg-[#0b0c16]/80 p-3 rounded-lg border border-indigo-500/10 font-mono text-[11px] text-yellow-300 text-left">
                  <div>Cryptocurrency networks: USDT (TRC-20 Networks Only)</div>
                  <div>Wallet Address: TY3m7dfSDF983mndSDFKJH7812hkjsf98</div>
                  <div>Amount: {generatedOrder.totalPrice.toFixed(2)} USDT</div>
                </div>
              </div>
            )}

            <p className="text-[10px] text-rose-400 mt-2 font-medium">
              💡 ALERT: Once you successfully finalize the transfer, enter your receipt/transaction reference number below. Our operators verify payments in 2-5 minutes to dispatch diamonds.
            </p>
          </div>

          {/* Verification form submission details */}
          <form onSubmit={handleSubmitPaymentProof} className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300 border-b border-indigo-500/10 pb-1.5 flex items-center space-x-1">
              <span>Enter Payment Reference Certificate</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Sender Wallet Account Name / Phone
                </label>
                <input
                  type="text"
                  value={senderAccount}
                  onChange={(e) => setSenderAccount(e.target.value)}
                  placeholder="e.g., John Doe / +33 064433"
                  className="w-full bg-[#161a30] border border-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                  id="sender-wallet-name"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Transaction Proof reference ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. TXN-10023456722"
                  className="w-full bg-[#161a30] border border-indigo-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                  id="transaction-ref-id"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-start space-x-2 p-3 rounded-lg bg-rose-500/10 text-[11px] text-rose-400 border border-rose-500/20 leading-relaxed">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setOrderFlow("input")}
                className="w-full sm:w-1/3 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider border border-indigo-500/30 text-gray-400 hover:text-white hover:bg-indigo-500/10 transition-all text-center"
              >
                Change Method
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-2/3 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0e111a] bg-gradient-to-r from-[#00f2fe] to-indigo-500 hover:from-[#00f2fe]/90 hover:to-indigo-500/90 hover:shadow-[0_0_20px_rgba(0,242,254,0.3)] transition-all flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-50"
                id="btn-confirm-proof"
              >
                <span>{isLoading ? "Verifying Reference..." : "Confirm & Send Proof"}</span>
              </button>
            </div>
          </form>
          
        </div>
      )}

      {/* Completed Success modal */}
      {orderFlow === "completed" && generatedOrder && (
        <div className="max-w-md mx-auto bg-[#0f111a] border border-emerald-500/30 rounded-2xl p-6 sm:p-10 text-center shadow-[0_20px_50px_rgba(16,185,129,0.15)] space-y-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-2">
            <CheckCircle className="h-8 w-8 text-[#10b981]" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-white uppercase tracking-tight">
              Order Received!
            </h1>
            <p className="text-xs text-gray-300">
              Your payment proof is currently undergoing verification.
            </p>
          </div>

          <div className="bg-[#121625] p-4 rounded-xl border border-indigo-500/10 text-xs text-left text-gray-300 space-y-2 font-sans">
            <div>
              <span className="text-gray-400">Order Ref:</span> <span className="font-mono text-[#00f2fe] font-semibold">{generatedOrder.orderNumber}</span>
            </div>
            <div>
              <span className="text-gray-400">Game:</span> <span className="text-white font-medium">{product.gameName}</span>
            </div>
            <div>
              <span className="text-gray-400">Target account:</span> <span className="text-amber-400 font-mono font-semibold">{playerId}</span>
              {product.gameName === "Mobile Legends" && zoneId && <span className="text-gray-400 font-mono"> ({zoneId})</span>}
              {product.gameName === "Genshin Impact" && server && <span className="text-gray-400 font-mono"> ({server})</span>}
            </div>
            <div>
              <span className="text-gray-400">Total Charged:</span> <span className="text-emerald-400 font-mono font-bold">${generatedOrder.totalPrice.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-gray-400">Operation Status:</span> <span className="px-2 py-0.5 rounded text-[9px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20">PROCESSING RECHARGE</span>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
            A registration invoice has been routed to <span className="text-[#00f2fe]">{userEmail}</span>. You can track this specific invoice on your dashboard anytime using your reference ID.
          </p>

          <button
            onClick={() => setView("dashboard")}
            className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            id="btn-goto-tracking"
          >
            Track Order Progress
          </button>
        </div>
      )}

    </div>
  );
}
