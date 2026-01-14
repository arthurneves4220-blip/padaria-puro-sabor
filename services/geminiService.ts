import { GoogleGenAI, Chat, FunctionDeclaration, Type, Tool } from "@google/genai";
import { BASE_SYSTEM_INSTRUCTION } from "../constants";
import { checkAvailability, createOrder, getStoredProducts } from "./db";

let chatSession: Chat | null = null;
let aiInstance: GoogleGenAI | null = null;

// Definição das Ferramentas (Tools)
const checkAvailabilityTool: FunctionDeclaration = {
  name: "checkAvailability",
  description: "Verifica se há disponibilidade na agenda para uma data e hora específicas.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      date: { type: Type.STRING, description: "Data da retirada (ex: 2023-10-25 ou 25/10)" },
      time: { type: Type.STRING, description: "Horário da retirada (ex: 14:00)" }
    },
    required: ["date", "time"]
  }
};

const createOrderTool: FunctionDeclaration = {
  name: "createOrder",
  description: "Salva o pedido finalizado no banco de dados da padaria.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      customerName: { type: Type.STRING, description: "Nome do cliente" },
      items: { type: Type.STRING, description: "Resumo dos itens pedidos" },
      date: { type: Type.STRING, description: "Data de retirada" },
      time: { type: Type.STRING, description: "Horário de retirada" }
    },
    required: ["customerName", "items", "date", "time"]
  }
};

const tools: Tool[] = [
  {
    functionDeclarations: [checkAvailabilityTool, createOrderTool]
  }
];

const getAIInstance = (): GoogleGenAI => {
  if (!aiInstance) {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable is missing.");
    }
    aiInstance = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiInstance;
};

// Gera a instrução do sistema combinando a base com o catálogo atual
const getDynamicSystemInstruction = (): string => {
  const products = getStoredProducts();
  // Filtra apenas campos essenciais para economizar tokens
  const catalogSummary = products.map(p => 
    `- ${p.name} (${p.category}): R$ ${p.price}. Status: ${p.status}. Desc: ${p.description}`
  ).join('\n');

  return `${BASE_SYSTEM_INSTRUCTION}\n\nCATÁLOGO ATUALIZADO:\n${catalogSummary}`;
};

export const initializeChat = (): void => {
  try {
    const ai = getAIInstance();
    const systemInstruction = getDynamicSystemInstruction();

    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.5,
        tools: tools
      },
    });
  } catch (error) {
    console.error("Failed to initialize chat:", error);
  }
};

export const sendMessageToGemini = async (
  message: string,
  imageBase64?: string
): Promise<string> => {
  if (!chatSession) {
    initializeChat();
  }

  if (!chatSession) {
    return "Desculpe, estou com problemas técnicos para conectar ao sistema de inteligência.";
  }

  try {
    let result;
    
    // Envio inicial da mensagem do usuário
    if (imageBase64) {
      const base64Data = imageBase64.split(',')[1] || imageBase64;
      result = await chatSession.sendMessage({
        message: {
            parts: [
                { text: message },
                { inlineData: { mimeType: 'image/jpeg', data: base64Data } }
            ]
        }
      });
    } else {
      result = await chatSession.sendMessage({ message: message });
    }

    // Loop para processar Chamadas de Função (Function Calls)
    while (result.functionCalls && result.functionCalls.length > 0) {
      const responseParts = [];

      for (const call of result.functionCalls) {
        const { name, args, id } = call;
        let functionResponse = {};

        console.log(`Executing tool: ${name}`, args);

        if (name === "checkAvailability") {
          const { date, time } = args as any;
          functionResponse = checkAvailability(date, time);
        } else if (name === "createOrder") {
          const { customerName, items, date, time } = args as any;
          functionResponse = createOrder(customerName, items, date, time);
        }

        responseParts.push({
          functionResponse: {
            name: name,
            response: functionResponse,
            id: id
          }
        });
      }

      result = await chatSession.sendMessage({
        message: {
            parts: responseParts
        }
      });
    }

    return result.text || "";

  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    return "Ops! Tive um problema ao processar seu pedido. Podemos tentar novamente?";
  }
};