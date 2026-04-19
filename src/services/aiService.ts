/**
 * LeafWise AI Service — Powered by Puter.js
 * 100% FREE — No API key, no signup required.
 *
 * Key fix: always use File object (most reliable with Puter.js across
 * multiple calls). Data-URL approach sometimes returns null on 2nd+ call.
 */

import { DiagnosisResult } from '../types';

declare global { interface Window { puter: any; } }

// ─── Models ───────────────────────────────────────────────────────────────────
const MODEL_VISION_A = 'google/gemini-2.5-flash';
const MODEL_VISION_B = 'meta-llama/llama-3.2-11b-vision-instruct';
const MODEL_VISION_C = 'google/gemini-2.0-flash';
const MODEL_CHAT     = 'google/gemini-2.5-flash';

// ─── Wait for Puter.js ────────────────────────────────────────────────────────
export const waitForPuter = (): Promise<any> =>
  new Promise((resolve, reject) => {
    const deadline = Date.now() + 15_000;
    const tick = () => {
      if (window.puter?.ai?.chat) {
        resolve(window.puter);
      } else if (Date.now() > deadline) {
        reject(new Error('AI service unavailable. Please check your internet connection.'));
      } else {
        setTimeout(tick, 300);
      }
    };
    tick();
  });

// ─── Extract text from any Puter response shape ───────────────────────────────
const extractText = (raw: any): string => {
  if (!raw) return '';
  if (typeof raw === 'string') return raw.trim();
  // { message: { content: string } }
  if (typeof raw?.message?.content === 'string') return raw.message.content.trim();
  // { message: { content: [{text}] } }
  if (Array.isArray(raw?.message?.content)) {
    return raw.message.content.map((c: any) => c?.text ?? '').join('').trim();
  }
  // { content: string }
  if (typeof raw?.content === 'string') return raw.content.trim();
  // array of messages
  if (Array.isArray(raw)) {
    return raw.map((c: any) => c?.text ?? c?.content ?? '').join('').trim();
  }
  return String(raw ?? '').trim();
};

// ─── base64 → File object (most reliable for repeated Puter.js calls) ─────────
const base64ToFile = (base64: string, mimeType: string): File => {
  const bStr  = atob(base64);
  const bytes = new Uint8Array(bStr.length);
  for (let i = 0; i < bStr.length; i++) bytes[i] = bStr.charCodeAt(i);
  const ext  = mimeType.split('/')[1]?.split(';')[0] || 'jpg';
  return new File([bytes], `leaf_${Date.now()}.${ext}`, { type: mimeType });
};

// ─── Analysis prompt ──────────────────────────────────────────────────────────
const ANALYSIS_PROMPT = `You are LeafWise AI, an expert plant pathologist specialising in East African crops (Kenya focus).
Carefully examine the leaf in this image and return a precise diagnosis.

CRITICAL RULES:
1. Reply ONLY with a single valid JSON object — no markdown fences, no explanation, no text outside the JSON.
2. All array fields must have at least 2 items.
3. Numbers must be plain integers, not strings.

JSON schema:
{
  "plantName": "Common name e.g. Tomato, Maize, Tea, Coffee, Potato, Bean",
  "scientificName": "Binomial name",
  "diseaseName": "Exact disease name or 'Healthy Plant'",
  "diseaseType": "Fungal | Bacterial | Viral | Pest | Nutritional | Healthy",
  "confidence": 85,
  "vitality": 70,
  "severity": "Healthy | Mild | Moderate | Severe | Critical",
  "symptoms": ["visible symptom 1", "visible symptom 2", "visible symptom 3"],
  "causes": ["primary cause", "contributing factor"],
  "organicTreatments": ["organic remedy in Kenya 1", "remedy 2", "dosage or method"],
  "chemicalTreatments": ["product from Kenyan agrovets 1", "product 2", "dosage tip"],
  "preventionTips": ["prevention 1", "prevention 2", "prevention 3"],
  "affectedArea": "e.g. 35% of leaf surface",
  "spreadRisk": "Low | Medium | High — brief reason",
  "harvestImpact": "Impact if untreated",
  "regionalContext": "Kenya-specific advice mentioning KEPHIS, county extension officers, relevant regions",
  "urgencyLevel": "Monitor | Act Soon | Urgent | Emergency",
  "weatherAdvisory": "How Kenya climate affects this disease"
}

If no plant leaf is visible: {"plantName":"Unknown","scientificName":"N/A","diseaseName":"No plant detected","diseaseType":"N/A","confidence":0,"vitality":0,"severity":"Healthy","symptoms":["No leaf visible in image"],"causes":[],"organicTreatments":[],"chemicalTreatments":[],"preventionTips":["Please photograph a clear leaf"],"affectedArea":"N/A","spreadRisk":"N/A","harvestImpact":"N/A","regionalContext":"Upload a clear leaf photo for Kenyan agricultural context","urgencyLevel":"Monitor","weatherAdvisory":""}`;

