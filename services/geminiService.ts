import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  // In a real production app, this should be handled via a proxy or strict env checks
  // Per instructions, we use process.env.API_KEY
  if (!process.env.API_KEY) {
    console.warn("API Key is missing for Gemini");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const getHealthAdvice = async (
  ageInDays: number,
  gender: string,
  symptoms: string[],
  temperature: number | undefined,
  notes: string
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "APIキーが設定されていないため、AIアドバイスを利用できません。";

  const prompt = `
    あなたは熟練の和牛繁殖農家の獣医師アドバイザーです。
    以下の症状を示す子牛について、緊急度と推奨される対処法を簡潔に（200文字以内）アドバイスしてください。

    【個体情報】
    日齢: ${ageInDays}日
    性別: ${gender}
    
    【症状・状態】
    症状: ${symptoms.join(', ') || '特になし'}
    体温: ${temperature ? `${temperature}度` : '未計測'}
    特記事項: ${notes || 'なし'}

    アドバイス:
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "アドバイスを生成できませんでした。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "通信エラーが発生しました。もう一度お試しください。";
  }
};