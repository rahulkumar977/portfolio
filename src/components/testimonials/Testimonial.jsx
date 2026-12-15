import React, { useState, useEffect, useCallback } from "react";
import Title from "../layouts/Title";
import { testimonialsData } from "../../constants";
import { IoStar } from "react-icons/io5";
import { CheckCheck, ChevronLeft, ChevronRight, MessageSquareQuote } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AUTO_SWITCH_MS = 5000;

const messageSwipeVariants = {
  enter: (direction) => ({
    x: direction >= 0 ? 80 : -80,
    opacity: 0,
    scale: 0.97,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction) => ({
    x: direction >= 0 ? -80 : 80,
    opacity: 0,
    scale: 0.97,
  }),
};

const Testimonial = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);

  const total = testimonialsData.length;

  const goToIndex = useCallback(
    (nextIndex) => {
      if (total <= 1 || nextIndex === activeIndex) return;
      const forward =
        (nextIndex > activeIndex &&
          !(activeIndex === 0 && nextIndex === total - 1)) ||
        (activeIndex === total - 1 && nextIndex === 0);
      setDirection(forward ? 1 : -1);
      setActiveIndex(nextIndex);
    },
    [activeIndex, total]
  );

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Auto-advance every 3 seconds; pauses on hover
  useEffect(() => {
    if (isHovered || total <= 1) return;

    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_SWITCH_MS);

    return () => clearInterval(timer);
  }, [isHovered, activeIndex, total]);

  if (!total) return null;

  const currentItem = testimonialsData[activeIndex];

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      handleNext();
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      handlePrev();
    }
  };

  return (
    <section id="testimonials" className="w-full py-16 flex flex-col justify-center">
      <Title title="College Colleagues" des="MY Testimonial" />

      <div
        className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* LEFT SECTION: Open Profile Spotlight (Photo & Name change every 3s, no box) */}
        <div className="lg:col-span-4 flex flex-col items-center text-center gap-6 py-4">
          <div className="relative min-h-[210px] w-full flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentItem.id}
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.94 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="flex flex-col items-center gap-4"
              >
                {/* Avatar with glowing ring & online dot */}
                <div className="relative">
                  <div className="p-1 rounded-full bg-gradient-to-tr from-designColor via-designColor/40 to-white/20 shadow-[0_0_30px_rgba(var(--design-color-rgb),0.28)]">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-[#070b13] border-2 border-[#070b13]">
                      <img
                        src={currentItem.image}
                        alt={currentItem.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <span
                    title="Active message"
                    className="absolute bottom-1.5 right-1.5 w-4 h-4 rounded-full bg-designColor ring-4 ring-[#070b13] shadow-[0_0_10px_var(--design-color)]"
                  />
                </div>

                {/* Name & Role */}
                <div className="space-y-1">
                  <h3 className="text-xl sm:text-2xl font-bold font-titleFont text-white tracking-wide">
                    {currentItem.name}
                  </h3>
                  
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Mini Avatar Switcher + 3s Progress Line */}
          <div className="flex flex-col items-center gap-3 w-full max-w-[200px]">
            <div className="flex items-center justify-center gap-3">
              {testimonialsData.map((person, idx) => {
                
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-label={`View message from ${person.name}`}
                    className={`rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                       " opacity-45 hover:opacity-90 grayscale hover:grayscale-0"
                    }`}
                  >
                     
                  </button>
                );
              })}
            </div>

            <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
              {!isHovered ? (
                <motion.div
                  key={`progress-${activeIndex}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: AUTO_SWITCH_MS / 1000, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                  className="h-full bg-designColor shadow-[0_0_8px_var(--design-color)]"
                />
              ) : (
                <div className="h-full w-full bg-designColor/40" />
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SECTION: Open Chat Message Thread (swiping bubbles, no outer box) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Subtle Chat Status Header */}
          <div className="flex items-center justify-between px-1">
            <div className="inline-flex items-center gap-2 text-xs font-titleFont uppercase tracking-wider text-gray-400">
              <MessageSquareQuote className="w-4 h-4 text-designColor" />
              <span>Colleague Message</span>
              
            </div>

            <span className="text-xs font-bodyFont text-gray-500">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
          </div>

          {/* Swiping Chat Bubble Area */}
          <div className="relative overflow-hidden py-2 cursor-grab active:cursor-grabbing select-none">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentItem.id}
                custom={direction}
                variants={messageSwipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.4, ease: "easeInOut" }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={handleDragEnd}
                className="relative lg:ml-4"
              >
                {/* Left Speech Bubble Pointer (Desktop) */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute top-7 -left-2.5 w-5 h-5 rotate-45 bg-[#141926] border-l border-b border-designColor/25"
                />

                {/* Chat Message Bubble */}
                <div className="relative rounded-3xl rounded-tl-md  border border-designColor/25 px-6 py-6 sm:px-8 sm:py-7 shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
                  {/* Bubble Header: Sender & Star Rating */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      
                      <span className="text-sm font-semibold font-titleFont text-designColor">
                        {currentItem.name}
                      </span>
                      
                    </div>

                    <div className="flex items-center gap-1 text-yellow-400 text-sm sm:text-base">
                      {[...Array(currentItem.rating)].map((_, i) => (
                        <IoStar key={i} />
                      ))}
                    </div>
                  </div>

                  {/* Bubble Message Text */}
                  <p className="font-bodyFont text-base sm:text-lg text-gray-200 leading-relaxed text-justify">
                    {currentItem.comment}
                  </p>

                   
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right-Aligned Mini Reply Chip + Swipe Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-1">
            <div className="flex items-center gap-2">
              {testimonialsData.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-label={`Read message ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-7 bg-designColor shadow-[0_0_8px_var(--design-color)]"
                        : "w-2 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous message"
                className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-designColor/15 text-gray-300 hover:text-designColor flex items-center justify-center transition-all duration-200 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next message"
                className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-designColor/15 text-gray-300 hover:text-designColor flex items-center justify-center transition-all duration-200 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonial;
