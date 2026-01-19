import PptxGenJS from "pptxgenjs";
import { SlideContent } from "../types";
import { cleanSlideImage } from "./imageUtils";

export const generatePptx = async (slides: SlideContent[]): Promise<void> => {
  const pptx = new PptxGenJS();
  
  pptx.author = "SlideUnlock AI";
  pptx.title = "已轉換的簡報";
  pptx.layout = "LAYOUT_16x9"; 

  const SLIDE_WIDTH_INCH = 10;
  const SLIDE_HEIGHT_INCH = 5.625;
  
  // 調整字體縮放係數使其更保守 (約 AI 預估值的 0.7 倍)
  const FONT_SCALE_FACTOR = 0.7; 
  
  // 文字框配置的 Padding (非擦除區域的 Padding)
  // 我們保持文字框稍微緊貼視覺中心
  const BOX_PADDING_X_PERCENT = 0.5;
  const BOX_PADDING_Y_PERCENT = 0.5;

  // 預處理所有圖片以移除文字 (平行處理)
  // 這會將原始背景替換為「清理過」的版本
  const processedSlides = await Promise.all(
    slides.map(async (slide) => {
      const cleanImageBase64 = await cleanSlideImage(slide);
      return { ...slide, cleanImageBase64 };
    })
  );

  processedSlides.forEach((slideContent) => {
    const slide = pptx.addSlide();

    // 1. 將「清理過」的圖片設為背景
    // 這張圖片已經將原始文字擦除 (塗掉)
    if (slideContent.cleanImageBase64) {
      slide.background = { data: slideContent.cleanImageBase64 };
    } else if (slideContent.originalImage) {
      slide.background = { data: slideContent.originalImage };
    }

    // 2. 疊加背景透明的文字框
    slideContent.elements.forEach((el) => {
      const [rawYmin, rawXmin, rawYmax, rawXmax] = el.box_2d || [0, 0, 0, 0];
      
      const xmin = Math.max(0, rawXmin - BOX_PADDING_X_PERCENT);
      const ymin = Math.max(0, rawYmin - BOX_PADDING_Y_PERCENT);
      const xmax = Math.min(100, rawXmax + BOX_PADDING_X_PERCENT);
      const ymax = Math.min(100, rawYmax + BOX_PADDING_Y_PERCENT);

      const x = (xmin / 100) * SLIDE_WIDTH_INCH;
      const y = (ymin / 100) * SLIDE_HEIGHT_INCH;
      const w = (Math.max(xmax - xmin, 5) / 100) * SLIDE_WIDTH_INCH; 
      const h = (Math.max(ymax - ymin, 3) / 100) * SLIDE_HEIGHT_INCH;

      // 字體大小優化邏輯
      let fontSize = 11; 
      if (el.style?.fontSize) {
        fontSize = Math.round(el.style.fontSize * FONT_SCALE_FACTOR);
      } else {
        switch(el.role) {
          case 'title': fontSize = 24; break;
          case 'subtitle': fontSize = 18; break;
          case 'body': fontSize = 11; break; 
          default: fontSize = 10;
        }
      }

      // 設定嚴格的字體上限以防止溢出
      if (el.role === 'body' && fontSize > 16) fontSize = 16;
      if (el.role === 'title' && fontSize > 40) fontSize = 40;
      if (fontSize < 8) fontSize = 8;

      slide.addText(el.text, {
        x, y, w, h,
        fontSize: fontSize,
        fontFace: "Arial",
        color: el.style?.textColor?.replace('#', '') || "000000",
        // 重要: 不設定 'fill' 屬性即代表背景透明
        // 文字會浮在背景圖被「擦除」過的區塊上方
        bold: el.style?.isBold || el.role === 'title',
        align: el.style?.alignment || (el.role === 'title' ? 'center' : 'left'),
        valign: 'top', 
        wrap: true, 
        margin: 5,
        lineSpacing: fontSize * 1.2
      });
    });
  });

  await pptx.writeFile({ fileName: `解鎖簡報-${Date.now()}.pptx` });
};