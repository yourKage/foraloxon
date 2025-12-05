// src/components/WelcomeScreen.jsx ← FINAL MOBILE-PERFECT VERSION
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function WelcomeScreen({ onEnter }) {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    setTimeout(() => setShowButton(true), 7000);
  }, []);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family Kangaroo+Garamond:wght@300;400;500;600;700&display=swap";
    document.head.appendChild(link);

    document.documentElement.style.cssText = "height:100%;overflow:hidden";
    document.body.style.cssText = "margin:0;height:100%;overflow:hidden";
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 2.5, ease: "easeOut" }}
        style={{
          position: "fixed",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, #0d0d2b 0%, #000 85%)",
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          zIndex: 999999,
          color: "white",
        }}
      >
        {/* Gentle floating particles */}
        {[...Array(70)].map((_, i) => (
          <motion.div
            key={i}
            style={{
              position: "absolute",
              width: Math.random() * 3 + 1.5 + "px",
              height: Math.random() * 3 + 1.5 + "px",
              borderRadius: "50%",
              background: i % 3 ? "rgba(255,140,200,0.7)" : "rgba(180,140,255,0.6)",
              boxShadow: "0 0 20px 4px currentColor",
              left: Math.random() * 100 + "vw",
              top: "-5px",
            }}
            animate={{ y: ["-5px", "105vh"], opacity: [0, 0.7, 0] }}
            transition={{
              duration: 35 + Math.random() * 30,
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 12,
            }}
          />
        ))}

        <div style={{ textAlign: "center", padding: "1.5rem", maxWidth: "90%" }}>
          {/* welcome home */}
          <motion.h1
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 2.2, ease: "easeOut" }}
            style={{
              fontSize: "clamp(2.8rem, 8vw, 8rem)",
              fontWeight: 300,
              letterSpacing: "0.35em",
              textShadow: "0 0 60px rgba(255,255,255,0.5), 0 0 120px rgba(255,100,220,0.4)",
              margin: "0 0 0.5rem 0",
            }}
          >
            welcome
          </motion.h1>

          {/* my love */}
          <motion.h2
            initial={{ opacity: 0, y: 70, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 2.4, delay: 1, ease: "easeOut" }}
            style={{
              fontSize: "clamp(2.8rem, 8vw, 7rem)", // smaller now
              fontWeight: 300,
              letterSpacing: "0.25em",
              textShadow: "0 0 80px rgba(255,150,220,0.8), 0 0 160px rgba(255,50,180,0.6)",
              margin: "0 0 3rem 0",
            }}
          >
            My Groupmate
          </motion.h2>


          {/* subtitle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3.2, duration: 2.8 }}
            style={{
              fontSize: "clamp(1.1rem, 3vw, 2.4rem)",
              letterSpacing: "0.25em",
              lineHeight: "1.8",
            }}
          >
            <motion.span
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 5, repeat: Infinity }}
              style={{
                color: "#ffb3d9",
                textShadow: "0 0 30px rgba(255,150,220,0.7)",
                display: "block",
              }}
            >
              i hope you like it
            </motion.span>
            <span style={{ color: "#e0b3ff" }}>
              
            </span>
          </motion.div>

          {/* button */}
          <AnimatePresence>
            {showButton && (
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 2.2, ease: "easeOut" }}
                style={{ marginTop: "5rem" }}
              >
                <motion.button
                  onClick={onEnter}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    padding: "1.2rem 3rem",
                    fontSize: "1rem",
                    letterSpacing: "0.4em",
                    background: "rgba(255,255,255,0.05)",
                    color: "white",
                    border: "1px solid rgba(255,150,220,0.5)",
                    borderRadius: "999px",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                    boxShadow: "0 0 70px rgba(255,100,200,0.3)",
                  }}
                >
                  <motion.div
                    style={{
                      position: "absolute",
                      inset: "-100%",
                      background: "radial-gradient(circle, rgba(255,100,200,0.4), transparent)",
                      filter: "blur(30px)",
                    }}
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span style={{ position: "relative", zIndex: 10 }}>
                    Enter the universe
                  </span>
                </motion.button>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.7 }}
                  transition={{ delay: 1 }}
                  style={{
                    marginTop: "1.5rem",
                    fontSize: "1rem",
                    color: "#ff99cc",
                    letterSpacing: "0.3em",
                  }}
                >
                  Pics were less sorry for that :|
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}