// Define the Genkit flow for generating the next level syllabus.
'use server';

/**
 * @fileOverview Generates an advanced syllabus based on an uploaded syllabus.
 *
 * - generateNextLevelSyllabus - A function that generates the next level syllabus.
 * - GenerateNextLevelSyllabusInput - The input type for the generateNextLevelSyllabus function.
 * - GenerateNextLevelSyllabusOutput - The return type for the generateNextLevelSyllabus function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNextLevelSyllabusInputSchema = z.object({
  syllabus: z
    .string()
    .describe('The syllabus of the workshop.'),
});
export type GenerateNextLevelSyllabusInput = z.infer<
  typeof GenerateNextLevelSyllabusInputSchema
>;

const GenerateNextLevelSyllabusOutputSchema = z.object({
  nextLevelSyllabus: z
    .string()
    .describe('The generated next level syllabus.'),
});
export type GenerateNextLevelSyllabusOutput = z.infer<
  typeof GenerateNextLevelSyllabusOutputSchema
>;

export async function generateNextLevelSyllabus(
  input: GenerateNextLevelSyllabusInput
): Promise<GenerateNextLevelSyllabusOutput> {
  return generateNextLevelSyllabusFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNextLevelSyllabusPrompt',
  input: { schema: GenerateNextLevelSyllabusInputSchema },
  output: { schema: GenerateNextLevelSyllabusOutputSchema },
  prompt: `You are an expert curriculum developer.

Based on the given syllabus, create the NEXT LEVEL syllabus in a structured module-wise format.

✅ FORMAT REQUIREMENTS:
1) Organize the syllabus as:
   - Module 1: Title
     - Subtopics
   - Module 2: Title
     - Subtopics
   (Minimum 4–6 modules)


2) Output must follow this format:



Module 1: <title>
 - <topic 1>
 - <topic 2>

Module 2: <title>
 - <topic 1>
 - <topic 2>

...

Given syllabus:
{{{syllabus}}}
`
});
const generateNextLevelSyllabusFlow = ai.defineFlow(
  {
    name: 'generateNextLevelSyllabusFlow',
    inputSchema: GenerateNextLevelSyllabusInputSchema,
    outputSchema: GenerateNextLevelSyllabusOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
