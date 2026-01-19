
import { SlideContent } from "../types";

/**
 * 處理投影片圖片以移除原始文字痕跡。
 * 此函式會將原始圖片繪製到 canvas 上，然後使用偵測到的背景顏色覆蓋文字區域。
 */
export const cleanSlideImage = (slide: SlideContent): Promise<string> => {
  return new Promise((resolve) => {
    if (!slide.originalImage) {
      resolve("");
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous"; 
    
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        console.warn("無法取得 canvas context");
        resolve(slide.originalImage);
        return;
      }

      // 1. 繪製原始投影片圖片
      ctx.drawImage(img, 0, 0);

      // 2. 透過填充背景色來擦除文字區塊
      slide.elements.forEach((el) => {
        const [ymin, xmin, ymax, xmax] = el.box_2d;

        // 計算座標
        const padY = 0.15; 
        const padX = 0.1;

        const y = Math.max(0, (ymin - padY) / 100 * canvas.height);
        const x = Math.max(0, (xmin - padX) / 100 * canvas.width);
        
        let h = ((ymax - ymin + (padY * 2)) / 100 * canvas.height);
        let w = ((xmax - xmin + (padX * 2)) / 100 * canvas.width);
        
        const safeH = Math.min(h, canvas.height - y);
        const safeW = Math.min(w, canvas.width - x);

        // --- 智慧顏色選擇邏輯 ---
        let finalFillColor = el.style.backgroundColor;

        // 驗證 AI 提供的顏色是否為有效 HEX
        const isValidHex = finalFillColor && /^#([0-9A-F]{3}){1,2}$/i.test(finalFillColor);

        if (!isValidHex) {
            // 如果 AI 沒給顏色或格式錯誤，我們從區塊左上角 (x, y) 取樣一個像素
            // 注意：我們在填色前取樣，所以此時 ctx 上還是原始圖片
            try {
                const pixelData = ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
                finalFillColor = `rgb(${pixelData[0]}, ${pixelData[1]}, ${pixelData[2]})`;
            } catch (e) {
                // 極端情況下的最後手段
                finalFillColor = "transparent"; 
            }
        }

        ctx.fillStyle = finalFillColor;
        
        // 執行填色（擦除）
        if (finalFillColor !== "transparent") {
            ctx.fillRect(x, y, safeW, safeH);
        }
      });

      // 回傳清理後的圖片
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };

    img.onerror = (err) => {
      console.error("載入圖片進行處理時發生錯誤", err);
      resolve(slide.originalImage);
    };

    img.src = slide.originalImage;
  });
};
