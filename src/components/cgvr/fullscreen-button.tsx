"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FloatingFullscreenButton() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const host = button.current?.closest("[data-simulator]");
      setIsFullscreen(document.fullscreenElement === host || host?.hasAttribute("data-immersive") === true);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const host = button.current?.closest("[data-simulator]");
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { host?.removeAttribute("data-immersive"); setIsFullscreen(false); }
    };
    document.addEventListener("keydown", escape);
    return () => { host?.removeAttribute("data-immersive"); document.removeEventListener("keydown", escape); };
  }, []);

  const toggle = async () => {
    const target = button.current?.closest<HTMLElement>("[data-simulator]");
    if (!target) return;
    if (document.fullscreenElement === target) await document.exitFullscreen();
    else if (target.hasAttribute("data-immersive")) { target.removeAttribute("data-immersive"); setIsFullscreen(false); }
    else {
      try { await target.requestFullscreen(); }
      catch { target.setAttribute("data-immersive", ""); setIsFullscreen(true); }
    }
  };

  return (
    <Button
      ref={button}
      aria-pressed={isFullscreen}
      type="button"
      size="sm"
      variant="outline"
      onClick={toggle}
      className="absolute right-4 top-4 z-20 flex items-center gap-1.5 rounded-full border-border bg-surface/85 px-3 py-1.5 text-xs font-semibold text-ink shadow-md backdrop-blur transition-all hover:border-accent hover:bg-surface hover:text-accent"
      title={isFullscreen ? "Exit Fullscreen (Esc)" : "Enter Immersive Fullscreen"}
    >
      {isFullscreen ? <Minimize className="size-3.5" /> : <Maximize2 className="size-3.5" />}
      <span>{isFullscreen ? "Exit Fullscreen" : "Fullscreen 3D"}</span>
    </Button>
  );
}
