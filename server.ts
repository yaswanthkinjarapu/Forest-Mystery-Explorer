import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());
app.use("/src/assets", express.static(path.join(process.cwd(), "src/assets")));

const PORT = 3000;

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Hardcoded landmark names corresponding to the tiles in our grid
const LANDMARKS = [
  "Whispering Cairn",
  "Shimmering Hollow",
  "Alchemist's Glade",
  "Grave of the Lost King",
  "Sunken Temple"
];

// Rich, cozy pre-designed offline mysteries to act as perfect game fallbacks
const OFFLINE_MYSTERIES = [
  {
    title: "The Lost Crown of the Birch King",
    description: "The ancient crown of Birch King Sylvan has vanished from his final resting place. High Druid Kaelen warns that without the crown, the roots of the world-tree will wither by sunset. A heavy mist has descended upon the grove, and the creatures are whispery and nervous. You must find who took it and where it lies.",
    culprit: "Thistle the Pixie",
    item: "The Birch Crown",
    location: "Grave of the Lost King",
    motive: "Thistle wanted to play king for a day to command the squirrels, but got scared and left it behind.",
    suspects: [
      {
        name: "Thistle the Pixie",
        description: "A tiny, mischievous pixie with wings like autumn leaves. Constantly giggling and smelling of sweet pollen.",
        motive: "Wants to play jokes and command the woodland creatures.",
        alibi: "Claims they were chasing fireflies near the Shimmering Hollow all night."
      },
      {
        name: "Bramble the Hedgehog",
        description: "An old, grumpy hedgehog wearing tiny spectacles. He carries a sack of shiny trinkets.",
        motive: "Obsessed with collecting reflective glass and metals for his underground library.",
        alibi: "He was sleeping under the Alchemist's Glade roots."
      },
      {
        name: "Celeste the Star-Owl",
        description: "A magnificent white owl with feathers that shimmer like the night sky. She speaks only in riddles.",
        motive: "Believes mortal artifacts disturb the cosmic alignment of the forest.",
        alibi: "Was watching the constellations from the highest branch of the ancient willow."
      },
      {
        name: "Rowan the Ranger",
        description: "A silent mortal hunter who lost his way in the grove years ago. He is fiercely protective of the trees.",
        motive: "Wants to keep magical items out of greedy hands to prevent another forest war.",
        alibi: "Was patrolling the southern border near the Sunken Temple."
      }
    ],
    landmarkClues: [
      {
        landmarkName: "Whispering Cairn",
        clueTitle: "A Lost Feather",
        clueText: "You find a glowing blue-white feather caught between two monoliths. It belongs to Celeste the Star-Owl. A faint inscription nearby warns that the owl was merely watching, not touching."
      },
      {
        landmarkName: "Shimmering Hollow",
        clueTitle: "Shiny Glass Bead",
        clueText: "A small, shiny glass bead lies in the sand. This is from Bramble the Hedgehog's collection. An echo reveals Bramble was indeed sorting his treasure here, far away from any crowns."
      },
      {
        landmarkName: "Alchemist's Glade",
        clueTitle: "Ranger's Arrowhead",
        clueText: "A silver arrowhead is embedded in a tree trunk. Rowan the Ranger's signature mark is engraved on it. A scrap of parchment nearby reads: 'All quiet at the Glade, proceeding north.'"
      },
      {
        landmarkName: "Grave of the Lost King",
        clueTitle: "Sparkling Pollen Dust",
        clueText: "A trail of glowing golden pixie pollen is scattered across the cold stone altar where the crown once rested. The culprit left a distinct magical signature in their haste."
      },
      {
        landmarkName: "Sunken Temple",
        clueTitle: "Tiny Footprints",
        clueText: "Tiny, delicate footprints are pressed into the damp moss. They match Pixie boots, and they lead directly toward the old hollow tree stump at the Grave of the Lost King."
      }
    ]
  },
  {
    title: "The Corrupted Well of Whispers",
    description: "The sacred well of the Alchemist's Glade has suddenly filled with dark, bubbly liquid that smells of fermented berries and vinegar. The Dryad protector of the glade has fallen ill. The potion was poisoned! Find the culprit, the substance used, and where they brewed it.",
    culprit: "Bramble the Hedgehog",
    item: "Eldermist Elixir",
    location: "Alchemist's Glade",
    motive: "Bramble accidentally knocked his experimental potion into the well while searching for a lost brass button.",
    suspects: [
      {
        name: "Thistle the Pixie",
        description: "A tiny, mischievous pixie with wings like autumn leaves. Constantly giggling and smelling of sweet pollen.",
        motive: "Wants to play jokes and see the water change colors.",
        alibi: "Claims they were decorating the Grave of the Lost King with wild roses."
      },
      {
        name: "Bramble the Hedgehog",
        description: "An old, grumpy hedgehog wearing tiny spectacles. He carries a sack of shiny trinkets.",
        motive: "Looking for shiny metals and experimenting with alchemical yeasts.",
        alibi: "Was searching for a dropped brass button in the Shimmering Hollow."
      },
      {
        name: "Celeste the Star-Owl",
        description: "A magnificent white owl with feathers that shimmer like the night sky. She speaks only in riddles.",
        motive: "Dislikes the dryad's noisy ceremonies.",
        alibi: "Was roosting at the Whispering Cairn listening to the wind."
      },
      {
        name: "Rowan the Ranger",
        description: "A silent mortal hunter who lost his way in the grove years ago. He is fiercely protective of the trees.",
        motive: "Suspected the Dryad was harboring dark shadow spirits.",
        alibi: "Was cleaning his boots at the Sunken Temple."
      }
    ],
    landmarkClues: [
      {
        landmarkName: "Whispering Cairn",
        clueTitle: "Wise Owl Pellets",
        clueText: "You find fresh pellets containing beetle shells under the owl roost. Celeste indeed stayed here all night, deep in meditation."
      },
      {
        landmarkName: "Shimmering Hollow",
        clueTitle: "Rose Petals",
        clueText: "A few freshly cut wild rose petals float on the pond. Thistle the Pixie's laughter echoes in the wind, confirming her story of harvesting flowers elsewhere."
      },
      {
        landmarkName: "Alchemist's Glade",
        clueTitle: "Shattered Amber Flask",
        clueText: "The shards of a glass flask smell strongly of fermented berry yeast and vinegar—the Eldermist Elixir. A brass button with a hedgehog emblem lies nearby."
      },
      {
        landmarkName: "Grave of the Lost King",
        clueTitle: "Ranger's Campfire",
        clueText: "Cold ashes of a ranger's small cook-fire lie here. Rowan's signature bootprints lead away toward the Temple, far from the well."
      },
      {
        landmarkName: "Sunken Temple",
        clueTitle: "Cleaned Leather Scrap",
        clueText: "A discarded scrap of clean leather shows Rowan spent hours scrubbing mud off his ranger gear near the temple springs."
      }
    ]
  }
];