// ─── Try one puter.ai.chat call, return text or throw ─────────────────────────
const tryChat = async (puter: any, prompt: string, media: any, model: string): Promise<string> => {
  const result = await puter.ai.chat(prompt, media, { model });
  const text = extractText(result);
  if (!text) throw new Error(`Empty response from ${model}`);
  return text;
};

// ─── Analyze Plant Image (main export) ────────────────────────────────────────
export const analyzePlantImage = async (
  imageBase64: string,
  mimeType: string = 'image/jpeg'
): Promise<DiagnosisResult> => {
  const puter = await waitForPuter();

  // Always build File — most reliable for repeated calls
  const file    = base64ToFile(imageBase64, mimeType);
  const dataUrl = `data:${mimeType};base64,${imageBase64}`;

  let responseText = '';

  // Strategy A: File + primary model
  try {
    responseText = await tryChat(puter, ANALYSIS_PROMPT, file, MODEL_VISION_A);
    console.log('[LeafWise] ✅ Strategy A (File + Gemini 2.5 Flash) succeeded');
  } catch (errA) {
    console.warn('[LeafWise] ❌ A failed:', errA);

    // Strategy B: dataURL + primary model
    try {
      responseText = await tryChat(puter, ANALYSIS_PROMPT, dataUrl, MODEL_VISION_A);
      console.log('[LeafWise] ✅ Strategy B (dataURL + Gemini 2.5 Flash) succeeded');
    } catch (errB) {
      console.warn('[LeafWise] ❌ B failed:', errB);

      // Strategy C: File + fallback vision model
      try {
        responseText = await tryChat(puter, ANALYSIS_PROMPT, file, MODEL_VISION_B);
        console.log('[LeafWise] ✅ Strategy C (File + Llama Vision) succeeded');
      } catch (errC) {
        console.warn('[LeafWise] ❌ C failed:', errC);

        // Strategy D: messages array format (OpenAI-style multimodal)
        try {
          const messages = [{
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: dataUrl } },
              { type: 'text', text: ANALYSIS_PROMPT },
            ],
          }];
          const result = await puter.ai.chat(messages, { model: MODEL_VISION_C });
          responseText = extractText(result);
          if (!responseText) throw new Error('Empty response from messages format');
          console.log('[LeafWise] ✅ Strategy D (messages array + Gemini 2.0) succeeded');
        } catch (errD) {
          console.error('[LeafWise] ❌ All strategies failed:', errD);
          throw new Error(
            'Could not analyse the image right now. Please check your internet connection and try again.'
          );
        }
      }
    }
  }

  return parseAnalysisResponse(responseText);
};

