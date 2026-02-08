'use server';

/**
 * @fileOverview A simple chatbot flow.
 *
 * - chat - A function that handles the chatbot conversation.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatInputSchema = z.object({
  history: z.array(z.any()).describe('The chat history.'),
  message: z.string().describe("The user's current message."),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

export type ChatOutput = string;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: z.string(),
  },
  async ({history, message}) => {
    const systemPrompt = `You are an expert AI assistant for a website called KU NOTES. KU NOTES provides study materials, video lectures, and quizzes for students of Kurukshetra University. Your role is to be helpful and answer student's questions about the university, their courses, or the content on the website. Be friendly and concise.`;

    const {output} = await ai.generate({
      system: systemPrompt,
      prompt: message,
      history,
    });
    return output || 'Sorry, I could not process your request.';
  }
);
