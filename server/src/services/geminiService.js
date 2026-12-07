import { GoogleGenAI, Type } from '@google/genai';

function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

const DEFAULT_MODEL = () => process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const PRODUCT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    visionDetails: {
      type: Type.STRING,
      description:
        'Visual details observed from the product image (color, material, shape, packaging, style). Empty string if no image was provided.',
    },
    seoTitle: {
      type: Type.STRING,
      description: 'SEO page title strictly under 60 characters.',
    },
    metaDescription: {
      type: Type.STRING,
      description: 'SEO meta description strictly under 155 characters with a clear call to action.',
    },
    shortDescription: {
      type: Type.STRING,
      description: 'Concise 2-3 sentence product summary for above-the-fold store display.',
    },
    longDescription: {
      type: Type.STRING,
      description: 'Detailed, persuasive e-commerce product description (2-3 paragraphs).',
    },
    bulletPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exactly 5 benefit-driven bullet points.',
    },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '6 to 10 relevant SEO and Shopify product tags.',
    },
    imageAltText: {
      type: Type.STRING,
      description: 'Accessible, descriptive image alt text under 125 characters.',
    },
  },
  required: [
    'visionDetails',
    'seoTitle',
    'metaDescription',
    'shortDescription',
    'longDescription',
    'bulletPoints',
    'tags',
    'imageAltText',
  ],
};

function buildPrompt(input, hasImage) {
  const featuresList = Array.isArray(input.keyFeatures)
    ? input.keyFeatures.filter(Boolean).map((f) => `- ${f}`).join('\n')
    : String(input.keyFeatures || '');

  return `You are an expert e-commerce SEO copywriter for online stores (Shopify, WooCommerce, Amazon).
Generate high-converting, search-optimized product copy based on the details below.

Product Name: ${input.productName}
Category: ${input.category || 'General'}
Target Customer: ${input.targetCustomer || 'Online shoppers'}
Tone of Voice: ${input.tone || 'friendly'}
Output Language: ${input.language || 'English'}
Key Features:
${featuresList || '- High quality product'}

${
  hasImage
    ? `IMPORTANT: A product image is attached. First inspect the image carefully using your vision capability to identify visual attributes (colors, materials, textures, design details, finishes, or visible features) and weave those authentic visual details into the descriptions, bullet points, and imageAltText. Summarize what you saw in "visionDetails".`
    : `No product image was provided. Set "visionDetails" to an empty string "".`
}

Strict Constraints:
1. Write ALL output fields in ${input.language || 'English'}${
    input.language === 'Urdu'
      ? ' (use natural, fluent Urdu script suitable for e-commerce shoppers; keep brand/model names readable)'
      : ''
  }.
2. "seoTitle" MUST be strictly under 60 characters (aim for 45-58 chars).
3. "metaDescription" MUST be strictly under 155 characters (aim for 130-152 chars).
4. "bulletPoints" MUST contain exactly 5 compelling, benefit-focused bullet points.
5. "tags" MUST contain 6-10 concise, searchable keywords/tags.
6. "imageAltText" MUST be descriptive, accessible, and concise (under 125 chars).
7. Match the "${input.tone || 'friendly'}" tone consistently across all fields.`;
}

function normalizeOutput(parsed) {
  const seoTitle = String(parsed.seoTitle || '').trim();
  const metaDescription = String(parsed.metaDescription || '').trim();
  const bulletPoints = Array.isArray(parsed.bulletPoints)
    ? parsed.bulletPoints.map((b) => String(b).trim()).filter(Boolean).slice(0, 5)
    : [];
  const tags = Array.isArray(parsed.tags)
    ? parsed.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 12)
    : [];

  return {
    visionDetails: String(parsed.visionDetails || '').trim(),
    seoTitle: seoTitle.length > 60 ? seoTitle.slice(0, 57).trimEnd() + '...' : seoTitle,
    metaDescription:
      metaDescription.length > 155
        ? metaDescription.slice(0, 152).trimEnd() + '...'
        : metaDescription,
    shortDescription: String(parsed.shortDescription || '').trim(),
    longDescription: String(parsed.longDescription || '').trim(),
    bulletPoints,
    tags,
    imageAltText: String(parsed.imageAltText || '').trim(),
  };
}

