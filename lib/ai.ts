// FarmLink AI assistant — demo engine.
// If OPENAI_API_KEY / ANTHROPIC_API_KEY exist, route to the real model (wired in route.ts).
// Otherwise this rule-based responder gives believable, domain-grounded answers in EN + SW.

import { MARKET_PRICES } from "./data";

export type Lang = "en" | "sw";

export type AIReply = {
  text: string;
  chips?: string[];
};

const SW = {
  greet: "Habari! Mimi ni msaidizi wako wa kilimo wa FarmLink. Naweza kukusaidia na bei, magonjwa ya mazao, mbolea, na ratiba za kupanda.",
  notSure: "Sina uhakika kabisa, lakini hivi ndivyo wakulima wengi hufanya:",
};

export function detectLang(text: string): Lang {
  const sw = ["habari", "mboga", "bei", "mahindi", "shamba", "mbolea", "ugonjwa", "panda", "mvua", "asante", "ndizi"];
  const t = text.toLowerCase();
  return sw.some((w) => t.includes(w)) ? "sw" : "en";
}

export function demoAnswer(message: string): AIReply {
  const t = message.toLowerCase();
  const lang = detectLang(message);

  // Swahili → English crop aliases so price/disease intents match either language
  const SW_CROPS: Record<string, string> = {
    mahindi: "maize", nyanya: "tomatoes", viazi: "potatoes", parachichi: "avocado",
    vitunguu: "onions", kitunguu: "onions", kabichi: "cabbage", kahawa: "coffee",
    ndizi: "bananas", maharagwe: "french beans", sukuma: "kale",
  };
  const normalized = Object.entries(SW_CROPS).reduce((s, [sw, en]) => s.replaceAll(sw, en), t);

  // Price prediction
  if (/(price|bei|cost|sell|worth|market|ngapi)/.test(t)) {
    const crop = MARKET_PRICES.find((p) => normalized.includes(p.crop.toLowerCase().split(" ")[0]));
    if (crop) {
      const fc = Math.round(crop.price * (1 + (crop.change > 0 ? 0.06 : 0.03)));
      return {
        text:
          lang === "sw"
            ? `Bei ya sasa ya ${crop.crop} ni KES ${crop.price}/kg (${crop.county}). Mwelekeo wa wiki 2 zijazo: ~KES ${fc}/kg. Ushauri: ${crop.change > 0 ? "subiri siku 5–7 kabla ya kuuza." : "uza sasa, bei inashuka."}`
            : `Current ${crop.crop} price is KES ${crop.price}/kg in ${crop.county} (${crop.change > 0 ? "+" : ""}${crop.change}% today). My 2-week forecast: ~KES ${fc}/kg. ${crop.change > 0 ? "Prices are climbing — consider holding 5–7 days if you have storage." : "Prices are softening — selling now likely beats waiting."}`,
        chips: ["Best market to sell?", "Storage near me", "Set a price alert"],
      };
    }
    return {
      text:
        lang === "sw"
          ? "Niambie zao gani (mf. mahindi, nyanya, parachichi) nikupe bei na utabiri."
          : "Tell me the crop (e.g. maize, tomatoes, avocado) and I'll give you today's price plus a 2-week forecast.",
      chips: ["Maize price", "Tomato price", "Avocado price"],
    };
  }

  // Disease detection
  if (/(disease|ugonjwa|spot|blight|wilt|yellow|fungus|pest|leaf|rot|madoa|jani)/.test(t)) {
    return {
      text:
        lang === "sw"
          ? "Pakia picha ya jani lililoathirika. Mfano: madoa ya kahawia kwenye nyanya = ukungu wa baa (late blight). Tibu kwa fungicide ya copper, ondoa majani yaliyoathirika, na epuka kumwagilia juu ya majani."
          : "Upload a clear photo of the affected leaf and I'll diagnose it (our vision model handles 38 crop diseases). Quick example: brown concentric spots on tomato = early blight → apply copper-based fungicide, remove infected leaves, avoid overhead watering.",
      chips: ["Upload leaf photo", "Common maize diseases", "Organic treatments"],
    };
  }

  // Fertilizer
  if (/(fertili|mbolea|npk|nutrient|soil|manure)/.test(t)) {
    return {
      text:
        lang === "sw"
          ? "Kwa udongo wa kawaida: tumia DAP wakati wa kupanda (50kg/eka) na CAN kwa kukuza baada ya wiki 3–4. Pima udongo kwanza — naweza kukuunganisha na maabara ya karibu."
          : "For most Kenyan highland soils: apply DAP at planting (50kg/acre) then top-dress with CAN at 3–4 weeks. But test first — over-liming raises pH and locks out phosphorus. Want me to recommend by crop and county?",
      chips: ["Fertilizer for maize", "Soil testing labs", "Organic options"],
    };
  }

  // Planting schedule / weather
  if (/(plant|panda|season|schedule|when|weather|mvua|rain|forecast)/.test(t)) {
    return {
      text:
        lang === "sw"
          ? "Mvua za masika zinatarajiwa kuendelea wiki 3 zijazo katika maeneo ya juu. Wakati mzuri wa kupanda mahindi ni sasa. Epuka kupanda nyanya hadi mvua kubwa zipungue."
          : "Long-rains are forecast to taper over the next 3 weeks in the highlands. Good window to plant maize and beans now; hold tomatoes until heavy rain eases to avoid blight pressure. Which crop and county are you planning?",
      chips: ["Planting calendar", "7-day weather", "Climate risk alerts"],
    };
  }

  // Greeting / fallback
  if (/(hi|hello|habari|hey|jambo|sasa)/.test(t) || t.trim().length < 4) {
    return {
      text:
        lang === "sw"
          ? SW.greet
          : "Hi! I'm your FarmLink AI agronomist. I can predict crop prices, diagnose diseases from photos, recommend fertilizers, plan planting schedules, and read the weather — in English or Swahili.",
      chips: ["Predict maize price", "Diagnose a sick plant", "When should I plant?"],
    };
  }

  return {
    text:
      lang === "sw"
        ? `${SW.notSure} jaribu kuuliza kuhusu bei, magonjwa, mbolea, au ratiba ya kupanda.`
        : "I can help most with crop prices, disease diagnosis from photos, fertilizer plans, planting schedules, and weather. Try one of these:",
    chips: ["Maize price forecast", "Upload leaf photo", "Fertilizer advice", "Planting schedule"],
  };
}