// Atmospheric offline landmarks text and interactive choices
const OFFLINE_INVESTIGATIONS: Record<string, { narrative: string, interactionChoices: Array<{ label: string, outcome: string }> }> = {
  "whispering cairn": {
    narrative: "The wind howls through the ancient, towering monoliths of the Whispering Cairn. The air is charged with a static hum, and the stones seem to vibrate with faint, long-forgotten memories. You step carefully, feeling the heavy gaze of invisible woodland watchers.",
    interactionChoices: [
      {
        label: "Whistle back to the whispering winds",
        outcome: "The wind mimics your tune in a perfect, eerie harmony, and a small blue wildflower blooms at your feet."
      },
      {
        label: "Touch the central vibrating monolith",
        outcome: "A brief flash of starlight fills your mind, leaving a warm sensation and a feeling of peace."
      }
    ]
  },
  "shimmering hollow": {
    narrative: "You step into the Shimmering Hollow, a sunken glen filled with soft, iridescent mist. Floating glowing spores slowly drift like underwater fireflies. The damp moss is cool beneath your feet, and the gentle trickle of a hidden spring fills the air with melodic murmurs.",
    interactionChoices: [
      {
        label: "Gather a handful of glowing spores",
        outcome: "The spores swirl in your palm, casting a soft, comforting green glow before dissolving into sweet pollen."
      },
      {
        label: "Peer into the crystal-clear pool",
        outcome: "Your reflection ripples, showing a brief glimpse of yourself wearing a crown of stars."
      }
    ]
  },
  "alchemist's glade": {
    narrative: "The Alchemist's Glade is rich with the aroma of dried lavender, crushed sage, and sweet bubbling elixirs. Glass vials, iron cauldrons, and weathered grimoires are neatly organized around a colossal hollow oak tree that serves as a workshop.",
    interactionChoices: [
      {
        label: "Inhale the fumes of the copper cauldron",
        outcome: "Your senses sharpen instantly, and you hear the distant chattering of squirrels translating into a soft song."
      },
      {
        label: "Examine the recipe books on the bark shelf",
        outcome: "You find recipes for potions of courage, friendship, and deep dreamless slumber written in golden ink."
      }
    ]
  },
  "grave of the lost king": {
    narrative: "A solemn quiet hangs over the Grave of the Lost King. An ancient stone sarcophagus, covered in vibrant green ivy and delicate white snowdrops, sits in a peaceful forest clearing. The soft light filtering through the birch canopy feels holy and eternal.",
    interactionChoices: [
      {
        label: "Place a small stone of respect on the tomb",
        outcome: "The wind rustles the birch leaves, and a soft, warm breeze wraps around you like a spectral thank-you."
      },
      {
        label: "Inspect the ancient carvings on the stone",
        outcome: "The runic carvings depict a king sharing bread with stags, foxes, and pixies under a smiling sun."
      }
    ]
  },
  "sunken temple": {
    narrative: "Ruined stone arches, half-swallowed by the lake and overgrown with water lilies, mark the entrance to the Sunken Temple. The water is clear but deep, reflecting the shifting patterns of the sky. Bubbles occasionally rise from the submerged sanctuary.",
    interactionChoices: [
      {
        label: "Toss a wild berry into the bubbling water",
        outcome: "A friendly water spirit shape-shifts into a dolphin of pure water, leaps gracefully, and splashes back down."
      },
      {
        label: "Sit on the ruined stone stairs to meditate",
        outcome: "The gentle lapping of the waves calms your thoughts, and you feel completely attuned to the forest's heartbeat."
      }
    ]
  }
};