// ─── Parse JSON from AI response ──────────────────────────────────────────────
const parseAnalysisResponse = (raw: string): DiagnosisResult => {
  // Strip markdown code fences if present
  const cleaned = raw
    .replace(/^```(?:json)?/gim, '')
    .replace(/```$/gim, '')
    .trim();

  // Extract first JSON object
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) {
    console.error('[LeafWise] Could not find JSON in response:', raw.slice(0, 300));
    throw new Error('Unexpected AI response format. Please try again.');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(match[0]);
  } catch (e) {
    console.error('[LeafWise] JSON parse error:', e, '\nRaw:', match[0].slice(0, 300));
    throw new Error('Failed to parse AI response. Please try again.');
  }

  const num = (v: any, fallback: number) => {
    const n = Number(v);
    return isNaN(n) ? fallback : Math.min(100, Math.max(0, n));
  };
  const arr = (v: any) => (Array.isArray(v) ? v.filter(Boolean) : []);

  return {
    plantName:          parsed.plantName          || 'Unknown Plant',
    scientificName:     parsed.scientificName      || 'Unknown',
    diseaseName:        parsed.diseaseName         || 'Analysis incomplete',
    diseaseType:        parsed.diseaseType         || 'Unknown',
    confidence:         num(parsed.confidence, 70),
    vitality:           num(parsed.vitality,   50),
    severity:           parsed.severity            || 'Mild',
    symptoms:           arr(parsed.symptoms),
    causes:             arr(parsed.causes),
    organicTreatments:  arr(parsed.organicTreatments),
    chemicalTreatments: arr(parsed.chemicalTreatments),
    preventionTips:     arr(parsed.preventionTips),
    affectedArea:       parsed.affectedArea        || 'Unknown',
    spreadRisk:         parsed.spreadRisk          || 'Unknown',
    harvestImpact:      parsed.harvestImpact       || 'Unknown',
    regionalContext:    parsed.regionalContext      || '',
    urgencyLevel:       parsed.urgencyLevel        || 'Monitor',
    weatherAdvisory:    parsed.weatherAdvisory      || '',
  };
};

// ─── Language support ─────────────────────────────────────────────────────────
export type Language = 'en' | 'sw' | 'sheng';

export const LANGUAGES: Record<Language, { label: string; flag: string; systemNote: string }> = {
  en: {
    label: 'English',
    flag: '🇬🇧',
    systemNote: 'Respond in clear, simple English. Avoid jargon.',
  },
  sw: {
    label: 'Kiswahili',
    flag: '🇰🇪',
    systemNote: 'Jibu kwa Kiswahili sanifu na rahisi kuelewa. Tumia lugha ambayo mkulima wa kawaida anaweza kuelewa.',
  },
  sheng: {
    label: 'Sheng',
    flag: '🌟',
    systemNote: 'Respond in Kenyan Sheng (a natural mix of Swahili, English and local slang). Keep it real, helpful, and relatable for young Kenyan farmers.',
  },
};

// ─── Chat Response ────────────────────────────────────────────────────────────
export const generateChatResponse = async (
  userMessage: string,
  diagnosisContext: string,
  language: Language = 'en',
): Promise<string> => {
  const puter = await waitForPuter();
  const lang  = LANGUAGES[language];

  const systemPrompt = `You are LeafWise AI — a friendly, expert agricultural advisor for Kenyan farmers.
${lang.systemNote}

DIAGNOSIS CONTEXT:
${diagnosisContext}

GUIDELINES:
- Be warm, practical, and concise (3–5 sentences max unless detail is needed).
- Mention real Kenyan resources: agrovets, KEPHIS, county extension officers, M-Farm, DigiFarm, Kilimo Salama.
- Reference regions when relevant: Rift Valley, Central, Nyanza, Western, Coast, Mt. Kenya, Meru, Kisii.
- Give realistic Kenya Shilling cost estimates when asked about prices.
- For serious diseases, encourage visiting a local agricultural extension officer.
- Never mention OpenAI, Google, Meta, or any AI provider names.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user',   content: userMessage  },
  ];

  // Primary attempt
  try {
    const result = await puter.ai.chat(messages, { model: MODEL_CHAT });
    const text   = extractText(result);
    if (text) return text;
    throw new Error('Empty response');
  } catch (e1) {
    console.warn('[LeafWise] Chat primary failed:', e1);
  }

  // Fallback: simpler prompt format
  try {
    const result = await puter.ai.chat(
      `${systemPrompt}\n\nFarmer asks: ${userMessage}`,
      { model: MODEL_CHAT }
    );
    const text = extractText(result);
    if (text) return text;
    throw new Error('Empty response');
  } catch (e2) {
    console.warn('[LeafWise] Chat fallback failed:', e2);
  }

  // Last resort: different model
  try {
    const result = await puter.ai.chat(messages, { model: MODEL_VISION_C });
    const text   = extractText(result);
    if (text) return text;
  } catch (e3) {
    console.warn('[LeafWise] Chat last resort failed:', e3);
  }

  throw new Error('Could not get a response. Please check your internet and try again.');
};

// ─── Backwards-compat stubs ───────────────────────────────────────────────────
export const hasApiKey = () => true;
export const setApiKey = (_k: string) => {};
