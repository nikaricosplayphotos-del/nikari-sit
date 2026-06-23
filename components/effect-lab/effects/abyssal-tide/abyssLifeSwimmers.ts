export type AbyssLifeCreature = "turtle" | "fish" | "shark";
export type AbyssLifeVariant = "a" | "b" | "c" | "d";

export type AbyssLifeSwimmerSpec = {
  id: string;
  creature: AbyssLifeCreature;
  variant: AbyssLifeVariant;
  laneTop: string;
  duration: number;
  delay: number;
  scale: number;
};

/** Menos instâncias, ciclos mais longos — delays reais vêm do hash em abyssLifeRandom. */
export const ABYSS_LIFE_SWIMMERS: AbyssLifeSwimmerSpec[] = [
  { id: "t1", creature: "turtle", variant: "a", laneTop: "13%", duration: 46, delay: 0, scale: 1 },
  { id: "t2", creature: "turtle", variant: "b", laneTop: "21%", duration: 52, delay: 0, scale: 0.94 },
  { id: "f1", creature: "fish", variant: "a", laneTop: "31%", duration: 22, delay: 0, scale: 1 },
  { id: "f2", creature: "fish", variant: "b", laneTop: "39%", duration: 26, delay: 0, scale: 0.96 },
  { id: "f3", creature: "fish", variant: "c", laneTop: "35%", duration: 24, delay: 0, scale: 1.04 },
  { id: "s1", creature: "shark", variant: "a", laneTop: "51%", duration: 26, delay: 0, scale: 1 },
  { id: "s2", creature: "shark", variant: "b", laneTop: "63%", duration: 32, delay: 0, scale: 0.94 }
];
