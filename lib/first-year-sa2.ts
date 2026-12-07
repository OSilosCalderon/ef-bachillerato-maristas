export const firstYearSa2Sports = [
  { code: "futbol-7", name: "Fútbol 7", symbol: "⚽", family: "Equipo · Invasión", color: "bg-emerald-100" },
  { code: "voleibol", name: "Voleibol", symbol: "🏐", family: "Equipo · Red", color: "bg-amber-100" },
  { code: "badminton", name: "Bádminton", symbol: "🏸", family: "Raqueta · Red", color: "bg-violet-100" },
  { code: "tenis-mesa", name: "Tenis de mesa", symbol: "🏓", family: "Pala · Red", color: "bg-rose-100" },
  { code: "padel", name: "Pádel", symbol: "🎾", family: "Parejas · Raqueta", color: "bg-sky-100" },
  { code: "baloncesto", name: "Baloncesto", symbol: "🏀", family: "Equipo · Invasión", color: "bg-orange-100" },
  { code: "atletismo", name: "Atletismo", symbol: "🏃", family: "Carreras, saltos y lanzamientos", color: "bg-lime-100" },
] as const;

export type FirstYearSa2SportCode = typeof firstYearSa2Sports[number]["code"];
export type FirstYearSa2Choice = { sportCodes: FirstYearSa2SportCode[]; updatedAt: string };
export const firstYearSa2Steps = [
  { id: "deportes", title: "Mis deportes", description: "Elige uno o dos deportes para tu recorrido." },
  { id: "inicial", title: "Pretest", description: "Conocimientos y fundamentos técnicos: tu punto de partida." },
  { id: "programa", title: "Mi programa", description: "Un programa de entrenamiento para cada deporte elegido." },
  { id: "sesion", title: "Mi sesión", description: "La sesión práctica que tendrás que preparar y realizar." },
  { id: "final", title: "Postest", description: "Vuelve a valorar tus conocimientos y fundamentos técnicos." },
  { id: "progreso", title: "Mi evolución", description: "Compara el pretest y el postest de cada deporte." },
] as const;
export type FirstYearSa2Step = typeof firstYearSa2Steps[number]["id"];

export function firstYearSa2Step(value: unknown): FirstYearSa2Step {
  return firstYearSa2Steps.find(step => step.id === value)?.id ?? "deportes";
}

export function validateFirstYearSa2Sports(value: unknown): FirstYearSa2SportCode[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 2) throw new Error("Elige uno o dos deportes.");
  const allowed = new Set<string>(firstYearSa2Sports.map(sport => sport.code));
  if (value.some(code => typeof code !== "string" || !allowed.has(code)) || new Set(value).size !== value.length) throw new Error("Selecciona deportes diferentes de la lista.");
  return firstYearSa2Sports.filter(sport => value.includes(sport.code)).map(sport => sport.code);
}

export const firstYearSa2Assessments = [
  { id: "declarativo", title: "Conocimiento declarativo", description: "Lo que conozco: reglas, conceptos y fundamentos del deporte." },
  { id: "procedimental", title: "Conocimiento procedimental", description: "Cómo decido y actúo ante una situación de juego o práctica." },
  { id: "tecnico", title: "Fundamentos técnicos", description: "Cómo ejecuto las habilidades específicas del deporte." },
] as const;

// Each future series represents ONE instrument in its original unit, never a mix of tests.
export type FirstYearSa2Comparison = { title: string; unit: string; initial: number | null; final: number | null };

export function sa2ComparisonDifference({ initial, final }: FirstYearSa2Comparison) {
  return initial !== null && final !== null && Number.isFinite(initial) && Number.isFinite(final) ? final - initial : null;
}
