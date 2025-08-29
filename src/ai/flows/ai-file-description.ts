'use server';

/**
 * @fileOverview AI-powered file description generator.
 *
 * - generateAiFileDescription - A function that generates a descriptive name for a file using AI.
 * - AiFileDescriptionInput - The input type for the generateAiFileDescription function.
 * - AiFileDescriptionOutput - The return type for the generateAiFileDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiFileDescriptionInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      'The file data as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
  originalFileName: z.string().describe('The original name of the file.'),
});
export type AiFileDescriptionInput = z.infer<typeof AiFileDescriptionInputSchema>;

const AiFileDescriptionOutputSchema = z.object({
  suggestedFileName: z
    .string()
    .describe(
      'The AI-suggested descriptive file name. If AI fails, use the original file name.'
    ),
});
export type AiFileDescriptionOutput = z.infer<typeof AiFileDescriptionOutputSchema>;

export async function generateAiFileDescription(
  input: AiFileDescriptionInput
): Promise<AiFileDescriptionOutput> {
  return aiFileDescriptionFlow(input);
}

const aiFileDescriptionPrompt = ai.definePrompt({
  name: 'aiFileDescriptionPrompt',
  input: {schema: AiFileDescriptionInputSchema},
  output: {schema: AiFileDescriptionOutputSchema},
  prompt: `You are an AI assistant that suggests descriptive file names based on the file content.

  Analyze the content of the file provided in the data URI and suggest a concise and descriptive file name that reflects its content.
  If you cannot determine the content or the file is not readable, return the original file name.

  Original File Name: {{{originalFileName}}}
  File Data: {{media url=fileDataUri}}

  Ensure that the suggested file name includes the file extension from the original file name.
  Return ONLY the suggested file name. Do not include any surrounding text or explanation.
  `,
});

const aiFileDescriptionFlow = ai.defineFlow(
  {
    name: 'aiFileDescriptionFlow',
    inputSchema: AiFileDescriptionInputSchema,
    outputSchema: AiFileDescriptionOutputSchema,
  },
  async input => {
    try {
      const {output} = await aiFileDescriptionPrompt(input);
      // If the AI fails to provide a descriptive name, fall back to the original file name.
      if (!output?.suggestedFileName || output.suggestedFileName.trim() === '') {
        return {suggestedFileName: input.originalFileName};
      }
      return output;
    } catch (error) {
      console.error('Error generating AI file description:', error);
      // If there's an error during AI processing, fall back to the original file name.
      return {suggestedFileName: input.originalFileName};
    }
  }
);
