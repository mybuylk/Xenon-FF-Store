import React, { useState } from "react";
import { Search, Gamepad2, ShieldCheck, Zap, Headphones, ThumbsUp, Star } from "lucide-react";
import { ICategory, IProduct, IBanner } from "../types.js";
import BannerCarousel from "../components/BannerCarousel.js";

interface HomeProps {
  categories: ICategory[];
  products: IProduct[];
  banners: IBanner[];
  loading: boolean;
  onSelectProduct: (product: IProduct) => void;
}

export default function Home({ categories, products, banners, loading, onSelectProduct }: HomeProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Filtration logic: by search text and active category
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategoryId ? String(p.category) === selectedCategoryId || (typeof p.category === "object" && p.category._id === selectedCategoryId) : true;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.gameName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-12 pb-16" id="home-page-view">
      
      {/* 1. HERO PROMO SLIDER & BANNER SLIDE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <BannerCarousel banners={banners} setView={(view) => {}} />
      </section>

      {/* 2. GAME CATEGORIES ACCORDION / PILL GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border-l-4 border-[#00f2fe] pl-3">
          <h2 className="text-lg sm:text-2xl font-black text-white tracking-wider uppercase font-sans">
            Choose Your Game Platform
          </h2>
          <p className="text-xs text-gray-400">Select a specific title to isolate its package bundles.</p>
        </div>

        {/* Categories sliding container */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="categories-collection">
          {/* Default 'All Games' Option */}
          <div
            onClick={() => setSelectedCategoryId(null)}
            className={`cursor-pointer group relative rounded-2xl border p-4 transition-all duration-300 flex flex-col items-center justify-center text-center space-y-2 overflow-hidden h-[120px] ${
              selectedCategoryId === null
                ? "bg-indigo-950/40 border-[#00f2fe] shadow-[0_0_15px_rgba(0,242,254,0.15)] text-white"
                : "bg-[#111425]/60 border-indigo-500/10 hover:border-indigo-500/35 hover:bg-[#111425] text-gray-300"
            }`}
            id="cat-pill-all"
          >
            <div className={`p-2 rounded-xl transition-transform group-hover:scale-110 ${selectedCategoryId === null ? "bg-[#00f2fe]/10 text-[#00f2fe]" : "bg-gray-800 text-gray-400"}`}>
              <Gamepad2 className="h-6 w-6" />
            </div>
            <span className="font-extrabold text-xs sm:text-sm uppercase tracking-wider">All Games</span>
          </div>

          {/* Seeded individual game items */}
          {categories.map((cat) => {
            const isSelected = selectedCategoryId === cat._id;
            return (
              <div
                key={cat._id}
                onClick={() => setSelectedCategoryId(cat._id)}
                className={`cursor-pointer group relative rounded-2xl border p-4 transition-all duration-300 flex flex-col items-center justify-center text-center space-y-2 overflow-hidden h-[120px] ${
                  isSelected
                    ? "bg-indigo-950/40 border-[#00f2fe] shadow-[0_0_15px_rgba(0,242,254,0.15)] text-white"
                    : "bg-[#111425]/60 border-indigo-500/10 hover:border-indigo-500/35 hover:bg-[#111425] text-gray-300"
                }`}
                id={`cat-pill-${cat.slug}`}
              >
                {/* Background Game Image with opacity */}
                <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                  <img src={cat.image} alt="" className="w-full h-full object-cover" />
                </div>
                
                <div className="relative z-10 font-extrabold text-xs sm:text-sm uppercase tracking-wider">
                  {cat.name}
                </div>
                <div className="relative z-10 text-[9px] text-[#00f2fe] tracking-widest font-mono uppercase">
                  Recharge Now
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. PRODUCT CATALOG SEARCH & GRID SYSTEM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Catalog navigation & search filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-indigo-500/10 pb-5">
          <div className="border-l-4 border-indigo-500 pl-3">
            <h2 className="text-lg sm:text-2xl font-black text-white tracking-wider uppercase font-sans">
              Recharge Catalog
            </h2>
            <p className="text-xs text-gray-400">Secure instant diamonds package transactions.</p>
          </div>

          {/* Quick Search */}
          <div className="relative max-w-sm w-full" id="catalog-search-box">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search game top-ups..."
              className="w-full bg-[#111426] border border-indigo-500/15 rounded-xl px-10 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
            />
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-500" />
          </div>
        </div>

        {/* Products card grid */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="inline-block animate-spin h-8 w-8 border-4 border-indigo-500 rounded-full border-t-transparent mb-4" />
            <p className="text-sm font-mono text-gray-400 tracking-wider">Syncing gaming packages...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center bg-[#111425]/40 border border-indigo-500/10 rounded-2xl">
            <p className="text-sm text-gray-400 font-semibold mb-2">No game top-ups found</p>
            <p className="text-xs text-gray-500 max-w-md mx-auto">There are no catalog products associated with your search details or filtering categories.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="products-catalog-grid">
            {filteredProducts.map((p) => {
              // Extract lowest package baseline price
              const prices = p.pricingOptions && p.pricingOptions.length > 0
                ? p.pricingOptions.map((o) => o.price)
                : [];
              const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

              return (
                <div
                  key={p._id}
                  onClick={() => onSelectProduct(p)}
                  className="cursor-pointer group bg-[#111425]/80 border border-indigo-500/10 hover:border-[#00f2fe]/40 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_4px_25px_rgba(0,242,254,0.1)] flex flex-col justify-between h-full"
                >
                  {/* Card Thumbnail */}
                  <div className="relative h-[180px] overflow-hidden shrink-0">
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#111425] to-transparent z-10" />
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Active dispatch Badge */}
                    <span className="absolute top-3 left-3 z-20 flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-bold text-emerald-400 uppercase tracking-widest font-mono">
                      <Zap className="h-3 w-3 animate-pulse" />
                      <span>Instant</span>
                    </span>
                  </div>

                  {/* Card Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-mono leading-none">
                        {p.gameName}
                      </span>
                      <h3 className="font-extrabold text-white text-sm sm:text-base tracking-tight truncate">
                        {p.title}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    {/* Bottom transaction indicators */}
                    <div className="pt-2 flex items-center justify-between border-t border-indigo-500/5">
                      <div>
                        <div className="text-[9px] text-[#9ca3af] uppercase tracking-widest leading-none font-mono">Baseline Price</div>
                        <div className="text-emerald-400 font-mono font-black text-sm sm:text-base mt-1">
                          ${minPrice.toFixed(2)}
                        </div>
                      </div>
                      
                      <button className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-[#00f2fe] text-white transition-all shadow-md group-hover:shadow-[#00f2fe]/10 cursor-pointer">
                        Recharge
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. SEALS AND BRAND VALUE PROPOSITIONS */}
      <section className="bg-indigo-950/20 border-y border-indigo-500/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-[#00f2fe] shrink-0">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">100% Secure Transacting</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Every order is protected by SSL encryption and standard banking gateway checkouts. We process credentials without password entries.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-[#00f2fe] shrink-0">
                <Zap className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">Instant Dispatch</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Our system evaluates automated payment proofs within 2-5 minutes to push in-game credits directly to your wallet.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-[#00f2fe] shrink-0">
                <Headphones className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">24/7 Priority Support</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Have problems with UID input or transaction validation? Reach our priority live desk around the clock.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. USER TESTIMONIALS & TRUST CONVERSIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-1 justify-center px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">
            <ThumbsUp className="h-3 w-3 animate-pulse" />
            <span>Buyer Feedback</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-white uppercase tracking-wider">
            Verified Customer Reviews
          </h2>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Read experience metrics from high-frequency gaming players who buy their diamonds packs directly from us.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="testimonials-grid">
          {[
            {
              name: "AlphaBlade_GG",
              plat: "Mobile Legends MLBB",
              text: "Been searching for a solid ML topup outlet. Uploaded GCash proof and diamonds arrived in my ML account in exactly 3 minutes! Absolutely insane speed.",
              stars: 5,
            },
            {
              name: "Seph_Crystals",
              plat: "Genshin Impact UID",
              text: "Got Blessing of the Welkin Moon instantly under Welkin sale. Super secure UID method without account passwords. Highly recommended outlet!",
              stars: 5,
            },
            {
              name: "PUBG_Sniper99",
              plat: "PUBG Mobile Player",
              text: "UC packages are much cheaper compared to official platforms. First time buying and had a query, live customer team answered my email questions within 5 minutes.",
              stars: 5,
            }
          ].map((test, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-[#111425]/70 border border-indigo-500/10 relative shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Stars */}
                <div className="flex space-x-1 text-amber-400">
                  {Array.from({ length: test.stars }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs italic text-gray-300 leading-relaxed font-sans">
                  "{test.text}"
                </p>
              </div>

              <div className="border-t border-indigo-500/5 pt-3 mt-4 flex items-center justify-between">
                <span className="font-bold text-xs text-white">{test.name}</span>
                <span className="text-[10px] text-[#00f2fe] font-mono uppercase tracking-wide">
                  {test.plat}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
