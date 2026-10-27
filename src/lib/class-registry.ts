/**
 * Educational metadata for the seven HAM10000 lesion classes the TriHybrid
 * model classifies into. This is static reference content for the site copy —
 * live analysis always uses the backend's own response, never this file.
 */

export interface LesionClassInfo {
  code: string;
  name: string;
  summary: string;
}

export const LESION_CLASSES: LesionClassInfo[] = [
  {
    code: "AKIEC",
    name: "Actinic keratosis / intraepithelial carcinoma",
    summary:
      "A rough, scaly patch linked to cumulative sun exposure. Some grades can progress over time, so dermatologists monitor them closely.",
  },
  {
    code: "BCC",
    name: "Basal cell carcinoma",
    summary:
      "The most common skin cancer. It grows slowly and rarely spreads, but early treatment keeps it small and shallow.",
  },
  {
    code: "BKL",
    name: "Benign keratosis-like lesion",
    summary:
      "A harmless, wart-like growth such as a seborrheic keratosis — often waxy, stuck-on looking, and uniformly colored.",
  },
  {
    code: "DF",
    name: "Dermatofibroma",
    summary:
      "A firm, often pigmented nodule, commonly on the legs — frequently the residue of an old insect bite or minor injury.",
  },
  {
    code: "MEL",
    name: "Melanoma",
    summary:
      "The most serious form of skin cancer. It can spread quickly, which is why early recognition of changing lesions matters.",
  },
  {
    code: "NV",
    name: "Melanocytic nevi",
    summary:
      "Common moles. Most are stable and benign; a mole that changes in size, shape, or color deserves professional review.",
  },
  {
    code: "VASC",
    name: "Vascular lesion",
    summary:
      "A lesion arising from blood vessels — from angiomas to purpuric spots — with distinctive red or purple tones.",
  },
];

const CLASS_MAP = new Map(LESION_CLASSES.map((item) => [item.code, item]));

export function classInfo(code: string): LesionClassInfo | undefined {
  return CLASS_MAP.get(code.toUpperCase());
}
