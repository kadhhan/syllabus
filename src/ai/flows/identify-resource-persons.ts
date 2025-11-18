'use server';

/**
 * @fileOverview This file defines a Genkit flow for identifying potential resource persons (instructors/speakers) for a given workshop syllabus by searching the web and LinkedIn.
 *
 * - `identifyResourcePersons` -  A function that takes a syllabus topic and generates potential resource persons.
 * - `IdentifyResourcePersonsInput` - The input type for the `identifyResourcePersons` function.
 * - `IdentifyResourcePersonsOutput` - The output type for the `identifyResourcePersons` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyResourcePersonsInputSchema = z.object({
  syllabusTopic: z.string().describe('The topic of the workshop syllabus.'),
  country: z.string().optional().describe('The country to search for resource persons in.'),
  location: z
    .string()
    .optional()
    .describe('The specific location (e.g., city, university) to search for resource persons near.'),
});
export type IdentifyResourcePersonsInput = z.infer<typeof IdentifyResourcePersonsInputSchema>;

const ResourcePersonSchema = z.object({
  name: z.string().describe('Full name of the resource person.'),
  title: z
    .string()
    .describe('Job title, affiliation, or a brief description of their expertise (e.g., "Professor of AI at XYZ University", "Lead Data Scientist at ABC Corp").'),
  confidence: z.enum(['High', 'Medium', 'Low']).describe('The confidence level that this person is a relevant and real expert.'),
  profilePictureUrl: z
    .string()
    .optional()
    .describe('A URL to a public, professional-looking profile picture of the person.'),
});

const IdentifyResourcePersonsOutputSchema = z.object({
  resourcePersons: z
    .array(ResourcePersonSchema)
    .describe('A list of potential resource persons (instructors/speakers) for the workshop.'),
});
export type IdentifyResourcePersonsOutput = z.infer<typeof IdentifyResourcePersonsOutputSchema>;

export async function identifyResourcePersons(
  input: IdentifyResourcePersonsInput
): Promise<IdentifyResourcePersonsOutput> {
  return identifyResourcePersonsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyResourcePersonsPrompt',
  input: {schema: IdentifyResourcePersonsInputSchema},
  output: {schema: IdentifyResourcePersonsOutputSchema},
  prompt: `You are an AI expert in finding verifiably real and qualified instructors and speakers for workshops.

  Based on the topic of the syllabus, search the web and LinkedIn to identify potential resource persons who are genuine experts in that domain.

  **Crucial Instructions:**
  1.  **Verification:** You MUST ensure the suggested individuals are real people. Prioritize those with a verifiable online presence such as a LinkedIn profile, a university faculty page, a personal portfolio, or publications.
  2.  **Relevance:** Each person must have demonstrated expertise directly related to the syllabus topic.
  3.  **Profile Picture:** Find a publicly accessible, professional-looking profile picture for each person. This is often found on their LinkedIn, university, or personal website. Provide the direct image URL.
  4.  **Output Structure:** For each person, you must provide their full name, a title (like their job title or a short summary of their expertise), a confidence score (High, Medium, or Low), and the profile picture URL.

  **You MUST return EXACTLY 10 resource persons — no fewer.**

  Topic: {{{syllabusTopic}}}

  {{#if country}}
  Limit your search to the following country: {{{country}}}.
  {{/if}}

  {{#if location}}
  Also, prioritize people near this specific location: {{{location}}}.
  {{/if}}
  `,
});

const identifyResourcePersonsFlow = ai.defineFlow(
  {
    name: 'identifyResourcePersonsFlow',
    inputSchema: IdentifyResourcePersonsInputSchema,
    outputSchema: IdentifyResourcePersonsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
