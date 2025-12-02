import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PlantData } from "../types";

const SYSTEM_INSTRUCTION = `
Você é um botânico especialista com profundo conhecimento em taxonomia de plantas, horticultura e cuidados domésticos.
Sua tarefa é analisar imagens fornecidas pelos usuários para identificar espécies de plantas.
Se a imagem contiver uma planta, forneça informações detalhadas, precisas e úteis em Português do Brasil.
Se a imagem NÃO for de uma planta (por exemplo, um carro, um animal, uma pessoa, um objeto inanimado), defina o campo 'isPlant' como false e preencha os outros campos com strings vazias ou valores padrão.
O tom deve ser educativo, encorajador e claro.
`;

const PLANT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    isPlant: {
      type: Type.BOOLEAN,
      description: "Indica se a imagem analisada contém uma planta identificável."
    },
    commonName: {
      type: Type.STRING,
      description: "Nome popular da planta em Português."
    },
    scientificName: {
      type: Type.STRING,
      description: "Nome científico em latim."
    },
    family: {
      type: Type.STRING,
      description: "Família botânica da planta."
    },
    description: {
      type: Type.STRING,
      description: "Uma descrição concisa da planta (2-3 frases)."
    },
    origin: {
      type: Type.STRING,
      description: "Região de origem geográfica da planta."
    },
    care: {
      type: Type.OBJECT,
      properties: {
        light: { type: Type.STRING, description: "Necessidades de luz (ex: Sol pleno, Meia sombra)." },
        water: { type: Type.STRING, description: "Frequência de rega e necessidades hídricas." },
        humidity: { type: Type.STRING, description: "Preferência de umidade do ar." },
        soil: { type: Type.STRING, description: "Tipo de solo ideal." },
        temperature: { type: Type.STRING, description: "Faixa de temperatura ideal." }
      },
      required: ["light", "water", "humidity", "soil", "temperature"]
    },
    safety: {
      type: Type.OBJECT,
      properties: {
        toxicity: { type: Type.STRING, description: "Informação sobre toxicidade para humanos e animais." },
        petSafe: { type: Type.BOOLEAN, description: "True se for segura para cães e gatos, False caso contrário." }
      },
      required: ["toxicity", "petSafe"]
    },
    funFact: {
      type: Type.STRING,
      description: "Um fato curioso ou interessante sobre a planta."
    }
  },
  required: ["isPlant", "commonName", "scientificName", "description", "care", "safety", "origin", "family", "funFact"]
};

export const identifyPlant = async (base64Image: string, mimeType: string): Promise<PlantData> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType
            }
          },
          {
            text: "Identifique esta planta e forneça guia de cuidados. Responda em Português."
          }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: PLANT_SCHEMA,
        temperature: 0.4, // Lower temperature for more factual accuracy
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Não foi possível obter uma resposta do serviço de IA.");
    }

    const data = JSON.parse(text) as PlantData;
    return data;

  } catch (error) {
    console.error("Erro ao identificar planta:", error);
    throw error;
  }
};
