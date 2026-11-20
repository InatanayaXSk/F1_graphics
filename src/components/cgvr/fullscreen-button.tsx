"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FloatingFullscreenButton() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggle = () => {
    if (!document.fullscreenElement) {
      const stageGate = document.querySelector("[data-stage-gate]") as HTMLElement;
      const target = stageGate || document.documentElement;
      target.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <Button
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