export async function generateProductCopy(input, imageFile = null) {
  const ai = getAIClient();
  const hasImage = Boolean(imageFile && imageFile.buffer);
  const prompt = buildPrompt(input, hasImage);

  const contents = hasImage
    ? [
        {
          inlineData: {
            data: imageFile.buffer.toString('base64'),
            mimeType: imageFile.mimetype || 'image/jpeg',
          },
        },
        prompt,
      ]
    : prompt;

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL(),
    contents,
    config: {
      responseMimeType: 'application/json',
      responseSchema: PRODUCT_SCHEMA,
      temperature: 0.7,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Empty response received from Gemini API.');
  }

  const parsed = JSON.parse(text);
  return normalizeOutput(parsed);
}

const VALID_FIELDS = [
  'seoTitle',
  'metaDescription',
  'shortDescription',
  'longDescription',
  'bulletPoints',
  'tags',
  'imageAltText',
];

export async function regenerateSingleField({ input, currentOutput, field }) {
  if (!VALID_FIELDS.includes(field)) {
    const err = new Error(`Invalid field "${field}" for regeneration.`);
    err.statusCode = 400;
    throw err;
  }

  const ai = getAIClient();
  const isArrayField = field === 'bulletPoints' || field === 'tags';

  const fieldRules = {
    seoTitle: 'Return a fresh SEO title strictly under 60 characters.',
    metaDescription: 'Return a fresh meta description strictly under 155 characters.',
    shortDescription: 'Return a fresh 2-3 sentence short product description.',
    longDescription: 'Return a fresh, rich 2-3 paragraph long product description.',
    bulletPoints: 'Return exactly 5 fresh benefit-driven bullet points as a JSON array of strings.',
    tags: 'Return 6-10 fresh SEO/Shopify tags as a JSON array of strings.',
    imageAltText: 'Return a fresh, accessible image alt text under 125 characters.',
  };

  const prompt = `You are an expert e-commerce SEO copywriter.
Regenerate ONLY the "${field}" field for this product so it feels fresh and distinct from the previous version.

Product Name: ${input.productName}
Category: ${input.category || 'General'}
Target Customer: ${input.targetCustomer || 'Online shoppers'}
Tone: ${input.tone || 'friendly'}
Language: ${input.language || 'English'}
Key Features: ${(input.keyFeatures || []).join(', ')}
${input.visionDetails ? `Visual Details from Image: ${input.visionDetails}` : ''}

Previous value of "${field}":
${JSON.stringify(currentOutput?.[field] ?? '')}

Instruction: ${fieldRules[field]}
Write in ${input.language || 'English'}.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      value: isArrayField
        ? { type: Type.ARRAY, items: { type: Type.STRING } }
        : { type: Type.STRING },
    },
    required: ['value'],
  };

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL(),
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema,
      temperature: 0.9,
    },
  });

  const parsed = JSON.parse(response.text);
  let value = parsed.value;

  if (field === 'seoTitle') {
    value = String(value || '').trim();
    if (value.length > 60) value = value.slice(0, 57).trimEnd() + '...';
  } else if (field === 'metaDescription') {
    value = String(value || '').trim();
    if (value.length > 155) value = value.slice(0, 152).trimEnd() + '...';
  } else if (field === 'bulletPoints') {
    value = Array.isArray(value)
      ? value.map((v) => String(v).trim()).filter(Boolean).slice(0, 5)
      : [];
  } else if (field === 'tags') {
    value = Array.isArray(value)
      ? value.map((v) => String(v).trim()).filter(Boolean).slice(0, 12)
      : [];
  } else {
    value = String(value || '').trim();
  }

  return value;
}
