
import { GoogleGenAI, Type } from "@google/genai";
import { SlideContent } from "../types";

// 使用推薦的 Flash 模型處理多模態任務
const MODEL_NAME = "gemini-3-flash-preview"; 

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const analyzeSlides = async (
  images: string[],
  onProgress: (current: number, total: number) => void
): Promise<SlideContent[]> => {
  const slides: SlideContent[] = [];
  const total = images.length;

  for (let i = 0; i < total; i++) {
    onProgress(i + 1, total);
    const base64Data = images[i].split(',')[1];

    try {
      if (i > 0) await delay(500);

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Data,
              },
            },
            {
              text: `Analyze this presentation slide to extract text for editable reconstruction.

              STRATEGY: **Seamless Erasure**
              
              CRITICAL RULES for 'backgroundColor':
              1. This color is used to "erase" the original text from the image. It MUST be the exact SOLID hex color of the background directly underneath that text block.
              2. If the text is on a colorful or dark shape, return the HEX of that shape, NOT white.
              
              CRITICAL RULES for 'box_2d':
              1. **TIGHT BOXES**: The [ymin, xmin, ymax, xmax] MUST be extremely tight around the actual visible text. No extra padding.

              Requirements:
              1. 'box_2d': [ymin, xmin, ymax, xmax] (0-100 scale).
              2. 'style': textColor, backgroundColor (Mandatory HEX), isBold, alignment, fontSize.
              3. 'role': 'title', 'subtitle', 'body', or 'other'.
              4. Translate to Traditional Chinese (zh-Hant).`,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              elements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    role: { type: Type.STRING, enum: ['title', 'subtitle', 'body', 'other'] },
                    box_2d: { 
                      type: Type.ARRAY, 
                      items: { type: Type.NUMBER },
                      description: "[ymin, xmin, ymax, xmax] 0-100" 
                    },
                    style: {
                      type: Type.OBJECT,
                      properties: {
                        textColor: { type: Type.STRING },
                        backgroundColor: { type: Type.STRING, description: "Mandatory: Hex color of the background directly behind this text" },
                        isBold: { type: Type.BOOLEAN },
                        alignment: { type: Type.STRING, enum: ['left', 'center', 'right'] },
                        fontSize: { type: Type.INTEGER }
                      }
                    }
                  },
                  required: ["text", "role", "box_2d"]
                }
              }
            },
            required: ["elements"],
          },
        },
      });

      const text = response.text;
      if (text) {
        try {
            const data = JSON.parse(text);
            slides.push({
              elements: data.elements || [],
              originalImage: images[i]
            });
        } catch (jsonError) {
            console.error("JSON 解析錯誤:", jsonError);
            slides.push({
              elements: [],
              originalImage: images[i]
            });
        }
      } else {
        slides.push({ elements: [], originalImage: images[i] });
      }

    } catch (err) {
      console.error(`分析第 ${i + 1} 頁錯誤:`, err);
      slides.push({ elements: [], originalImage: images[i] });
    }
  }

  return slides;
};
