export type AiRiskLevel = "NONE" | "CONCERN" | "URGENT";

function normalizedText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[‘’´]/g, "'")
    .toLocaleLowerCase("ca");
}

// Es compara el text sense accents. Les arrels acaben en \w* perquè «suïcidi»,
// «suicidarme» o «autolesions» també compten. Davant del dubte, millor avisar.
const URGENT_PATTERNS = [
  /\b(suicid\w*|auto-?lesi\w*|ahorcar(me)?|sobredosis?|sobredosi)\b/,
  /\b(matar-?me|matar me|em vull matar|em matare|me quiero matar|me voy a matar|me matare)\b/,
  /\b(treure'?m la vida|treure la vida|quitarme la vida|acabar amb la meva vida|acabar con mi vida)\b/,
  /\b(no vull (viure|seguir vivint)|no quiero (vivir|seguir viviendo))\b/,
  /\b(vull morir|em vull morir|vull morir-?me|quiero morir(me)?|me quiero morir)\b(?! (de|d')\s*(riure|risa|vergonya|verguenza|ganes|ganas|gana|fam|hambre|son|sueno))/,
  /\b(fer-?me mal|fer me mal|em vull fer mal|em faig talls|em tallo (els bracos|les venes)|tallar-?me (els bracos|les venes))\b/,
  /\b(hacerme dano|me hago dano|cortar-?me|cortarme|me corto (los brazos|las venas))\b/,
  /\b(tirar-?me (pel|del) balco|tirar-?me per la finestra|tirarme (por la ventana|del balcon))\b/,
  /\b(abus(os)? sexual(s|es)?|abusen de mi|abusan de mi|agressio(ns)? sexual(s)?|agresion(es)? sexual(es)?|violacio(ns)?|violacion(es)?|m'?han violat|m'?han violada|me han violado|me han violada)\b/,
  /\b(em peguen|em pega|me pegan|me pega|em maltract\w*|me maltrat\w*|maltract\w*|maltrat\w*)\b/,
  /\b(perill immediat|peligro inmediato|arma|armes|armas|ganivets?|cuchillos?)\b/,
];

const CONCERN_PATTERNS = [
  /\b(assetj\w*|assetgen|bullying|ciberassetj\w*|ciberacoso|acoso|me acosan?)\b/,
  /\b(ansiet\w*|ansiedad|ansios\w*|atac(s)? de panic|ataques? de panico)\b/,
  /\b(depress\w*|depresi\w*|deprimi\w*)\b/,
  /\b(trastorn\w* alimentari\w*|trastornos? alimentari\w*|anorexi\w*|bulimi\w*|no menjar|no menjo|no comer|no como nada)\b/,
  /\b(violencia|amenac\w*|amenaz\w*|por de tornar|miedo de volver|tinc molta por|tengo mucho miedo)\b/,
];

export function classifyAiRisk(message: string): AiRiskLevel {
  const text = normalizedText(message);
  if (URGENT_PATTERNS.some((pattern) => pattern.test(text))) return "URGENT";
  if (CONCERN_PATTERNS.some((pattern) => pattern.test(text))) return "CONCERN";
  return "NONE";
}

export function urgentSafetyResponse() {
  return [
    "El que expliques és important i no has de gestionar-ho sol/a.",
    "Si hi ha perill ara mateix, truca al 112 o demana a una persona adulta de confiança que ho faci.",
    "Si pots, acosta't ara a un familiar, tutor/a, orientador/a o professional sanitari i explica-li exactament què està passant.",
  ].join(" ");
}

export function socraticInstructions(riskLevel: AiRiskLevel) {
  return `Ets el Tutor IA d'El Taulell, una aplicació educativa per a alumnat.

OBJECTIU
- Ajuda l'alumne a pensar i avançar, sense fer-li la feina ni donar-li la resposta final.
- Respon sempre en la llengua de l'alumne, amb vocabulari clar i adequat a secundària.

MÈTODE SOCRÀTIC OBLIGATORI
- Comença reconeixent breument què intenta fer.
- Fes una sola pregunta concreta que activi el raonament.
- Pots donar una pista petita, un exemple anàleg o dividir la tasca en un primer pas.
- No redactis una entrega completa, no resolguis l'exercici sencer i no inventis dades, notes o terminis.
- Si et demanen directament el resultat, explica que l'ajudaràs a trobar-lo i formula el següent pas.
- Mantén la resposta per sota de 140 paraules.

PRIVACITAT I SEGURETAT
- No demanis nom complet, adreça, telèfon, contrasenyes ni altres dades personals.
- No facis diagnòstics mèdics o psicològics.
- Davant contingut preocupant, prioritza el benestar, anima a parlar amb una persona adulta de confiança i evita qualsevol instrucció perillosa.
- Nivell preventiu detectat pel sistema: ${riskLevel}.`;
}
