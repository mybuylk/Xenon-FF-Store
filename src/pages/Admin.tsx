import React, { useState, useEffect } from "react";
import { 
  TrendingUp, ShoppingBag, Users, Layers, Image as ImageIcon, 
  Trash2, Edit, Plus, Check, Clock, AlertCircle, RefreshCw, X, ShieldAlert 
} from "lucide-react";
import { ICategory, IProduct, IBanner, IOrder, IUser, IPricingOption } from "../types.js";

interface AdminProps {
  token: string | null;
  categories: ICategory[];
  refreshCategories: () => void;
  products: IProduct[];
  refreshProducts: () => void;
  banners: IBanner[];
  refreshBanners: () => void;
}

export default function Admin({ token, categories, refreshCategories, products, refreshProducts, banners, refreshBanners }: AdminProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "products" | "categories" | "banners" | "orders" | "users">("analytics");
  
  // Model lists loaded inside panels
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [users, setUsers] = useState<IUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Global Error/Success logs
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // CRUD Edit/Create Modals/States
  // 1. PRODUCT FORM STATE
  const [productEditing, setProductEditing] = useState<IProduct | null>(null);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [pTitle, setPTitle] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pImage, setPImage] = useState("");
  const [pCategory, setPCategory] = useState("");
  const [pStatus, setPStatus] = useState<"active" | "inactive">("active");
  const [pGameName, setPGameName] = useState("");
  const [pRequiresZoneId, setPRequiresZoneId] = useState(false);
  const [pInstructions, setPInstructions] = useState("");
  const [pOptions, setPOptions] = useState<IPricingOption[]>([
    { optionId: "opt_1", name: "100 Diamonds", price: 1.99, originalPrice: 2.49, diamondCount: 100 }
  ]);

  // 2. CATEGORY FORM STATE
  const [categoryEditing, setCategoryEditing] = useState<ICategory | null>(null);
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);
  const [cName, setCName] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cImage, setCImage] = useState("");
  const [cSlug, setCSlug] = useState("");

  // 3. BANNER FORM STATE
  const [bannerEditing, setBannerEditing] = useState<IBanner | null>(null);
  const [isBannerFormOpen, setIsBannerFormOpen] = useState(false);
  const [bTitle, setBTitle] = useState("");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bImage, setBImage] = useState("");
  const [bLink, setBLink] = useState("");
  const [bStatus, setBStatus] = useState<"active" | "inactive">("active");

  useEffect(() => {
    if (activeTab === "analytics") fetchAnalytics();
    if (activeTab === "products") refreshProducts();
    if (activeTab === "categories") refreshCategories();
    if (activeTab === "banners") refreshBanners();
    if (activeTab === "orders") fetchOrders();
    if (activeTab === "users") fetchUsers();
  }, [activeTab]);

  // --- API OPERATIONS ---
  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch("/api/admin/analytics", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load admin analytics.");
      setAnalyticsData(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to synchronize metrics.");
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOrders(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to sync order lists.");
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load user logs.");
    } finally {
      setLoadingUsers(false);
    }
  };

  // --- ORDERS WORKFLOW ---
  const handleUpdateOrderStatus = async (id: string, orderStatus: string, paymentStatus: string, transactionId = "") => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ orderStatus, paymentStatus, transactionId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Order reference status updated successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      fetchOrders();
    } catch (err: any) {
      setErrorMsg(err.message || "Status rewrite failed.");
    }
  };

  // --- USERS WORKFLOW ---
  const handleUpdateUserRole = async (id: string, role: string) => {
    try {
      const res = await fetch(`/api/admin/users/${id}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Security user role updated successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      fetchUsers();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to adjust access level.");
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm("Verify: Are you absolutely sure you want to delete this user profile?")) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("User account deleted successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      fetchUsers();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };


  // --- PRODUCTS CRUD WORKFLOW ---
  const handleOpenProductCreate = () => {
    setProductEditing(null);
    setPTitle("");
    setPDesc("");
    setPImage("https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop");
    setPCategory(categories[0]?._id || "");
    setPStatus("active");
    setPGameName("Mobile Legends");
    setPRequiresZoneId(true);
    setPInstructions("Please enter your Player ID and Zone ID.");
    setPOptions([
      { optionId: "ml_86", name: "86 Diamonds", price: 1.50, originalPrice: 2.00, diamondCount: 86 }
    ]);
    setIsProductFormOpen(true);
  };

  const handleOpenProductEdit = (p: IProduct) => {
    setProductEditing(p);
    setPTitle(p.title);
    setPDesc(p.description);
    setPImage(p.image);
    setPCategory(typeof p.category === "object" ? p.category._id : p.category);
    setPStatus(p.status);
    setPGameName(p.gameName);
    setPRequiresZoneId(p.requiresZoneId);
    setPInstructions(p.instructions || "");
    setPOptions([...p.pricingOptions]);
    setIsProductFormOpen(true);
  };

  const handleAddProductOptionRow = () => {
    const newId = `opt_${Date.now()}`;
    setPOptions([...pOptions, { optionId: newId, name: "New Diamond Offer", price: 4.99, originalPrice: 5.99, diamondCount: 200 }]);
  };

  const handleRemoveProductOptionRow = (index: number) => {
    setPOptions(pOptions.filter((_, i) => i !== index));
  };

  const handleUpdateProductOptionRow = (index: number, key: keyof IPricingOption, value: any) => {
    const updated = pOptions.map((opt, i) => {
      if (i === index) {
        return { ...opt, [key]: value };
      }
      return opt;
    });
    setPOptions(updated);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (pOptions.length === 0) {
      setErrorMsg("Please register at least one pricing option.");
      return;
    }

    try {
      const url = productEditing ? `/api/products/${productEditing._id}` : "/api/products";
      const method = productEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: pTitle,
          description: pDesc,
          image: pImage,
          category: pCategory,
          status: pStatus,
          gameName: pGameName,
          requiresZoneId: pRequiresZoneId,
          instructions: pInstructions,
          pricingOptions: pOptions
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to commit package edits.");

      setSuccessMsg(productEditing ? "Product updated successfully." : "New top-up product registered.");
      setTimeout(() => setSuccessMsg(""), 3000);
      setIsProductFormOpen(false);
      refreshProducts();
    } catch (err: any) {
      setErrorMsg(err.message || "Operation failed.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Verify: Are you sure you want to delete this game package?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Product package deleted successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      refreshProducts();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };


  // --- CATEGORIES CRUD WORKFLOW ---
  const handleOpenCategoryCreate = () => {
    setCategoryEditing(null);
    setCName("");
    setCDesc("");
    setCImage("https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop");
    setCSlug("");
    setIsCategoryFormOpen(true);
  };

  const handleOpenCategoryEdit = (cat: ICategory) => {
    setCategoryEditing(cat);
    setCName(cat.name);
    setCDesc(cat.description || "");
    setCImage(cat.image);
    setCSlug(cat.slug);
    setIsCategoryFormOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = categoryEditing ? `/api/categories/${categoryEditing._id}` : "/api/categories";
      const method = categoryEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: cName, description: cDesc, image: cImage, slug: cSlug })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not register category.");

      setSuccessMsg(categoryEditing ? "Category updated." : "New game platform category registered.");
      setTimeout(() => setSuccessMsg(""), 3000);
      setIsCategoryFormOpen(false);
      refreshCategories();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm("Verify: Confirm category removal?")) return;
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Category removed from db.");
      setTimeout(() => setSuccessMsg(""), 3000);
      refreshCategories();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed deleting category.");
    }
  };


  // --- BANNERS CRUD WORKFLOW ---
  const handleOpenBannerCreate = () => {
    setBannerEditing(null);
    setBTitle("");
    setBSubtitle("");
    setBImage("https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop");
    setBLink("");
    setBStatus("active");
    setIsBannerFormOpen(true);
  };

  const handleOpenBannerEdit = (ban: IBanner) => {
    setBannerEditing(ban);
    setBTitle(ban.title);
    setBSubtitle(ban.subtitle || "");
    setBImage(ban.image);
    setBLink(ban.link || "");
    setBStatus(ban.status);
    setIsBannerFormOpen(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = bannerEditing ? `/api/banners/${bannerEditing._id}` : "/api/banners";
      const method = bannerEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title: bTitle, subtitle: bSubtitle, image: bImage, link: bLink, status: bStatus })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Carousel banners database modified.");
      setTimeout(() => setSuccessMsg(""), 3000);
      setIsBannerFormOpen(false);
      refreshBanners();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (!window.confirm("Verify: De-register promo slider?")) return;
    try {
      const res = await fetch(`/api/banners/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Banner removed successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      refreshBanners();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 pb-20" id="admin-hub-view">
      
      {/* Sub-Header metadata warning logs */}
      <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-md">
        <div className="flex items-start sm:items-center space-x-3">
          <div className="p-2 bg-red-500/10 rounded-xl text-red-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">Secured Operator Console</h2>
            <p className="text-xs text-gray-400">Restricted zone. Every administrative action is audited.</p>
          </div>
        </div>
        
        {/* Rapid Status prompts */}
        <div className="flex space-x-2">
          {errorMsg && (
            <span className="px-3 py-1 rounded bg-[#e11d48]/10 text-rose-400 text-[10px] font-bold uppercase tracking-wide border border-rose-500/25">
              Warning Active
            </span>
          )}
          {successMsg && (
            <span className="px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wide border border-emerald-500/20">
              Operations Sync
            </span>
          )}
        </div>
      </div>

      {/* Admin Tab Switching Toolbar */}
      <div className="flex overflow-x-auto space-x-1.5 scrollbar-none border-b border-indigo-500/10 pb-2">
        {[
          { tab: "analytics", label: "Analytics Deck", icon: TrendingUp },
          { tab: "orders", label: "Orders Dispatch", icon: Clock },
          { tab: "products", label: "Products Catalog", icon: ShoppingBag },
          { tab: "categories", label: "Game Categories", icon: Layers },
          { tab: "banners", label: "Promo Sliders", icon: ImageIcon },
          { tab: "users", label: "User Profiles", icon: Users },
        ].map((item) => {
          const isActive = activeTab === item.tab;
          const Icon = item.icon;
          return (
            <button
              key={item.tab}
              onClick={() => {
                setActiveTab(item.tab as any);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`flex items-center space-x-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shrink-0 cursor-pointer ${
                isActive 
                  ? "bg-[#00f2fe]/15 border border-[#00f2fe]/40 text-[#00f2fe]" 
                  : "bg-[#111426]/50 border border-transparent text-gray-400 hover:text-white"
              }`}
              id={`tab-btn-${item.tab}`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ERROR / SUCCESS ALERTS IN HEAD */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 leading-relaxed font-sans flex items-start space-x-2">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 leading-relaxed font-sans flex items-start space-x-2">
          <Check className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}


      {/* ----------------- TAB WORKSPACES ----------------- */}

      {/* TAB 1: ANALYTICS & REVENUES VISUALIZER */}
      {activeTab === "analytics" && (
        <div className="space-y-8" id="admin-analytics-tab">
          {loadingAnalytics ? (
            <div className="py-24 text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-[#00f2fe] mb-2" />
              <p className="text-xs font-mono text-gray-500">Aggregating checkout sheets...</p>
            </div>
          ) : analyticsData ? (
            <div className="space-y-8">
              
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Gross Revenues", value: `$${analyticsData.summary.totalSales.toFixed(2)}`, desc: "Gross payment receipts", icon: TrendingUp, color: "text-[#00f2fe]" },
                  { label: "Accumulated Orders", value: analyticsData.summary.totalOrders, desc: "Pending & paid checkouts", icon: Clock, color: "text-amber-400" },
                  { label: "Game Products", value: analyticsData.summary.totalProducts, desc: "Active packages in store", icon: ShoppingBag, color: "text-indigo-400" },
                  { label: "Accounts Count", value: analyticsData.summary.totalUsers, desc: "Registered user credentials", icon: Users, color: "text-emerald-400" },
                ].map((m, idx) => (
                  <div key={idx} className="p-5 bg-[#0f111a] border border-indigo-500/10 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{m.label}</span>
                      <m.icon className={`h-4 w-4 ${m.color}`} />
                    </div>
                    <div>
                      <div className="text-lg sm:text-2xl font-black text-white font-mono">{m.value}</div>
                      <p className="text-[10px] text-gray-400 mt-1">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Responsive custom-built high-craft SVG charts block (BENTO PATTERN) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* sales trend daily chart bar area map */}
                <div className="lg:col-span-2 p-6 bg-[#0f111a] border border-indigo-500/10 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider border-b border-indigo-500/5 pb-2">
                    Weekly Income Timeline (Last 7 Days)
                  </h4>
                  
                  {/* Custom SVG Line-Area chart drawing */}
                  <div className="w-full h-48 relative pt-4">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 700 150">
                      <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#00f2fe" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      {/* Reference grids lines */}
                      <path d="M0 0 L700 0" stroke="#312e81" strokeWidth="0.5" strokeDasharray="3" />
                      <path d="M0 50 L700 50" stroke="#312e81" strokeWidth="0.5" strokeDasharray="3" />
                      <path d="M0 100 L700 100" stroke="#312e81" strokeWidth="0.5" strokeDasharray="3" />
                      <path d="M0 150 L700 150" stroke="#312e81" strokeWidth="1" />

                      {/* Graph lines mapping coordinates of sales */}
                      {(() => {
                        const items = analyticsData.salesTimeline || [];
                        if (items.length === 0) return null;
                        const maxSales = Math.max(...items.map((it: any) => it.sales), 10);
                        const points = items.map((it: any, index: number) => {
                          const x = (index / (items.length - 1)) * 700;
                          const ratio = it.sales / maxSales;
                          const y = 150 - (ratio * 120); // offset bounding padding
                          return { x, y, sales: it.sales, val: it.date };
                        });

                        const pathD = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p: any) => `L ${p.x} ${p.y}`).join(" ");
                        const fillD = pathD + ` L ${points[points.length - 1].x} 150 L ${points[0].x} 150 Z`;

                        return (
                          <>
                            {/* Area flow shade */}
                            <path d={fillD} fill="url(#areaGradient)" />
                            {/* Border strokes */}
                            <path d={pathD} fill="none" stroke="#00f2fe" strokeWidth="2.5" />

                            {/* Node circles indicator */}
                            {points.map((p: any, idx: number) => (
                              <g key={idx}>
                                <circle cx={p.x} cy={p.y} r="4" fill="#00f2fe" stroke="#0f111a" strokeWidth="1.5" className="cursor-pointer" />
                                <text x={p.x} y={145} fill="#9ca3af" fontSize="9" textAnchor="middle" fontFamily="monospace">
                                  {p.val}
                                </text>
                                {p.sales > 0 && (
                                  <text x={p.x} y={p.y - 8} fill="#34d399" fontSize="9" textAnchor="middle" fontWeight="bold" fontFamily="monospace">
                                    ${p.sales.toFixed(0)}
                                  </text>
                                )}
                              </g>
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                </div>

                {/* Game Distribution donut custom drawing */}
                <div className="p-6 bg-[#0f111a] border border-indigo-500/10 rounded-2xl space-y-4 flex flex-col justify-between">
                  <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider border-b border-indigo-500/5 pb-2">
                    Volume Share by Game
                  </h4>

                  {/* Dynamic Vertical Bar distributions */}
                  <div className="space-y-3.5 flex-1 flex flex-col justify-center">
                    {analyticsData.gameDistribution && analyticsData.gameDistribution.length > 0 ? (
                      analyticsData.gameDistribution.map((item: any, i: number) => {
                        const totalSalesValue = analyticsData.gameDistribution.reduce((s: number, d: any) => s + d.value, 0) || 1;
                        const pct = Math.min((item.value / totalSalesValue) * 100, 100);
                        const colors = ["bg-cyan-500", "bg-indigo-500", "bg-emerald-500", "bg-yellow-500"];
                        return (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-sans">
                              <span className="font-bold text-white uppercase truncate max-w-[150px]">{item.name}</span>
                              <span className="text-emerald-400 font-mono font-semibold">${item.value.toFixed(2)}</span>
                            </div>
                            <div className="w-full bg-indigo-950/40 border border-indigo-500/10 h-2.5 rounded-full overflow-hidden">
                              <div className={`h-full ${colors[i % colors.length]} rounded-full transition-all duration-1000`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-gray-500 italic text-center">No platform income parsed.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Tabulated recent transactions */}
              <div className="p-6 bg-[#0f111a] border border-indigo-500/10 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider border-b border-indigo-500/5 pb-2">
                  Newest 5 Checkout Registrations
                </h4>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-gray-300 min-w-[500px]">
                    <thead>
                      <tr className="text-gray-500 text-[10px] font-bold border-b border-indigo-500/5">
                        <th className="py-2.5">Reference ID</th>
                        <th className="py-2.5">Game</th>
                        <th className="py-2.5">Player ID</th>
                        <th className="py-2.5">Bill</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-500/5">
                      {analyticsData.recentOrders.map((o: any) => (
                        <tr key={o._id} className="hover:bg-indigo-500/5">
                          <td className="py-3.5 font-mono text-[#00f2fe] font-bold uppercase truncate max-w-[120px]">{o.orderNumber}</td>
                          <td className="py-3.5 font-sans font-bold text-white text-[11px]">{o.gameName}</td>
                          <td className="py-3.5 font-mono font-semibold text-yellow-400">{o.playerId}</td>
                          <td className="py-3.5 font-mono font-bold text-emerald-400">${o.totalPrice.toFixed(2)}</td>
                          <td className="py-3.5">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide leading-none ${
                              o.orderStatus === "completed" ? "bg-emerald-500/10 text-emerald-400"
                              : o.orderStatus === "processing" ? "bg-cyan-500/10 text-cyan-400"
                              : o.orderStatus === "pending" ? "bg-amber-500/10 text-amber-400"
                              : "bg-rose-500/10 text-rose-400"
                            }`}>
                              {o.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          ) : (
            <p className="text-xs text-center text-gray-500 italic py-10">Analytics dashboard offline.</p>
          )}
        </div>
      )}


      {/* TAB 2: PRODUCTS CATALOG MANAGER (CRUD) */}
      {activeTab === "products" && (
        <div className="space-y-6" id="admin-products-tab">
          
          {/* Header toolbar CRUD */}
          <div className="flex justify-between items-center bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Catalog packages</h3>
              <p className="text-[10px] text-gray-500">Add options, update listings, or modify discounts.</p>
            </div>
            
            <button
              onClick={handleOpenProductCreate}
              className="px-4 py-2 bg-[#00f2fe] text-[#0e111a] hover:bg-[#00f2fe]/90 hover:shadow-[0_0_15px_rgba(0,242,254,0.3)] text-xs font-bold uppercase rounded-xl flex items-center space-x-1 cursor-pointer"
              id="btn-add-product"
            >
              <Plus className="h-4 w-4" />
              <span>Register Product</span>
            </button>
          </div>

          {/* Products Database list */}
          <div className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-300 min-w-[650px]" id="admin-products-table">
                <thead>
                  <tr className="bg-indigo-950/20 border-b border-indigo-500/10 text-gray-500 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3.5 px-4">Thumbnail</th>
                    <th className="py-3.5 px-3">Title</th>
                    <th className="py-3.5 px-3">Game Base</th>
                    <th className="py-3.5 px-3">Packages</th>
                    <th className="py-3.5 px-3 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-500/5">
                  {products.map((p) => (
                    <tr key={p._id} className="hover:bg-indigo-500/5 transition-colors">
                      <td className="py-3 px-4 shrink-0">
                        <img src={p.image} alt="" className="w-10 h-10 rounded-xl object-cover border border-indigo-500/10" referrerPolicy="referrer" />
                      </td>
                      <td className="py-3 px-3 font-bold text-white font-sans max-w-[150px] truncate">{p.title}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono text-[9px] uppercase tracking-wide">
                          {p.gameName}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-gray-300 text-[11px] leading-tight">
                        {p.pricingOptions ? p.pricingOptions.length : 0} options registered
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${p.status === "active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-gray-800 text-gray-500"}`}>
                          {p.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end space-x-1.5">
                          <button
                            onClick={() => handleOpenProductEdit(p)}
                            className="p-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-[#00f2fe] rounded-lg transition-colors border border-indigo-500/15"
                            title="Edit"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="p-1.5 bg-rose-500/5 hover:bg-rose-500/15 text-rose-400 rounded-lg transition-colors border border-rose-500/10"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* DYNAMIC CRUD POPUP MODAL */}
          {isProductFormOpen && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" id="product-crud-modal">
              <div className="relative w-full max-w-2xl bg-[#0f111a] border border-indigo-500/25 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_15px_50px_rgba(0,0,0,0.8)] h-[85vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b border-indigo-500/10 pb-3">
                  <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                    {productEditing ? "Update Product Record" : "Register New Product"}
                  </h3>
                  <button onClick={() => setIsProductFormOpen(false)} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-indigo-500/10">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-5 text-xs font-sans">
                  
                  {/* Title & category */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Product Title</label>
                      <input type="text" required value={pTitle} onChange={(e) => setPTitle(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 font-mono">Category Platform</label>
                      <select value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white">
                        {categories.map((cat) => (
                          <option key={cat._id} value={cat._id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Short Description</label>
                    <textarea rows={2} required value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2 text-white" />
                  </div>

                  {/* Game Name & status & zone ID check */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Telemetry Game Name</label>
                      <input type="text" required value={pGameName} onChange={(e) => setPGameName(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 uppercase">Status</label>
                      <select value={pStatus} onChange={(e) => setPStatus(e.target.value as any)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white">
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                    <div className="flex items-center pt-5">
                      <input type="checkbox" checked={pRequiresZoneId} onChange={(e) => setPRequiresZoneId(e.target.checked)} id="requires-zoneid-cb" className="w-4 h-4 text-[#00f2fe] bg-[#161a30] border-indigo-500/15 rounded focus:ring-transparent focus:ring-0" />
                      <label htmlFor="requires-zoneid-cb" className="ml-2 block text-xs font-semibold text-gray-300">Requires Zone ID</label>
                    </div>
                  </div>

                  {/* Thumbnail and instructions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Photo image Link</label>
                      <input type="text" required value={pImage} onChange={(e) => setPImage(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Uploader Instructions guide</label>
                      <input type="text" value={pInstructions} onChange={(e) => setPInstructions(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                    </div>
                  </div>

                  {/* Dynamic Options creator (nested table) */}
                  <div className="space-y-3 pt-3 border-t border-indigo-500/10">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#00f2fe]">Pricing Package tiers</h4>
                      <button type="button" onClick={handleAddProductOptionRow} className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 rounded-lg hover:text-white hover:bg-indigo-500/30 font-bold uppercase flex items-center space-x-1">
                        <Plus className="h-3 w-3" />
                        <span>Add Pricing Option Row</span>
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[180px] overflow-y-auto border border-indigo-500/10 rounded-xl p-3 bg-[#0d0f1a]">
                      {pOptions.map((opt, oIdx) => (
                        <div key={opt.optionId || oIdx} className="grid grid-cols-12 gap-2 pb-2 border-b border-indigo-500/5 items-center last:border-b-0">
                          <input type="text" required placeholder="Option Name" value={opt.name} onChange={(e) => handleUpdateProductOptionRow(oIdx, "name", e.target.value)} className="col-span-4 bg-[#161a30] border border-indigo-500/10 rounded px-2.5 py-1.5 text-white text-[11px]" />
                          <input type="number" step="0.01" required placeholder="Price ($)" value={opt.price} onChange={(e) => handleUpdateProductOptionRow(oIdx, "price", parseFloat(e.target.value) || 0)} className="col-span-2 bg-[#161a30] border border-[#312e81]/30 rounded px-2.5 py-1.5 text-white text-[11px]" />
                          <input type="number" step="0.01" placeholder="Strike Price" value={opt.originalPrice || ""} onChange={(e) => handleUpdateProductOptionRow(oIdx, "originalPrice", parseFloat(e.target.value) || undefined)} className="col-span-2 bg-[#161a30] border border-[#312e81]/30 rounded px-2.5 py-1.5 text-white text-[11px]" />
                          <input type="number" required placeholder="Count" value={opt.diamondCount} onChange={(e) => handleUpdateProductOptionRow(oIdx, "diamondCount", parseInt(e.target.value) || 0)} className="col-span-3 bg-[#161a30] border border-[#312e81]/30 rounded px-2.5 py-1.5 text-white text-[11px]" />
                          <button type="button" onClick={() => handleRemoveProductOptionRow(oIdx)} className="col-span-1 p-1 text-[#e11d48] hover:text-rose-400 self-center mx-auto" disabled={pOptions.length <= 1}>
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submission buttons */}
                  <div className="flex justify-end space-x-3 pt-4 border-t border-indigo-500/10">
                    <button type="button" onClick={() => setIsProductFormOpen(false)} className="px-5 py-2.5 rounded-xl border border-indigo-500/20 text-gray-400 font-bold hover:text-white bg-[#0f111a]">Cancel</button>
                    <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#00f2fe] text-[#0e111a] font-black uppercase hover:bg-cyan-400">Save Changes</button>
                  </div>

                </form>
              </div>
            </div>
          )}
        </div>
      )}


      {/* TAB 3: GAME CATEGORIES WORKSPACE (CRUD) */}
      {activeTab === "categories" && (
        <div className="space-y-6" id="admin-categories-tab">
          <div className="flex justify-between items-center bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Platform Divisions</h3>
              <p className="text-[10px] text-gray-500">Categorize in-game credit assets by brand.</p>
            </div>
            
            <button
              onClick={handleOpenCategoryCreate}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase rounded-xl flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="admin-categories-grid">
            {categories.map((cat) => (
              <div key={cat._id} className="p-4 bg-[#0f111a] border border-indigo-500/10 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <img src={cat.image} className="w-full h-24 rounded-lg object-cover" referrerPolicy="no-referrer" />
                  <h4 className="font-bold text-white uppercase tracking-wide truncate">{cat.name}</h4>
                  <p className="text-[11px] text-gray-500 line-clamp-2">{cat.description || "No description loaded."}</p>
                </div>

                <div className="flex justify-between pt-2 border-t border-indigo-500/5 items-center">
                  <span className="font-mono text-[9px] text-[#00f2fe] uppercase font-bold">{cat.slug}</span>
                  <div className="flex space-x-1">
                    <button onClick={() => handleOpenCategoryEdit(cat)} className="p-1.5 text-[#00f2fe] hover:bg-indigo-500/10 rounded-lg"><Edit className="h-3.5 w-3.5" /></button>
                    <button onClick={() => handleDeleteCategory(cat._id)} className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CATEGORY FORM MODAL CRUD */}
          {isCategoryFormOpen && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" id="category-crud-modal">
              <div className="relative w-full max-w-md bg-[#0f111a] border border-indigo-500/25 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex justify-between items-center border-b border-indigo-500/10 pb-3">
                  <h3 className="text-base font-black text-white uppercase tracking-wider">{categoryEditing ? "Edit Category Record" : "Add New Category"}</h3>
                  <button onClick={() => setIsCategoryFormOpen(false)} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-indigo-500/10"><X className="h-5 w-5" /></button>
                </div>

                <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">Category Name</label>
                    <input type="text" required value={cName} onChange={(e) => setCName(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">Description</label>
                    <input type="text" value={cDesc} onChange={(e) => setCDesc(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">Cover Image Url</label>
                    <input type="text" required value={cImage} onChange={(e) => setCImage(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">System Slug name</label>
                    <span className="text-[9px] text-gray-600 block mb-1">Used of URLs inside index pages (lowercase, e.g., free-fire)</span>
                    <input type="text" required value={cSlug} onChange={(e) => setCSlug(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4 border-t border-indigo-500/10">
                    <button type="button" onClick={() => setIsCategoryFormOpen(false)} className="px-5 py-2 border border-indigo-500/10 rounded-xl text-gray-400 hover:text-white bg-[#0f111a]">Cancel</button>
                    <button type="submit" className="px-6 py-2 bg-[#00f2fe] text-[#0e111a] hover:bg-cyan-400 font-bold uppercase rounded-xl">Commit</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}


      {/* TAB 4: BANNER SLIDERS MANAGER (CRUD) */}
      {activeTab === "banners" && (
        <div className="space-y-6" id="admin-banners-tab">
          <div className="flex justify-between items-center bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Promo Sliders</h3>
              <p className="text-[10px] text-gray-500">Alter rotating slides displayed on the buyer landing page.</p>
            </div>
            
            <button
              onClick={handleOpenBannerCreate}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase rounded-xl flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Banner slider</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="admin-banners-layout">
            {banners.map((slide) => (
              <div key={slide._id} className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl overflow-hidden shadow-md flex flex-col justify-between">
                <img src={slide.image} className="w-full h-36 object-cover" referrerPolicy="no-referrer" />
                <div className="p-4 space-y-3">
                  <div>
                    <h4 className="font-extrabold text-white text-sm line-clamp-1">{slide.title}</h4>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{slide.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-indigo-500/5">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${slide.status === "active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-gray-800 text-gray-500"}`}>
                      {slide.status.toUpperCase()}
                    </span>
                    
                    <div className="flex space-x-1">
                      <button onClick={() => handleOpenBannerEdit(slide)} className="p-1.5 text-[#00f2fe] hover:bg-indigo-500/10 rounded-lg"><Edit className="h-3.5 w-3.5" /></button>
                      <button onClick={() => handleDeleteBanner(slide._id)} className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* BANNER EDIT MODAL CRUD */}
          {isBannerFormOpen && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" id="banner-crud-modal">
              <div className="relative w-full max-w-md bg-[#0f111a] border border-indigo-500/25 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex justify-between items-center border-b border-indigo-500/10 pb-3">
                  <h3 className="text-base font-black text-white uppercase tracking-wider">{bannerEditing ? "Update Banner Slider" : "Register Banner Promo"}</h3>
                  <button onClick={() => setIsBannerFormOpen(false)} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-indigo-500/10"><X className="h-5 w-5" /></button>
                </div>

                <form onSubmit={handleSaveBanner} className="space-y-4 text-xs font-sans">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">Banner Title</label>
                    <input type="text" required value={bTitle} onChange={(e) => setBTitle(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">Sub-title description text</label>
                    <input type="text" value={bSubtitle} onChange={(e) => setBSubtitle(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">Banner background Photo Link</label>
                    <input type="text" required value={bImage} onChange={(e) => setBImage(e.target.value)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1.5">Redirect URL link</label>
                      <input type="text" value={bLink} onChange={(e) => setBLink(e.target.value)} placeholder="/" className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5">Status</label>
                      <select value={bStatus} onChange={(e) => setBStatus(e.target.value as any)} className="w-full bg-[#161a30] border border-indigo-500/15 rounded-xl px-4 py-2.5 text-white">
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4 border-t border-indigo-500/10">
                    <button type="button" onClick={() => setIsBannerFormOpen(false)} className="px-5 py-2 border border-indigo-500/10 rounded-xl text-gray-400 hover:text-white bg-[#0f111a]">Close</button>
                    <button type="submit" className="px-6 py-2 bg-[#00f2fe] text-[#0e111a] hover:bg-cyan-400 font-bold uppercase rounded-xl">Save</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}


      {/* TAB 5: ORDERS DESK & DISPATCH CENTER */}
      {activeTab === "orders" && (
        <div className="space-y-6" id="admin-orders-tab">
          
          <div className="flex items-center justify-between bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Top-up Orders ledger</h3>
              <p className="text-[10px] text-gray-500 font-mono">Total {orders.length} transactions registered</p>
            </div>
            <button onClick={fetchOrders} disabled={loadingOrders} className="p-2 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-xl text-gray-300">
              <RefreshCw className={`h-4 w-4 ${loadingOrders ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-300 min-w-[800px]" id="admin-orders-table">
                <thead>
                  <tr className="bg-indigo-950/20 border-b border-indigo-500/10 text-gray-500 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4">Order Ref ID</th>
                    <th className="py-3 px-3">E-mail</th>
                    <th className="py-3 px-3">Target Details</th>
                    <th className="py-3 px-3">Package Items</th>
                    <th className="py-3 px-3">Gateways</th>
                    <th className="py-3 px-3 font-mono">Total Paid</th>
                    <th className="py-3 px-4 text-right">Workflow dispatch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-500/5">
                  {orders.map((o) => (
                    <tr key={o._id} className="hover:bg-indigo-500/5">
                      <td className="py-4 px-4 font-mono text-[#00f2fe] font-bold uppercase truncate max-w-[120px]" title={o.orderNumber}>
                        {o.orderNumber}
                      </td>
                      <td className="py-4 px-3 font-sans truncate max-w-[130px]" title={o.userEmail}>{o.userEmail}</td>
                      <td className="py-4 px-3 font-mono">
                        <div className="text-white font-bold text-[11px] uppercase">{o.gameName}</div>
                        <div className="text-yellow-400 mt-1 font-semibold">U: {o.playerId}</div>
                        {o.zoneId && <div className="text-[#00f2fe]/80 text-[10px]">Zone: {o.zoneId}</div>}
                        {o.server && <div className="text-cyan-400/80 text-[10px]">Region: {o.server}</div>}
                      </td>
                      <td className="py-4 px-3">
                        {o.items.map((it, idx) => (
                          <div key={idx} className="text-[10px] text-gray-400">
                            {it.optionName} <span className="font-mono text-[9px] text-[#00f2fe]">(x{it.quantity})</span>
                          </div>
                        ))}
                      </td>
                      <td className="py-4 px-3 text-gray-400">
                        <div className="text-[11px] font-bold text-white leading-none">{o.paymentMethod}</div>
                        <div className="text-[10px] text-emerald-400 font-mono mt-1.5 max-w-[100px] truncate" title={o.transactionId}>
                          Tx: {o.transactionId || "Awaiting Tx reference"}
                        </div>
                      </td>
                      <td className="py-4 px-3 font-mono text-emerald-400 font-bold">${o.totalPrice.toFixed(2)}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex flex-col sm:flex-row gap-2 justify-end items-end sm:items-center">
                          {/* Payment status selector */}
                          <select 
                            value={o.paymentStatus}
                            onChange={(e) => handleUpdateOrderStatus(o._id, o.orderStatus, e.target.value, o.transactionId)}
                            className="bg-[#121526] border border-indigo-500/10 rounded px-2 py-1 text-[10px] text-white focus:outline-none focus:border-[#00f2fe]"
                          >
                            <option value="unpaid">Unpaid</option>
                            <option value="paid">Paid</option>
                            <option value="refunded">Refunded</option>
                          </select>

                          {/* Order processing status selector */}
                          <select 
                            value={o.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(o._id, e.target.value, o.paymentStatus, o.transactionId)}
                            className={`border rounded px-2 py-1 text-[10px] font-bold text-white focus:outline-none ${
                              o.orderStatus === "completed" ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-400"
                              : o.orderStatus === "processing" ? "bg-cyan-950/40 border-cyan-500/30 text-cyan-400"
                              : o.orderStatus === "pending" ? "bg-amber-950/40 border-amber-500/30 text-amber-400"
                              : "bg-red-950/40 border-red-500/30 text-rose-400"
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {/* TAB 6: USER ACCOUNTS ACCESS & SHIELD CONTROLS */}
      {activeTab === "users" && (
        <div className="space-y-6" id="admin-users-tab">
          <div className="flex items-center justify-between bg-[#0f111a] border border-indigo-500/10 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Access directories</h3>
              <p className="text-[10px] text-gray-500">Toggle operational roles and credentials access control.</p>
            </div>
          </div>

          <div className="bg-[#0f111a] border border-indigo-500/10 rounded-2xl overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-300 min-w-[600px]" id="users-access-table">
                <thead>
                  <tr className="bg-indigo-950/20 border-b border-indigo-500/10 text-gray-500 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4">Nickname</th>
                    <th className="py-3 px-3">E-mail</th>
                    <th className="py-3 px-3">Signed At</th>
                    <th className="py-3 px-3">Access Level</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-500/5">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-indigo-500/5">
                      <td className="py-3.5 px-4 font-bold text-white">{u.username}</td>
                      <td className="py-3.5 px-3 font-medium text-gray-300">{u.email}</td>
                      <td className="py-3.5 px-3 text-gray-500 font-mono">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateUserRole(u._id, e.target.value)}
                          className={`border rounded px-2.5 py-1 text-[10px] font-bold focus:outline-none ${
                            u.role === "admin" 
                              ? "bg-red-950/40 border-red-500/30 text-red-400" 
                              : "bg-[#121526] border-indigo-500/10 text-gray-300"
                          }`}
                        >
                          <option value="user">USER role</option>
                          <option value="admin">ADMIN role</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-1.5 bg-rose-500/5 hover:bg-rose-500/15 text-rose-400 rounded-lg border border-rose-500/10 transition-colors"
                          title="Delete"
                          disabled={u.username === "admin"} // safety constraint
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
