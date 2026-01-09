
import { GoogleGenAI } from "@google/genai";
import { HealthRecord } from "../types";

// Fix: Always use process.env.API_KEY directly for initialization without fallback
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getHealthInsight(records: HealthRecord[], userName: string) {
  const userRecords = records.filter(r => r.userName === userName);
  if (userRecords.length === 0) return "데이터가 부족하여 분석을 시작할 수 없습니다.";

  const prompt = `
    다음은 사용자의 최근 건강 기록 데이터입니다:
    ${JSON.stringify(userRecords)}

    사용자 이름: ${userName}
    
    이 데이터를 바탕으로 다음 항목을 분석해 주세요:
    1. 현재 혈당 관리 상태 (정상 여부 및 추세)
    2. 운동 시간의 적절성
    3. 체중 변화 추이
    4. 개선을 위한 개인 맞춤형 조언 (3문장 이내)
    
    결과는 친근한 톤의 한국어로 작성해 주세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.95,
        // Fix: Removed maxOutputTokens to prevent response clipping unless specific thinkingBudget is needed
      }
    });

    // Fix: Access .text as a property, not a method
    return response.text || "분석 결과를 가져오지 못했습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
  }
}
