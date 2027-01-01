import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { FastForward } from "lucide-react";
import openingMechaFrame0 from "@/assets/img/opening-mecha-frame0.webp";
import openingMechaMp4 from "@/assets/img/opening-mecha.mp4";
import openingMechaWebm from "@/assets/img/opening-mecha.webm";
import {
  finishBootVideo,
  isBootIntroSkipped,
  setBootIntroSkipped,
  useBootTransition,
} from "@/lib/bootTransition";

const AUTH_PATHS = new Set([
  "/login",
  "/convite",
  "/cadastro",
  "/recuperar-chave",
]);

/**
 * Palco único persistente do vídeo de abertura:
 * - Nas rotas de Auth (/login, etc.): fica no fundo (z-0) PAUSADO no frame 0.00s.
 * - Ao confirmar o login: chama video.play() no MESMO elemento <video> sem corte nem reload,
 *   enquanto o card de login desliza para fora e a vinheta lateral abre suavemente.
 * - Ao terminar (ou pular): escurece suavemente para #050110 (500ms) e depois acende
 *   mais rápido (280ms) disparando a montagem em cascata do cockpit.
 */
export function NeuralBootTransition() {
  const location = useLocation();
  const { phase, playVideo, replayMode, runId } = useBootTransition();
  const videoRef = useRef(null);
  const [dontShowAgain, setDontShowAgain] = useState(isBootIntroSkipped);

  const isAuthRoute = AUTH_PATHS.has(location.pathname);

  const showVideoLayer =
    (isAuthRoute && phase === "idle") ||
    phase === "exiting-auth" ||
    phase === "playing" ||
    phase === "fading-black";

  // Controla play/pause/reset no ÚNICO elemento <video> persistente
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (
      (phase === "exiting-auth" && playVideo) ||
      (phase === "playing" && replayMode)
    ) {
      try {
        video.currentTime = 0;
      } catch {
        // ignora se metadata ainda não carregou
      }
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          finishBootVideo();
        });
      }
      return;
    }

    if (phase === "idle" || phase === "revealing") {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // ignora
      }
    }
  }, [phase, playVideo, replayMode, runId]);

  // Atalhos de teclado (Esc / Enter / Espaço) para pular enquanto o vídeo está rodando
  useEffect(() => {
    if (phase !== "playing") return;
    function onKeyDown(e) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finishBootVideo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase]);

  function handleToggleDontShow(checked) {
    setDontShowAgain(checked);
    setBootIntroSkipped(checked);
  }

  const isFullscreenVideo = phase === "playing" || phase === "fading-black";
  const isVignetteOpen =
    (phase === "exiting-auth" && playVideo) || isFullscreenVideo;
  const curtainClass =
    phase === "exiting-auth" && !playVideo
      ? "ova-curtain-in-fast"
      : phase === "fading-black"
        ? "ova-curtain-in"
        : phase === "revealing"
          ? "ova-curtain-out"
          : null;

  if (!showVideoLayer && !curtainClass) {
    return null;
  }

  return (
    <>
      {showVideoLayer && (
        <div
          aria-hidden={!isFullscreenVideo}
          className={`fixed inset-0 overflow-hidden bg-[#070116] ${
            isFullscreenVideo ? "z-[100]" : "pointer-events-none z-0"
          }`}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            poster={openingMechaFrame0}
            onEnded={finishBootVideo}
            onError={() => {
              if (phase === "playing" || (phase === "exiting-auth" && playVideo)) {
                finishBootVideo();
              }
            }}
            className={`h-full w-full object-cover transition-[opacity,object-position] duration-500 ease-out ${
              isVignetteOpen
                ? "object-center opacity-100"
                : "object-[40%_center] opacity-85"
            }`}
          >
            <source src={openingMechaWebm} type="video/webm" />
            <source src={openingMechaMp4} type="video/mp4" />
          </video>

          {/* Vinheta lateral do /login — abre suavemente quando o filme dá play */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070116]/30 via-[#0b0320]/45 to-[#070116]/85 transition-opacity duration-500 ${
              isVignetteOpen ? "opacity-0" : "opacity-100"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070116]/45 via-transparent to-[#070116]/75 transition-opacity duration-500 ${
              isVignetteOpen ? "opacity-60" : "opacity-100"
            }`}
          />
          <div aria-hidden="true" className="ova-crt-overlay" />

          {/* HUD de controle discreto apenas durante a reprodução em tela cheia */}
          {phase === "playing" && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-5 left-6 flex flex-col gap-0.5 font-mono text-xs uppercase tracking-[0.22em] text-secondary/90"
              >
                <span className="flex items-center gap-2">
                  <span className="ova-led size-1.5 text-[#c4ff00]" />
                  SYS.BOOT // ニューラル接続
                </span>
                <span className="text-[11px] text-foreground/75">
                  SINCRONIZANDO_COCKPIT_CODE_WAVE
                </span>
              </div>

              <div className="absolute right-5 bottom-5 z-10 flex flex-wrap items-center justify-end gap-3 sm:right-7 sm:bottom-6">
                <label className="ova-glass-panel flex cursor-pointer items-center gap-2 rounded-lg border border-secondary/35 px-3 py-2 font-mono text-xs text-foreground/90 hover:border-secondary/65">
                  <input
                    type="checkbox"
                    checked={dontShowAgain}
                    onChange={(e) => handleToggleDontShow(e.target.checked)}
                    className="size-3.5 accent-secondary"
                  />
                  <span>Não exibir novamente</span>
                </label>

                <button
                  type="button"
                  onClick={finishBootVideo}
                  className="ova-btn-cyber inline-flex h-10 items-center gap-2 rounded-lg px-4 font-mono text-xs font-bold uppercase tracking-[0.18em]"
                >
                  <span>PULAR_SEQUÊNCIA</span>
                  <kbd className="hidden rounded border border-current/35 px-1.5 py-0.5 text-[10px] sm:inline">
                    ESC
                  </kbd>
                  <FastForward className="size-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Cortina cinematográfica: escurece suavemente (500ms) -> clareia mais rápido (280ms) */}
      {curtainClass && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[120] bg-[#050110] ${curtainClass}`}
        />
      )}
    </>
  );
}
