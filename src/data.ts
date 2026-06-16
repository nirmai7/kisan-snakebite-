export interface SnakeSpecies {
  name: string;
  scientificName: string;
  type: "Venomous" | "Non-Venomous";
  toxinType?: "Neurotoxic" | "Hematotoxic" | "Myotoxic" | "None";
  dangerLevel: "High" | "Medium" | "Low";
  symptoms: string[];
  firstAidDo: string[];
  firstAidDont: string[];
  description: string;
  habitat: string;
  activeTime: string;
}

export const REGIONAL_SNAKES: SnakeSpecies[] = [
  {
    name: "Indian Cobra",
    scientificName: "Naja naja",
    type: "Venomous",
    toxinType: "Neurotoxic",
    dangerLevel: "High",
    symptoms: [
      "Drooping eyelids (Ptosis)",
      "Difficulty swallowing or speaking",
      "Progressive muscle weakness",
      "Abdominal pain & saliva accumulation",
      "Severe breathing difficulty"
    ],
    firstAidDo: [
      "Keep the victim completely quiet and still.",
      "Immobilize the bitten limb using a broad splint or bandage (do not wrap too tight).",
      "Keep the bitten area at or slightly below heart level.",
      "Reassure the victim constantly to keep heart rate low."
    ],
    firstAidDont: [
      "DO NOT apply a tight arterial tourniquet (stops blood completely, causes gangrene).",
      "DO NOT cut or slash the bite area.",
      "DO NOT try to suck the venom out with your mouth."
    ],
    description: "Distinctive spectacles hood when threatened. Active in early mornings and late evenings in agricultural pastures and around grain storehouses.",
    habitat: "Farmlands, rice paddies, grain warehouses, stone piles.",
    activeTime: "Dawn and Dusk"
  },
  {
    name: "Russell's Viper",
    scientificName: "Daboia russelii",
    type: "Venomous",
    toxinType: "Hematotoxic",
    dangerLevel: "High",
    symptoms: [
      "Severe, blinding localized pain within minutes",
      "Rapid swelling spreading up the bitten limb",
      "Bleeding from gums, nose, or old cuts",
      "Dark-colored urine or vomiting blood",
      "Blistering and death of local tissues"
    ],
    firstAidDo: [
      "Immobilize the limb immediately with flat splints (bamboo or sticks).",
      "Remove all tight items like rings, bracelets, or watches (viper bites cause massive swelling).",
      "Transport to the hospital immediately. Do not walk.",
      "Wash the bite gently with clean water if available."
    ],
    firstAidDont: [
      "DO NOT apply ice or tight bands.",
      "DO NOT search for the snake; take a photo only if safe to do so.",
      "DO NOT massage or apply herbal pastes to the wound."
    ],
    description: "Features chains of dark brown oval spots along its grayish-brown body. Emits a extremely loud hissing sound like a pressure cooker when cornered.",
    habitat: "Dry open farmlands, thorny scrubs, dense grassland.",
    activeTime: "Night time (Nocturnal)"
  },
  {
    name: "Common Krait",
    scientificName: "Bungarus caeruleus",
    type: "Venomous",
    toxinType: "Neurotoxic",
    dangerLevel: "High",
    symptoms: [
      "Severe abdominal cramps & colic (often mistaken for stomach flu)",
      "Bite marks are almost invisible, with no local pain or swelling",
      "Morning facial paralysis or inability to open eyes",
      "Complete respiratory failure and asphyxiation"
    ],
    firstAidDo: [
      "Ensure the airway is wide open (victim might lose swallowing reflexes).",
      "Immobilize the patient on their side to prevent choking (recovery position).",
      "Rush to an antivenom clinic. Time is extremely limited for Krait bites.",
      "Use pressure-immobilization bandage from bottom of limb upwards."
    ],
    firstAidDont: [
      "DO NOT wait for localized symptoms (Common Krait venom does not cause local swelling!).",
      "DO NOT let the patient sleep or lie unattended."
    ],
    description: "Glossy blue-black color with narrow white double-crossbars along its back. Highly active at night, sometimes enters huts/beds of sleeping farmers seeking warmth.",
    habitat: "Irrigated fields, near masonry walls, domestic households.",
    activeTime: "Late Night"
  },
  {
    name: "Saw-scaled Viper",
    scientificName: "Echis carinatus",
    type: "Venomous",
    toxinType: "Hematotoxic",
    dangerLevel: "High",
    symptoms: [
      "Rapid local throbbing pain & swelling",
      "Prolonged bleeding from the puncture wound",
      "Localized skin discolouration and deep tissue bruising",
      "Internal bleeding risks"
    ],
    firstAidDo: [
      "Remove rings and string ties immediately.",
      "Keep the affected limb supported and fully rested.",
      "Evacuate rapidly. This snake is small but highly toxic."
    ],
    firstAidDont: [
      "DO NOT cut the wound or burn the area.",
      "DO NOT apply potassium permanganate or chemical solutions."
    ],
    description: "Relatively small snake with wave-like light markings and a cross sign on its head. Makes a rustling saw-sound by rubbing its scales together when alarmed.",
    habitat: "Sandy farms, rocky agricultural borders, dry soils.",
    activeTime: "Crepuscular and Nocturnal"
  },
  {
    name: "Indian Rock Python",
    scientificName: "Python molurus",
    type: "Non-Venomous",
    dangerLevel: "Medium",
    symptoms: [
      "Multiple clean needle-like puncture rows",
      "Mild localized bleeding but no swelling/necrosis",
      "Anxiety or shock from bite panic"
    ],
    firstAidDo: [
      "Wash the bite area thoroughly with soap and sterile water.",
      "Apply an antiseptic cream and cover with clean gauze.",
      "Verify tetanus vaccination status at the local health outpost."
    ],
    firstAidDont: [
      "DO NOT panic. Pythons are non-venomous constrictors."
    ],
    description: "Heavy, sluggish snake with dark blotches. Very helpful to farmers as it naturally controls agricultural rodent populations.",
    habitat: "Forest margins, riparian wetlands, crop borders.",
    activeTime: "Anytime"
  },
  {
    name: "Rat Snake (Dhaman)",
    scientificName: "Ptyas mucosa",
    type: "Non-Venomous",
    dangerLevel: "Low",
    symptoms: [
      "Insignificant scrape marks",
      "No systemic biological symptoms"
    ],
    firstAidDo: [
      "Cleanse well with simple disinfectant.",
      "Keep calm. Remind yourself this snake protects grain crops."
    ],
    firstAidDont: [
      "DO NOT apply complex wraps. Just simple surface hygiene is enough."
    ],
    description: "Extremely fast, slender snake of olive-brown color. Often confused with Cobras but lacks spectacles or a hood. Essential natural rodent predator.",
    habitat: "Grain storages, paddy dikes, residential compounds.",
    activeTime: "Diurnal (Daytime)"
  }
];

export const GENERAL_FIRST_AID_GUIDELINE = {
  emergencySteps: [
    {
      title: "1. REDUCE MOVEMENT (C.A.L.M.)",
      description: "Keep the victim fully quiet. Panic or walking pumps the venom faster through the lymphatic system."
    },
    {
      title: "2. NO TIGHT BINDING",
      description: "Avoid tourniquets. Tight bands cut off oxygen, causing gangrene and amputation. Use wide flat splints with soft bandaging instead."
    },
    {
      title: "3. REMOVE JEWELRY",
      description: "Take off all rings, tight bracelets, ankles, or footwear immediately before severe swelling begins."
    },
    {
      title: "4. EVACUATE SAFELY",
      description: "Do not waste time going to local quacks or snake temples. Drive or carry the victim to the nearest clinic with active Antivenom Stocks."
    }
  ]
};
