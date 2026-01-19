
import { SlideContent } from "../types";

const LOCAL_LLM_URL = "http://10.13.18.40:3036/v1/chat/completions";
const MODEL_NAME = "OpenGVLab/InternVL3_5-38B";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getOpenAiPrompt = () => `Analyze this presentation slide to extract text for editable reconstruction.

Your response MUST be a valid JSON object. 

CRITICAL: 
For each element, 'style.backgroundColor' MUST be the exact HEX color of the background area directly behind the text. This is used to hide the original text. DO NOT default to white if the background is a different color.

CRITICAL RULES:
1. 'box_2d': [ymin, xmin, ymax, xmax] 0-100. Must be tight around text.
2. 'text': Content in Traditional Chinese (zh-Hant).
3. 'style': Include 'textColor' and 'backgroundColor' (Hex).

Now, analyze the image and return the JSON.`;


export const analyzeSlidesWithLocalLlm = async (
  images: string[],
  onProgress: (current: number, total: number) => void
): Promise<SlideContent[]> => {
  const slides: SlideContent[] = [];
  const total = images.length;

  for (let i = 0; i < total; i++) {
    onProgress(i + 1, total);
    const base64Image = images[i];

    try {
      if (i > 0) await delay(500);

      const response = await fetch(LOCAL_LLM_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL_NAME,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image_url",
                  image_url: { url: base64Image }
                },
                {
                  type: "text",
                  text: getOpenAiPrompt(),
                }
              ]
            }
          ],
          max_tokens: 4096,
          response_format: { type: "json_object" } 
        }),
      });

      if (!response.ok) throw new Error(`API 請求失敗: ${response.status}`);

      const result = await response.json();
      const contentStr = result.choices?.[0]?.message?.content;
      
      if (contentStr) {
        const data = JSON.parse(contentStr);
        slides.push({
          elements: data.elements || [],
          originalImage: images[i],
        });
      }
    } catch (err) {
      console.error(`分析錯誤:`, err);
      slides.push({ elements: [], originalImage: images[i] });
    }
  }

  return slides;
};