// Robust helper to query Gemini API with custom retries and exponential backoff
async function retryGenerateContent(config: any, maxRetries = 2, delayMs = 1200): Promise<any> {
  let attempt = 0;
  while (true) {
    try {
      return await ai.models.generateContent(config);
    } catch (error: any) {
      attempt++;
      if (attempt > maxRetries) {
        throw error;
      }
      console.log(`[Gemini Sync] Connection pending (attempt ${attempt}/${maxRetries + 1}). Retrying in ${delayMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      // Increase delay for next retry
      delayMs = delayMs * 1.5;
    }
  }
}

// POST /api/mystery/create
app.post("/api/mystery/create", async (req, res) => {
  try {
    const prompt = `Generate a cozy, enchanted fantasy mystery set in a procedurally generated forest.
The forest has the following key landmarks:
${LANDMARKS.map(l => `- ${l}`).join("\n")}

You must generate:
1. A poetic, intriguing Title for the mystery.
2. A Description setting the atmosphere and introducing the core conflict (e.g., a sacred artifact is missing, a magical stream is corrupted, a forest spirit is asleep).
3. Exactly 4 unique suspects who live in or roam the forest. Give them rich descriptions, alibis, and potential motives that make them look guilty, but only one is the true culprit.
4. A Secret Solution specifying the true culprit, the missing magical item, the exact landmark where the disruption happened, and the true motive.
5. Exactly 5 landmark clues (one for each landmark). The clues should weave a coherent logic puzzle. For example, some clues can exonerate suspects (e.g., "The suspect with muddy boots wasn't near the temple") or place them somewhere (e.g., "Feathers were found near the Whispering Cairn").

Make the mystery logically solvable if the player visits all landmarks and reads the clues in their notebook. Ensure the clues are cohesive and together they point to exactly one true culprit, item, and location.`;

    let mysteryData: any = null;
    try {
      const response = await retryGenerateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert game master and writer of cozy fantasy murder-mystery and puzzle adventure games. Your mysteries are atmospheric, elegant, and logically sound.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "The name of the mystery" },
              description: { type: Type.STRING, description: "Atmospheric introduction narrative for the player" },
              culprit: { type: Type.STRING, description: "The name of the guilty suspect (must match one of the suspects exactly)" },
              item: { type: Type.STRING, description: "The missing magical item or source of the mystery" },
              location: { type: Type.STRING, description: "The landmark where the event occurred (must be one of the 5 landmarks)" },
              motive: { type: Type.STRING, description: "The true motive behind the event" },
              suspects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Name of the suspect (creature, spirit, or traveler)" },
                    description: { type: Type.STRING, description: "Brief visual description and personality" },
                    motive: { type: Type.STRING, description: "Their apparent motive that casts suspicion on them" },
                    alibi: { type: Type.STRING, description: "Their explanation of where they were" }
                  },
                  required: ["name", "description", "motive", "alibi"]
                }
              },
              landmarkClues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    landmarkName: { type: Type.STRING, description: "The exact name of the landmark where this clue is found" },
                    clueTitle: { type: Type.STRING, description: "A short, evocative title for the clue, e.g. 'Scratched Bark', 'Silver Leaf'" },
                    clueText: { type: Type.STRING, description: "Detailed narrative text of the clue, explaining what is observed and its logical implication" }
                  },
                  required: ["landmarkName", "clueTitle", "clueText"]
                }
              }
            },
            required: ["title", "description", "culprit", "item", "location", "motive", "suspects", "landmarkClues"]
          }
        }
      });

      mysteryData = JSON.parse(response.text || "{}");
    } catch (apiError: any) {
      console.log("[Gemini Fallback] Activating offline mystery case files for gameplay continuity.");
      // Seamlessly fall back to one of the beautiful pre-designed cozy mysteries
      const selectedMystery = OFFLINE_MYSTERIES[Math.floor(Math.random() * OFFLINE_MYSTERIES.length)];
      mysteryData = {
        ...selectedMystery,
        isOfflineFallback: true
      };
    }

    res.json(mysteryData);
  } catch (error: any) {
    console.error("Error creating mystery:", error);
    res.status(500).json({ error: error.message || "Failed to generate mystery" });
  }
});

// POST /api/mystery/investigate
app.post("/api/mystery/investigate", async (req, res) => {
  try {
    const { landmarkName, activeMystery, discoveredClues } = req.body;

    if (!landmarkName || !activeMystery) {
      return res.status(400).json({ error: "Missing landmarkName or activeMystery" });
    }

    // Find the clue associated with this landmark from the active mystery
    const clueObj = activeMystery.landmarkClues?.find(
      (c: any) => c.landmarkName.toLowerCase() === landmarkName.toLowerCase()
    );

    const clueContext = clueObj 
      ? `There is a crucial clue hidden here: "${clueObj.clueTitle}" - "${clueObj.clueText}".`
      : "There are no direct clues about the core mystery hidden here, but there is still plenty to observe.";

    const prompt = `The player is exploring the procedurally generated forest and has arrived at the landmark: "${landmarkName}".
Active Mystery: "${activeMystery.title}"
Intro Context: "${activeMystery.description}"

Suspects in the forest:
${activeMystery.suspects?.map((s: any) => `- ${s.name}: ${s.description}`).join("\n")}

Landmark Clue Situation:
${clueContext}

Clues discovered by the player so far:
${discoveredClues && discoveredClues.length > 0 
  ? discoveredClues.map((c: any) => `- [${c.landmarkName}] ${c.clueTitle}: ${c.clueText}`).join("\n") 
  : "None yet."}

Please generate an atmospheric, highly immersive description (about 2-3 paragraphs) of the player investigating "${landmarkName}".
Include:
1. Sensory details of the environment (the sounds, colors, and magical energy).
2. If there is a clue here, narrate how the player uncovers it organically.
3. If appropriate, describe a brief, mysterious encounter with a local woodland creature or spirit that whispers a riddle, or comment on the environment.
4. Also generate exactly 2 custom choices of actions the player can perform here (e.g., 'Examine the glowing mushrooms', 'Leave an offering of berries', 'Listen to the rustling leaves'). These should be flavor actions that add depth. For each action, write a short, magical outcome that happens when selected.`;

    let investigationResult: any = null;
    try {
      const response = await retryGenerateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the Forest Narrator, an ancient and wise presence. You write with beautiful, atmospheric prose, rich with sensory details and magical wonder.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              narrative: { type: Type.STRING, description: "Atmospheric narrative text of the investigation" },
              interactionChoices: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING, description: "The button label, e.g., 'Whistle a melody to the birds'" },
                    outcome: { type: Type.STRING, description: "The magical outcome text when the player chooses this action" }
                  },
                  required: ["label", "outcome"]
                },
                description: "Exactly two interesting interactions or flavor actions"
              }
            },
            required: ["narrative", "interactionChoices"]
          }
        }
      });

      investigationResult = JSON.parse(response.text || "{}");
    } catch (apiError: any) {
      console.log(`[Gemini Fallback] Activating offline investigation narrative for landmark: ${landmarkName}`);
      
      const fallbackKey = landmarkName.toLowerCase();
      const fallback = OFFLINE_INVESTIGATIONS[fallbackKey] || {
        narrative: `You step carefully into ${landmarkName}. The whispering leaves overhead speak of ancient secrets, but the wind is currently blowing too strong to hear clearly. Magic ripples through the soil beneath your boots.`,
        interactionChoices: [
          { label: "Observe the surrounding trees", outcome: "The ancient boughs creak softly, comforting your weary spirit." },
          { label: "Rest momentarily against a mossy stone", outcome: "You feel grounded, connected to the deep heartbeat of the earth." }
        ]
      };

      // Ensure that if a clue exists, we weave it into the narrative beautifully so the player gets the crucial gameplay clue!
      let narrative = fallback.narrative;
      if (clueObj) {
        narrative += `\n\nAs you comb the area, your eyes catch a curious sight: **${clueObj.clueTitle}**. ${clueObj.clueText}`;
      }

      investigationResult = {
        narrative,
        interactionChoices: fallback.interactionChoices,
        isOfflineFallback: true
      };
    }

    // Generate unique visual placeholder/illustration for the landmark
    let imageUrl = "";
    try {
      console.log(`[Gemini Image] Attempting image generation for landmark: ${landmarkName}`);
      const imagePrompt = `Cozy fantasy game illustration of ${landmarkName} in a mysterious magical forest. Highly detailed digital art, warm ambient lighting, beautiful scenery, 4:3 aspect ratio.`;
      const imgResponse = await retryGenerateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: imagePrompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "4:3",
          },
        },
      });

      for (const part of imgResponse.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64EncodeString: string = part.inlineData.data;
          imageUrl = `data:image/png;base64,${base64EncodeString}`;
          break;
        }
      }
    } catch (imgError: any) {
      console.log(`[Gemini Image Fallback] Activating high-quality local seeded placeholder for: ${landmarkName}`);
      const fallbackImages: Record<string, string> = {
        "whispering cairn": "/src/assets/images/whispering_cairn_1782654924524.jpg",
        "shimmering hollow": "/src/assets/images/shimmering_hollow_1782654939529.jpg",
        "alchemist's glade": "/src/assets/images/alchemists_glade_1782654958009.jpg",
        "grave of the lost king": "/src/assets/images/grave_lost_king_1782654968216.jpg",
        "sunken temple": "/src/assets/images/sunken_temple_1782654980846.jpg"
      };
      imageUrl = fallbackImages[landmarkName.toLowerCase()] || "/src/assets/images/whispering_cairn_1782654924524.jpg";
    }

    res.json({
      ...investigationResult,
      revealedClue: clueObj || null,
      imageUrl
    });
  } catch (error: any) {
    console.error("Error investigating landmark:", error);
    res.status(500).json({ error: error.message || "Failed to generate investigation" });
  }
});

// POST /api/mystery/solve
app.post("/api/mystery/solve", async (req, res) => {
  try {
    const { activeMystery, playerDeduction, submittedCulprit, submittedItem, submittedLocation } = req.body;

    if (!activeMystery || !playerDeduction || !submittedCulprit || !submittedItem || !submittedLocation) {
      return res.status(400).json({ error: "Missing activeMystery, playerDeduction, submittedCulprit, submittedItem, or submittedLocation" });
    }

    const trueCulprit = activeMystery.culprit;
    const trueItem = activeMystery.item;
    const trueLocation = activeMystery.location;

    // Check match (be reasonably forgiving with casing/whitespace)
    const culpritMatch = submittedCulprit.trim().toLowerCase() === trueCulprit.trim().toLowerCase();
    const itemMatch = submittedItem.trim().toLowerCase() === trueItem.trim().toLowerCase();
    const locationMatch = submittedLocation.trim().toLowerCase() === trueLocation.trim().toLowerCase();

    const isCorrect = culpritMatch && itemMatch && locationMatch;

    const prompt = `The player is standing at the Deduction Altar trying to solve the forest mystery: "${activeMystery.title}".
Secret Solution:
- True Culprit: ${trueCulprit}
- True Item: ${trueItem}
- True Location: ${trueLocation}
- True Motive: ${activeMystery.motive}

Player's Submission:
- Accused Culprit: ${submittedCulprit} (Correct: ${culpritMatch ? "Yes" : "No"})
- Identified Item: ${submittedItem} (Correct: ${itemMatch ? "Yes" : "No"})
- Identified Location: ${submittedLocation} (Correct: ${locationMatch ? "Yes" : "No"})
- Player's Logic/Explanation: "${playerDeduction}"

Evaluate the player's submission.
If they got all three elements correct, generate a beautiful, celebratory resolution epilogue. Describe how the magical balance is restored, what happens to the culprit (e.g. they apologize, return the item, and the forest forgives them), and how the forest blooms with gratitude.
If they are incorrect (missing one or more elements), generate a gentle, mysterious response in the voice of the forest. Tell them the spirits shake their heads in sorrow, the truth still remains shrouded, and give them a cryptic hint based on their deduction or what they missed, prompting them to keep exploring. Do NOT give away the exact answer directly.`;

    let solveResult: any = null;
    try {
      const response = await retryGenerateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the Elder Spirit of the forest, evaluating the mortal player's solution to the woodland mystery. Speak with grandeur, wisdom, and magical prose.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN, description: "Whether the player's submission is fully correct" },
              feedback: { type: Type.STRING, description: "Wise feedback, encouragement, or hint" },
              epilogue: { type: Type.STRING, description: "Beautiful closing story if correct, or a description of the mystery remaining unsolved if incorrect" }
            },
            required: ["isCorrect", "feedback", "epilogue"]
          }
        }
      });

      solveResult = JSON.parse(response.text || "{}");
    } catch (apiError: any) {
      console.log("[Gemini Fallback] Activating offline solver evaluation feedback.");
      if (isCorrect) {
        solveResult = {
          isCorrect: true,
          feedback: "The Elder Spirit's eyes glow with ancient, warm starlight. 'Mortal explorer, you have pierced through the fog of doubt and aligned the cosmic runes of truth. The grove is made whole by your wisdom.'",
          epilogue: `The culprit, ${submittedCulprit}, acknowledges their mistake with a soft blush, returning the ${submittedItem} to its rightful place at the ${submittedLocation}. Immediately, the heavy mist disperses. The roots of the world-tree pulse with fresh green sap, and the woodland spirits sing a chorus of gratitude that will echo through the trees for centuries.`
        };
      } else {
        // Construct detailed cryptic hints based on what was wrong
        const hintParts: string[] = [];
        if (!culpritMatch) hintParts.push("the true identity of the disturber remains cloaked in mystery");
        if (!itemMatch) hintParts.push("the specific magical artifact of imbalance is misaligned in your thoughts");
        if (!locationMatch) hintParts.push("the sacred landmark of the incident is incorrectly aligned");

        const hintMessage = hintParts.join(", and ");

        solveResult = {
          isCorrect: false,
          feedback: `The Elder Spirit sighs, a sound like autumn leaves rustling in a cold wind. 'The runes of your theory are misaligned, child. ${hintMessage}. Look closer at the clues caught in the moss.'`,
          epilogue: "The mist remains thick, and the forest creatures watch you with anxious, questioning eyes. Seek out the remaining landmarks, read your notebook carefully, and return when your theory is complete."
        };
      }
    }

    // Ensure we force isCorrect to match our server-side validation to avoid Gemini hallucinating a "true" when they got it wrong
    solveResult.isCorrect = isCorrect;

    res.json(solveResult);
  } catch (error: any) {
    console.error("Error solving mystery:", error);
    res.status(500).json({ error: error.message || "Failed to process solution" });
  }
});

// Vite middleware and static asset serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
