import React, { useState, useEffect, useCallback, useRef } from "react";
import { featureCardData } from "../../constants";
import Title from "../layouts/Title";
import {
  ChevronLeft,
  ChevronRight,
  Code,
  Server,
  Palette,
  Database,
  Globe,
  Layers,
  ArrowUpRight,
  Orbit,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

const AUTO_ROTATE_MS = 3000;

const featureIcons = {
  "1001": <Code className="w-6 h-6" />,
  "1002": <Server className="w-6 h-6" />,
  "1003": <Palette className="w-6 h-6" />,
  "1004": <Database className="w-6 h-6" />,
  "1005": <Globe className="w-6 h-6" />,
  "1006": <Layers className="w-6 h-6" />,
};

const getRingMetrics = (width) => {
  if (width < 640) {
    return { radius: 205, cardWidth: 240, cardHeight: 330, perspective: 1000, tiltX: 80 };
  }
  if (width < 1024) {
    return { radius: 275, cardWidth: 270, cardHeight: 345, perspective: 1150, tiltX: 81 };
  }
  if (width < 1280) {
    return { radius: 375, cardWidth: 320, cardHeight: 365, perspective: 1350, tiltX: 82 };
  }
  if (width < 1536) {
    return { radius: 550, cardWidth: 410, cardHeight: 365, perspective: 1650, tiltX: 84 };
  }
  return { radius: 640, cardWidth: 430, cardHeight: 365, perspective: 1850, tiltX: 84 };
};

const Features = ({ setPopUp }) => {
  const { themeColor, themeColorRgb } = useTheme();
  const [stepIndex, setStepIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [metrics, setMetrics] = useState(() =>
    typeof window !== "undefined"
      ? getRingMetrics(window.innerWidth)
      : { radius: 550, cardWidth: 410, cardHeight: 365, perspective: 1650, tiltX: 84 }
  );

  const pointerStartX = useRef(null);
  const total = featureCardData.length;
  const angleStep = 360 / total;
  const activeIndex = ((stepIndex % total) + total) % total;
  const ringAngle = -stepIndex * angleStep;

  const openPopup = (id) => setPopUp(id);

  // Responsive 3D ring radius & card dimensions
  useEffect(() => {
    const handleResize = () => {
      setMetrics(getRingMetrics(window.innerWidth));
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto-rotate the 3D ring every 3s; pause on hover
  useEffect(() => {
    if (isHovered || total <= 1) return;

    const timer = setInterval(() => {
      setStepIndex((prev) => prev + 1);
    }, AUTO_ROTATE_MS);

    return () => clearInterval(timer);
  }, [isHovered, total]);

  const handleNext = useCallback(() => {
    setStepIndex((prev) => prev + 1);
  }, []);

  const handlePrev = useCallback(() => {
    setStepIndex((prev) => prev - 1);
  }, []);

  // Rotate via shortest path when clicking a specific card or indicator
  const goToIndex = useCallback(
    (targetIndex) => {
      if (targetIndex === activeIndex) return;
      let diff = targetIndex - activeIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      setStepIndex((prev) => prev + diff);
    },
    [activeIndex, total]
  );

  const handlePointerDown = (e) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (pointerStartX.current === null) return;
    const deltaX = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (deltaX < -45) handleNext();
    else if (deltaX > 45) handlePrev();
  };

  const { radius, cardWidth, cardHeight, perspective, tiltX } = metrics;

  return (
    <section
      id="services"
      className="relative w-full h-full py-16 flex flex-col overflow-hidden"
    >
      <Title title="Services" des="What I Do" />

      {/* 3D Ring Interactive Stage */}
      <div
        className="relative w-full flex flex-col items-center select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
       
        {/* 3D Perspective Viewport */}
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="relative w-full h-[410px] sm:h-[440px] md:h-[470px] flex items-center justify-center cursor-grab active:cursor-grabbing"
          style={{
            perspective: `${perspective}px`,
            perspectiveOrigin: "50% 48%",
          }}
        >
          {/* Ambient Center Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-[90px] opacity-20 transition-colors duration-500"
            style={{ backgroundColor: themeColor }}
          />

          {/* 3D Ring Center Wrapper (offset by -radius so front card sits at z=0 crisp 1:1) */}
          <div
            className="relative w-full h-full flex items-center justify-center"
            style={{
              transformStyle: "preserve-3d",
              transform: `translateZ(-${radius}px)`,
            }}
          >
            {/* Glowing 3D Orbital Track Ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full"
              style={{
                width: `${radius * 2 + 40}px`,
                height: `${radius * 2 + 40}px`,
                transform: `translateY(${cardHeight * 0.42}px) rotateX(${tiltX}deg)`,
                transformStyle: "preserve-3d",
              }}
            >
              <div
                className="w-full h-full rounded-full border-2 border-dashed animate-spin [animation-duration:28s]"
                style={{
                  borderColor: `rgb(${themeColorRgb} / 0.35)`,
                  boxShadow: `0 0 40px rgb(${themeColorRgb} / 0.2), inset 0 0 35px rgb(${themeColorRgb} / 0.12)`,
                }}
              />
              <div
                className="absolute inset-6 rounded-full border"
                style={{
                  borderColor: `rgb(${themeColorRgb} / 0.18)`,
                }}
              />
            </div>

            {/* Rotating 3D Carousel Ring */}
            <motion.div
              animate={{ rotateY: ringAngle }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full h-full"
              style={{ transformStyle: "preserve-3d" }}
            >
              {featureCardData.map((cardData, idx) => {
                let diff = (((idx - activeIndex) % total) + total) % total;
                if (diff > total / 2) diff -= total;

                const absDiff = Math.abs(diff);
                const isFront = diff === 0;
                const isSide = absDiff === 1;
                const cardOpacity = isFront ? 1 : isSide ? 0.78 : 0.3;

                return (
                  <div
                    key={cardData.id}
                    onClick={() => {
                      if (!isFront) goToIndex(idx);
                    }}
                    style={{
                      width: `${cardWidth}px`,
                      height: `${cardHeight}px`,
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      marginLeft: `-${cardWidth / 2}px`,
                      marginTop: `-${cardHeight / 2}px`,
                      transform: `rotateY(${idx * angleStep}deg) translateZ(${radius}px)`,
                      opacity: cardOpacity,
                      zIndex: isFront ? 30 : isSide ? 20 : 10,
                      pointerEvents: absDiff <= 1 ? "auto" : "none",
                      transition: "opacity 0.5s ease",
                      backfaceVisibility: "visible",
                    }}
                    className={`${!isFront ? "cursor-pointer" : ""}`}
                  >
                    {/* Chamfered Cut-Corner Service Card */}
                    <div
                      className="relative group w-full h-full p-[1.5px] transition-all duration-500"
                      style={{
                        background: isFront
                          ? `linear-gradient(135deg, ${themeColor}, rgba(255,255,255,0.25), ${themeColor})`
                          : "rgba(255,255,255,0.14)",
                        boxShadow: isFront
                          ? `0 20px 50px rgba(0,0,0,0.65), 0 0 30px rgb(${themeColorRgb} / 0.25)`
                          : "none",
                        clipPath:
                          "polygon(0 0, calc(100% - 34px) 0, 100% 34px, 100% 100%, 34px 100%, 0 calc(100% - 34px))",
                      }}
                    >
                      <div
                        className="w-full h-full bg-[#11141c]/95 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-between"
                        style={{
                          clipPath:
                            "polygon(0 0, calc(100% - 33px) 0, 100% 33px, 100% 100%, 33px 100%, 0 calc(100% - 33px))",
                        }}
                      >
                        {/* Top: Icon & Card Number */}
                        <div className="flex items-center justify-between">
                          <div
                            className="feature-icon-box w-12 h-12 sm:w-14 sm:h-14 border flex items-center justify-center transition-all duration-300"
                            style={{
                              backgroundColor: isFront
                                ? `rgb(${themeColorRgb} / 0.14)`
                                : "rgba(255,255,255,0.04)",
                              borderColor: isFront
                                ? `rgb(${themeColorRgb} / 0.55)`
                                : "rgba(255,255,255,0.15)",
                              color: isFront ? themeColor : "#d1d5db",
                              clipPath:
                                "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))",
                            }}
                          >
                            {featureIcons[cardData.id] || (
                              <Code className="w-6 h-6" />
                            )}
                          </div>

                          <span
                            className="text-xs font-bold tracking-wider"
                            style={{ color: isFront ? themeColor : "#6b7280" }}
                          >
                            #{cardData.id.slice(-2)}
                          </span>
                        </div>

                        {/* Middle: Title & Description */}
                        <div className="flex flex-col gap-2.5 my-3">
                          <h2 className="text-lg sm:text-xl md:text-2xl font-bodyFont font-bold text-white leading-snug">
                            {cardData.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-gray-400 text-justify leading-relaxed line-clamp-4">
                            {cardData.desc1}
                          </p>
                        </div>

                        {/* Bottom: Action CTA */}
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openPopup(cardData.id);
                            }}
                            disabled={!isFront}
                            className="inline-flex items-center gap-1.5 text-white text-xs sm:text-sm font-semibold px-5 py-2 transition-all duration-300 cursor-pointer hover:brightness-110 active:scale-95 disabled:opacity-60"
                            style={{
                              backgroundColor: themeColor,
                              clipPath:
                                "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)",
                            }}
                          >
                            <span>View more</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>

                          <span className="text-[11px] font-bodyFont text-gray-400">
                            {isFront ? "Active" : "Click to focus"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Left / Right Ring Rotation Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Rotate ring previous"
            className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#11141c]/90 backdrop-blur border border-white/20 hover:border-designColor text-white hover:text-designColor flex items-center justify-center transition-all duration-300 z-40 cursor-pointer shadow-lg active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Rotate ring next"
            className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#11141c]/90 backdrop-blur border border-white/20 hover:border-designColor text-white hover:text-designColor flex items-center justify-center transition-all duration-300 z-40 cursor-pointer shadow-lg active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom Service Ring Selector Pills & Progress Bar */}
        <div className="w-full max-w-3xl xl:max-w-6xl flex flex-col items-center gap-4 mt-2 px-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {featureCardData.map((card, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bodyFont border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "text-white font-semibold"
                      : "bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:border-white/25"
                  }`}
                  style={
                    isActive
                      ? {
                          backgroundColor: `rgb(${themeColorRgb} / 0.16)`,
                          borderColor: themeColor,
                          boxShadow: `0 0 14px rgb(${themeColorRgb} / 0.25)`,
                        }
                      : undefined
                  }
                >
                  {card.title}
                </button>
              );
            })}
          </div>

          {/* 3s Rotation Progress Track */}
          <div className="w-48 h-[2px] bg-white/10 rounded-full overflow-hidden">
            {!isHovered ? (
              <motion.div
                key={`ring-progress-${stepIndex}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: AUTO_ROTATE_MS / 1000, ease: "linear" }}
                style={{ transformOrigin: "left", backgroundColor: themeColor }}
                className="h-full"
              />
            ) : (
              <div
                className="h-full w-full opacity-40"
                style={{ backgroundColor: themeColor }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
