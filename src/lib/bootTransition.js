import { useSyncExternalStore } from "react";

const SKIP_BOOT_STORAGE_KEY = "codewave_skip_boot_intro";

export function isBootIntroSkipped() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SKIP_BOOT_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setBootIntroSkipped(skip) {
  if (typeof window === "undefined") return;
  try {
    if (skip) {
      window.localStorage.setItem(SKIP_BOOT_STORAGE_KEY, "1");
    } else {
      window.localStorage.removeItem(SKIP_BOOT_STORAGE_KEY);
    }
  } catch {
    // ignora indisponibilidade de localStorage
  }
}

export function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return Boolean(
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  );
}

export function isLowBandwidthConnection() {
  if (typeof window === "undefined") return false;
  const conn = navigator.connection;
  return Boolean(
    conn?.saveData ||
      conn?.effectiveType === "2g" ||
      conn?.effectiveType === "slow-2g"
  );
}

// Store reativo leve para a máquina de estados da transição pós-login
// Fases: "idle" -> "exiting-auth" -> "playing" -> "fading-black" -> "revealing" -> "idle"
let state = {
  phase: "idle",
  playVideo: false,
  replayMode: false,
  runId: 0,
};

const listeners = new Set();
let activeTimers = [];
let pendingNavigation = null;

function emit() {
  listeners.forEach((fn) => fn());
}

function clearTimers() {
  activeTimers.forEach((id) => window.clearTimeout(id));
  activeTimers = [];
}

function commitPendingNavigation() {
  if (typeof pendingNavigation === "function") {
    const fn = pendingNavigation;
    pendingNavigation = null;
    fn();
  }
}

function schedule(fn, ms) {
  const id = window.setTimeout(fn, ms);
  activeTimers.push(id);
}

function setState(patch) {
  state = { ...state, ...patch };
  emit();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

export function useBootTransition() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/**
 * Inicia a transição fluida pós-login:
 * - Em ambiente de teste (Vitest) ou reduced-motion: navega imediatamente em 0ms.
 * - Com vídeo ativo: card desliza p/ fora enquanto o mesmo <video> já montado dá play em 0.00s.
 * - Com "Não exibir novamente" (ou saveData): card desliza enquanto o fundo escurece (~420ms),
 *   navega no pico do escuro e clareia rápido (~280ms) montando o cockpit em cascata.
 */
export function startPostLoginSequence(onCommitNavigation) {
  if (
    typeof window === "undefined" ||
    import.meta.env.MODE === "test" ||
    prefersReducedMotion()
  ) {
    onCommitNavigation?.();
    return;
  }

  clearTimers();
  pendingNavigation = onCommitNavigation || null;
  const shouldPlayVideo = !isBootIntroSkipped() && !isLowBandwidthConnection();

  setState({
    phase: "exiting-auth",
    playVideo: shouldPlayVideo,
    replayMode: false,
    runId: state.runId + 1,
  });

  if (shouldPlayVideo) {
    schedule(() => {
      commitPendingNavigation();
      setState({ phase: "playing" });
    }, 520);
  } else {
    // Sem o vídeo: card desliza enquanto escurece suavemente -> troca no escuro -> clareia montando
    schedule(() => {
      commitPendingNavigation();
      setState({ phase: "revealing", playVideo: false });
      schedule(() => {
        setState({ phase: "idle", playVideo: false, replayMode: false });
      }, 950);
    }, 440);
  }
}

/**
 * Encerra a reprodução do vídeo com fade-to-black suave (500ms) ->
 * clareia mais rápido (280ms) com montagem animada dos componentes do cockpit.
 */
export function finishBootVideo() {
  if (
    state.phase !== "playing" &&
    !(state.phase === "exiting-auth" && state.playVideo)
  ) {
    return;
  }

  clearTimers();
  commitPendingNavigation();
  setState({ phase: "fading-black" });

  schedule(() => {
    setState({ phase: "revealing", playVideo: false, replayMode: false });
    schedule(() => {
      setState({ phase: "idle", playVideo: false, replayMode: false });
    }, 950);
  }, 500);
}

/**
 * Reproduz a abertura cinematográfica sob demanda (ex.: "REVER_ABERTURA" no menu do avatar).
 */
export function replayNeuralBootTransition() {
  if (typeof window === "undefined" || import.meta.env.MODE === "test") {
    return;
  }
  clearTimers();
  setState({
    phase: "playing",
    playVideo: true,
    replayMode: true,
    runId: state.runId + 1,
  });
}

// Mantém alias retrocompatível
export function triggerNeuralBootTransition({ force = false } = {}) {
  if (force) {
    replayNeuralBootTransition();
  }
}
