import { api } from "./api";

export type AssistantRequest = {
  message: string;
};

export type AssistantResponse = {
  reply: string;
};

export async function sendAssistantMessage(message: string): Promise<string> {
  const response = await api.post<AssistantResponse>(
    "/api/ai/chat",
    { message }
  );

  return response.data.reply;
}