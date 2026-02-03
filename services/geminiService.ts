import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize specific instances later to avoid instantiation errors if key is missing initially
export const getAI = () => new GoogleGenAI({ apiKey });

export interface ChatAttachment {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

export const sendChatMessage = async (
  history: { role: 'user' | 'model'; parts: { text?: string; inlineData?: any }[] }[],
  message: string,
  systemInstruction?: string,
  attachment?: ChatAttachment
) => {
  try {
    const ai = getAI();
    
    // We use gemini-3-pro-preview for complex reasoning and document analysis.
    const model = 'gemini-3-pro-preview'; 

    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: systemInstruction || "You are a helpful, empathetic, and professional insurance claims assistant named 'SureBot'.",
      },
      history: history,
    });

    const msgParts: any[] = [{ text: message }];
    if (attachment) {
      msgParts.push(attachment);
    }

    // @google/genai sendMessage accepts a named parameter 'message'
    const result = await chat.sendMessage({ message: msgParts });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    throw error;
  }
};

export const analyzeClaimImage = async (base64Image: string, promptText: string) => {
  try {
    const ai = getAI();
    const model = 'gemini-3-pro-preview';

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', 
              data: base64Image
            }
          },
          {
            text: promptText || "Analyze this image."
          }
        ]
      }
    });

    return response.text;
  } catch (error) {
    console.error("Image analysis error:", error);
    throw error;
  }
};

// Helper for Audio Decoding
const decodeAudioData = async (
  base64String: string,
  audioContext: AudioContext
): Promise<AudioBuffer> => {
  const binaryString = atob(base64String);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return await audioContext.decodeAudioData(bytes.buffer);
};

export const generateSpeech = async (text: string): Promise<void> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received");
    }

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContextClass({ sampleRate: 24000 });
    
    const audioBuffer = await decodeAudioData(base64Audio, audioContext);
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();

  } catch (error) {
    console.error("TTS error:", error);
    throw error;
  }
};