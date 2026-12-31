/**
 * Padroniza títulos de tela no estilo terminal Code Wave (UPPER_SNAKE_CASE),
 * preservando acentuação pt-BR e pontuação técnica (como `.` em Node.js).
 */
export function toTerminalTitle(value = "") {
  const clean = String(value || "")
    .trim()
    .replace(/\s*—\s*/g, "_")
    .replace(/\s*\/\s*/g, "_")
    .replace(/\s+&\s+/g, "_E_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_");
  return clean.toUpperCase();
}
