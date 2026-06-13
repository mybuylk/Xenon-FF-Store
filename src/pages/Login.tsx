import React, { useState } from "react";
import { User, Mail, Lock, ShieldCheck, AlertCircle, Gamepad2 } from "lucide-react";
import { IUser } from "../types.js";

interface LoginProps {
  onAuthSuccess: (token: string, user: IUser) => void;
  setView: (view: string) => void;
}

export default function Login({ onAuthSuccess, setView }: LoginProps) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Registration and Login states
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Please complete all fields.");
      return;
    }
    if (!isLogin && !username.trim()) {
      setErrorMsg("A display nickname is required for registration.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const payload = isLogin 
        ? { email: email.toLowerCase().trim(), password }
        : { username: username.trim(), email: email.toLowerCase().trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Authentication procedure failed.");
      }

      setSuccessMsg(isLogin ? "Session validated successfully!" : "Account created successfully!");
      
      // Delay to let the user see the success message
      setTimeout(() => {
        onAuthSuccess(data.token, data.user);
        setView("home");
      }, 1000);

    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong. Verify your keys.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8" id="login-page-view">
      <div className="max-w-md w-full bg-[#0f111a] border border-indigo-500/15 rounded-3xl p-6 sm:p-10 shadow-[0_10px_45px_#000000] space-y-8 relative overflow-hidden">
        
        {/* Glow ambient circle background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Card Header branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-[#161a30] border border-indigo-500/20 text-[#00f2fe] mb-2">
            <Gamepad2 className="h-6 w-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-wider font-sans">
            {isLogin ? "Access Terminal" : "Register Credentials"}
          </h2>
          <p className="text-xs text-gray-400">
            {isLogin 
              ? "Sign in to track your gaming top-up history automatically." 
              : "Create a Gaming R4D profile and access premium rewards."
            }
          </p>
        </div>

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* USERNAME FIELD (Required only if Registration) */}
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Nickname Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <User className="h-4 w-4 text-gray-500" />
                </span>
                <input
                  type="text"
                  required={!isLogin}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. MasterGamer"
                  className="w-full bg-[#161a30]/80 border border-indigo-500/20 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                  id="auth-username"
                />
              </div>
            </div>
          )}

          {/* EMAIL ADDRESS */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                <Mail className="h-4 w-4 text-gray-500" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#161a30]/80 border border-indigo-500/20 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                id="auth-email"
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                <Lock className="h-4 w-4 text-gray-500" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#161a30]/80 border border-indigo-500/20 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00f2fe] focus:ring-1 focus:ring-[#00f2fe] transition-all"
                id="auth-password"
              />
            </div>
          </div>

          {/* Prompt Message Displays */}
          {errorMsg && (
            <div className="flex items-start space-x-2 p-3 rounded-lg bg-rose-500/10 text-[11px] text-rose-400 border border-rose-500/20 transition-all leading-relaxed">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start space-x-2 p-3 rounded-lg bg-emerald-500/10 text-[11px] text-emerald-400 border border-emerald-500/20 transition-all leading-relaxed">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0e111a] bg-gradient-to-r from-[#00f2fe] to-indigo-500 hover:from-[#00f2fe]/90 hover:to-indigo-500/90 hover:shadow-[0_0_15px_rgba(0,242,254,0.3)] transition-all cursor-pointer disabled:opacity-50"
            id="btn-auth-submit"
          >
            {isLoading ? "Validating Session..." : isLogin ? "Authorize Session" : "Create Profile Ledger"}
          </button>
        </form>

        {/* Change mode trigger */}
        <div className="text-center pt-2 border-t border-indigo-500/5 text-xs text-gray-400">
          <span>{isLogin ? "First time using our portal? " : "Already possessing credentials? "}</span>
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className="text-[#00f2fe] hover:underline font-bold font-sans cursor-pointer"
          >
            {isLogin ? "Register here" : "Login here"}
          </button>
        </div>

        {/* Guest fallback tracker router */}
        <div className="text-center text-[11px] text-gray-500 font-sans">
          Want to track a guest purchase without signing in?{" "}
          <button
            onClick={() => setView("dashboard")}
            className="text-gray-300 hover:text-white font-bold underline cursor-pointer"
          >
            Track Guest Order
          </button>
        </div>

      </div>
    </div>
  );
}
