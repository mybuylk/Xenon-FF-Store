import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { IBanner } from "../types.js";

interface BannerCarouselProps {
  banners: IBanner[];
  setView: (view: string, extra?: { categoryId?: string; productId?: string }) => void;
}

export default function BannerCarousel({ banners, setView }: BannerCarouselProps) {
  const [currentIdx, setCurrentIdx] = useState(0);

  // Fallback seed banners if database is offline/empty
  const displayBanners = banners.length > 0 ? banners : [
    {
      _id: "seed1",
      title: "Premium Game Diamonds & Top-Ups",
      subtitle: "Quick transaction, safe top-ups, and 24/7 dedicated game credits delivery system.",
      image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop",
      link: ""
    },
    {
      _id: "seed2",
      title: "Weekly Diamond Pass Active!",
      subtitle: "Get MLBB Weekly Diamond Pass worth 220 Diamonds today at only $1.99!",
      image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1200&auto=format&fit=crop",
      link: ""
    }
  ];

  useEffect(() => {
    if (displayBanners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx((prevIdx) => (prevIdx + 1) % displayBanners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [displayBanners.length]);

  const handlePrev = () => {
    setCurrentIdx((prevIdx) => (prevIdx === 0 ? displayBanners.length - 1 : prevIdx - 1));
  };

  const handleNext = () => {
    setCurrentIdx((prevIdx) => (prevIdx + 1) % displayBanners.length);
  };

  return (
    <div className="relative w-full h-[280px] sm:h-[400px] overflow-hidden rounded-2xl border border-indigo-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5)] group bg-[#0f111a]" id="banner-carousel">
      
      {/* Slides wrapper */}
      <div className="relative w-full h-full">
        {displayBanners.map((slide, index) => {
          const isActive = index === currentIdx;
          return (
            <div
              key={slide._id || index}
              className={`absolute top-0 left-0 w-full h-full transition-all duration-1000 ease-in-out transform ${
                isActive ? "opacity-100 scale-100 z-10" : "opacity-0 scale-95 pointer-events-none z-0"
              }`}
            >
              {/* Overlay shading to enable readability on bright unsplash images */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e1017] via-[#0e1017]/50 to-[#0e1017]/20 z-10" />
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-center transform scale-105"
                referrerPolicy="no-referrer"
              />

              {/* Dynamic Information Card over Slide */}
              <div className="absolute inset-x-0 bottom-0 z-20 p-6 sm:p-10 flex flex-col justify-end max-w-3xl">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="flex items-center space-x-1 px-2 py-0.5 rounded bg-gradient-to-r from-cyan-500 to-indigo-500 text-[10px] sm:text-xs font-bold text-white uppercase tracking-wider">
                    <Zap className="h-3 w-3 animate-pulse" />
                    <span>Special Promo</span>
                  </span>
                </div>
                <h2 className="text-xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-2 sm:mb-3 font-sans truncate drop-shadow-lg">
                  {slide.title}
                </h2>
                <p className="text-xs sm:text-base text-gray-300 drop-shadow mb-4 sm:mb-6 line-clamp-2 max-w-xl">
                  {slide.subtitle}
                </p>
                <div>
                  <button
                    onClick={() => {
                      if (slide.link) {
                        // If link matches /category/xyz or similar
                        if (slide.link.includes("mobile-legends")) {
                          setView("home");
                        } else {
                          setView("home");
                        }
                      } else {
                        setView("home");
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all bg-gradient-to-r from-[#00f2fe] to-indigo-600 hover:from-[#00f2fe]/90 hover:to-indigo-600/90 text-white hover:shadow-[0_0_20px_rgba(0,242,254,0.3)] shadow-lg"
                  >
                    Browse Collections
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manual Navigator Arrows */}
      {displayBanners.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-xl bg-[#0f111a]/60 border border-gray-700/50 text-gray-300 hover:text-white hover:bg-[#0f111a]/95 transition-all opacity-0 group-hover:opacity-100"
            id="banner-prev-btn"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-xl bg-[#0f111a]/60 border border-gray-700/50 text-gray-300 hover:text-white hover:bg-[#0f111a]/95 transition-all opacity-0 group-hover:opacity-100"
            id="banner-next-btn"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots Indicator */}
          <div className="absolute bottom-4 right-10 z-30 flex space-x-1.5">
            {displayBanners.map((_, dotIdx) => (
              <button
                key={dotIdx}
                onClick={() => setCurrentIdx(dotIdx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  dotIdx === currentIdx ? "bg-[#00f2fe] w-5" : "bg-gray-500/50 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        </>
      )}

    </div>
  );
}
