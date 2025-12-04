import { useState, useEffect } from "react";
import WelcomeScreen from "./components/Welcome";
import World from "./components/World";

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);

  // GLOW CURSOR (keeps working after entering too)
  useEffect(() => {
    const cursor = document.querySelector(".glow-cursor");
    if (!cursor) return;

    let timeout;
    const move = (e) => {
      cursor.style.transform = `translate(${e.clientX - 140}px, ${e.clientY - 140}px)`;
      cursor.style.opacity = "1";
      clearTimeout(timeout);
      timeout = setTimeout(() => (cursor.style.opacity = "0.4"), 1500);
    };

    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [hasEntered]);

  // If she hasn't clicked "enter" yet → show only the beautiful welcome
  if (!hasEntered) {
    return <WelcomeScreen onEnter={() => setHasEntered(true)} />;
  }

  // After clicking → show the full 3D universe + cursor + vignette
  return (
    <>
      <World />
      {/* These stay on top of the 3D canvas */}
      <div className="glow-cursor fixed w-72 h-72 rounded-full pointer-events-none z-50" />
      <div className="vignette" />
    </>
  );
}