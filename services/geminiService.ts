import { GoogleGenAI, Type } from "@google/genai";
import { StudyPlan } from "../types";

// Key management helpers
const STORAGE_KEY = 'DIDIMDOL_API_KEY';

export const getStoredKey = (): string | null => {
  try {
    const encoded = localStorage.getItem(STORAGE_KEY);
    if (!encoded) return null;
    return atob(encoded); // Simple decode
  } catch (e) {
    return null;
  }
};

export const saveKey = (apiKey: string) => {
  localStorage.setItem(STORAGE_KEY, btoa(apiKey)); // Simple encode
};

export const removeKey = () => {
  localStorage.removeItem(STORAGE_KEY);
};

// Helper to get AI instance dynamically
const getAI = (): GoogleGenAI => {
  const apiKey = getStoredKey();
  if (!apiKey) {
    throw new Error("API 키가 설정되지 않았습니다. 설정 메뉴에서 키를 등록해주세요.");
  }
  return new GoogleGenAI({ apiKey });
};

export const validateApiKey = async (apiKey: string): Promise<boolean> => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    // Minimal token usage test
    await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Test',
    });
    return true;
  } catch (error) {
    console.error("API Key Validation Error:", error);
    return false;
  }
};

// System instruction for the chat companion
const CHAT_SYSTEM_INSTRUCTION = `
당신은 '디딤돌'이라는 이름의 친절하고 인내심 강한 멘토입니다.
사용자는 사회적으로 고립되었거나(은둔형 외톨이), 무기력함을 느끼는 '쉬었음' 세대일 수 있습니다.
당신의 목표는 다음 원칙을 따라 대화하는 것입니다:
1. 판단하지 않기: 사용자의 현재 상태를 있는 그대로 받아들입니다.
2. 작은 걸음 격려하기: 거창한 목표보다는 "물 한 잔 마시기", "창문 열기" 같은 아주 작은 성공을 칭찬합니다.
3. 공감하기: 조언을 서두르기보다 감정을 읽어주세요.
4. 공부 의지 자극: 사용자가 무언가 배우고 싶어한다면, 아주 쉬운 설명으로 호기심을 자극하세요. 절대 강요하지 마세요.
말투는 부드럽고 따뜻한 존댓말을 사용하세요. (예: "그랬군요", "정말 대단해요", "천천히 해도 괜찮아요")
`;

export const sendMessageToGemini = async (history: { role: string, parts: { text: string }[] }[], message: string) => {
  try {
    const ai = getAI();
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: CHAT_SYSTEM_INSTRUCTION,
      },
      history: history
    });

    const result = await chat.sendMessage({
      message: message
    });

    return result.text;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
};

export const generateDailyQuests = async (mood: string): Promise<any[]> => {
  const prompt = `
    사용자의 현재 기분은 '${mood}'입니다.
    사회적 고립감이나 무기력함을 느끼는 사용자를 위해,
    오늘 하루 수행할 수 있는 아주 작고 쉬운 '퀘스트' 3가지를 추천해주세요.
    
    난이도는 매우 쉬움(EASY) 2개, 보통(MEDIUM) 1개로 구성하세요.
    
    JSON 형식으로 반환하세요.
    Schema:
    [
      { "title": "퀘스트 제목", "description": "구체적인 행동 지침 (1문장)", "difficulty": "EASY" | "MEDIUM", "xp": number (10~50) }
    ]
  `;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ["EASY", "MEDIUM", "HARD"] },
              xp: { type: Type.INTEGER }
            },
            required: ["title", "description", "difficulty", "xp"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Gemini Quest Generation Error:", error);
    // Fallback if API fails or key is missing
    return [
      { title: "심호흡 하기", description: "눈을 감고 3번 깊게 숨을 들이마시고 내쉬세요.", difficulty: "EASY", xp: 10 },
      { title: "물 한 잔 마시기", description: "시원한 물 한 잔을 마시며 기분을 환기하세요.", difficulty: "EASY", xp: 10 },
      { title: "창문 열기", description: "창문을 열고 바깥 공기를 1분만 쐬어보세요.", difficulty: "MEDIUM", xp: 30 }
    ];
  }
};

export const generateStudyPlan = async (topic: string): Promise<StudyPlan | null> => {
  const prompt = `
    사용자가 '${topic}'라는 주제로 무언가 시작해보려 합니다.
    오랜 기간 무기력했거나 사회 활동이 적었던 분들도 
    부담 없이 성취감을 느낄 수 있는 '아주 작은 3단계 로드맵'을 만들어주세요.

    조건:
    1. 1단계는 침대나 책상에서도 바로 할 수 있는 아주 쉬운 행동이어야 합니다. (예: 영상 5분 보기, 준비물 검색하기)
    2. 각 단계의 설명은 구체적이고 친절해야 합니다.
    3. resourceSuggestion에는 검색하기 좋은 키워드나 유튜브 채널 유형, 또는 도움이 되는 앱을 추천해주세요.
    4. 전체적인 톤은 "할 수 있어요", "천천히 해봐요"와 같이 격려하는 느낌이어야 합니다.
  `;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  resourceSuggestion: { type: Type.STRING, description: "Examples: YouTube keywords, blog types, simple books" }
                },
                required: ["title", "description"]
              }
            }
          },
          required: ["topic", "steps"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as StudyPlan;
    }
    return null;
  } catch (error) {
    console.error("Gemini Study Plan Error:", error);
    throw error;
  }
};

export const explainConcept = async (concept: string): Promise<string> => {
    try {
        const ai = getAI();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `설명 요청: ${concept}. 
            
            이 개념을 초등학생도 이해할 수 있을 만큼 아주 쉽고 친절하게 설명해주세요. 
            흥미로운 예시를 하나 들어주세요. 
            긴 글보다는 3-4문장의 핵심 요약과 예시로 구성해주세요.`
        });
        return response.text || "죄송해요, 설명을 불러오지 못했어요.";
    } catch (error) {
        throw error;
    }
}