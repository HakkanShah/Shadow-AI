"use client";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("shadow-theme", next);
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
  }
  return (
    <button type="button" className="themeToggle" onClick={toggle}>
      <span>
        <Sun size={19} />
        Switch to light mode
      </span>
      <span>
        <Moon size={19} />
        Switch to dark mode
      </span>
    </button>
  );
}
