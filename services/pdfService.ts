// 存取透過 index.html CDN 載入的全域 pdfjsLib 物件
declare const pdfjsLib: any;

export const convertPdfToImages = async (
  file: File,
  onProgress: (current: number, total: number) => void
): Promise<string[]> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const numPages = pdf.numPages;
    const images: string[] = [];

    for (let i = 1; i <= numPages; i++) {
      onProgress(i, numPages);
      const page = await pdf.getPage(i);
      
      // 設定縮放比例以獲得更好的文字辨識品質 (通常 2.0 效果不錯)
      const viewport = page.getViewport({ scale: 2.0 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (!context) throw new Error('無法建立 canvas context');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise;

      // 轉換為高品質 JPEG 以節省 Token 用量 (相較於 PNG)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      images.push(dataUrl);
    }

    return images;
  } catch (error) {
    console.error("PDF 轉換錯誤:", error);
    throw new Error("無法讀取 PDF 檔案，請確認檔案是否有效。");
  }
};