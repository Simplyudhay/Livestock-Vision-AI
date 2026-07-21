export type AnimalKey = "cattle" | "buffalo";

export interface AnimalInfo {
  key: AnimalKey;
  name: string;
  scientificName: string;
  weightRange: string;
  milkYield: string;
  lifespan: string;
  breeds: string[];
  uses: string[];
  facts: string[];
}

export const ANIMAL_INFO: Record<AnimalKey, AnimalInfo> = {
  buffalo: {
    key: "buffalo",
    name: "Buffalo",
    scientificName: "Bubalus bubalis",
    weightRange: "300 — 600 kg",
    milkYield: "8 — 15 L / day",
    lifespan: "20 — 25 years",
    breeds: ["Murrah", "Nili-Ravi", "Jaffarabadi", "Surti", "Mehsana"],
    uses: ["Dairy", "Draft power", "Meat", "Leather"],
    facts: [
      "Buffalo milk has ~8% fat versus ~4% in cattle milk.",
      "Water buffalo produce ~13% of the world's milk supply.",
      "They wallow in mud to regulate body temperature and repel insects.",
    ],
  },
  cattle: {
    key: "cattle",
    name: "Cattle",
    scientificName: "Bos taurus",
    weightRange: "400 — 900 kg",
    milkYield: "20 — 30 L / day",
    lifespan: "18 — 22 years",
    breeds: ["Holstein-Friesian", "Jersey", "Gir", "Sahiwal", "Angus"],
    uses: ["Dairy", "Beef", "Draft power", "Leather"],
    facts: [
      "Cattle have nearly 360° panoramic vision.",
      "A single Holstein can produce over 10,000 L of milk per lactation.",
      "Cattle have four stomach chambers for fermenting plant material.",
    ],
  },
};
