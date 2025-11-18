'use server';

import {
  generateNextLevelSyllabus,
  type GenerateNextLevelSyllabusInput,
  type GenerateNextLevelSyllabusOutput,
} from '@/ai/flows/generate-next-level-syllabus';
import {
  identifyResourcePersons,
  type IdentifyResourcePersonsInput,
  type IdentifyResourcePersonsOutput,
} from '@/ai/flows/identify-resource-persons';
import { z } from 'zod';

const GenerateSyllabusAndFindExpertsInputSchema = z.object({
  syllabus: z.string(),
  country: z.string().optional(),
  location: z.string().optional(),
});

export type GenerateSyllabusAndFindExpertsInput = z.infer<
  typeof GenerateSyllabusAndFindExpertsInputSchema
>;

export type GenerateSyllabusAndFindExpertsOutput = {
  nextLevelSyllabus?: string | null;
  resourcePersons?: IdentifyResourcePersonsOutput['resourcePersons'] | null;
  error?: string | null;
};

export async function generateSyllabusAndFindExperts(
  input: GenerateSyllabusAndFindExpertsInput
): Promise<GenerateSyllabusAndFindExpertsOutput> {
  try {
    const validatedInput = GenerateSyllabusAndFindExpertsInputSchema.parse(input);

    const [syllabusResult, personsResult] = await Promise.allSettled([
      generateNextLevelSyllabus({
        syllabus: validatedInput.syllabus,
      }),
      identifyResourcePersons({
        syllabusTopic: validatedInput.syllabus, // Use original syllabus for finding experts
        country: validatedInput.country,
        location: validatedInput.location,
      }),
    ]);

    const nextLevelSyllabus =
      syllabusResult.status === 'fulfilled' ? syllabusResult.value.nextLevelSyllabus : null;
    const resourcePersons =
      personsResult.status === 'fulfilled' ? personsResult.value.resourcePersons : null;
      
    if (syllabusResult.status === 'rejected') {
      console.error('Syllabus generation failed:', syllabusResult.reason);
    }
    if (personsResult.status === 'rejected') {
      console.error('Resource person identification failed:', personsResult.reason);
    }

    if (!nextLevelSyllabus && !resourcePersons) {
       throw new Error('Both AI tasks failed. Please try again.');
    }

    return {
      nextLevelSyllabus,
      resourcePersons,
    };
  } catch (error) {
    console.error('THE REAL ERROR IS HERE:', error);
    if (error instanceof z.ZodError) {
      return { error: 'Invalid input provided.' };
    }
    // Re-throw other errors to be caught by the client-side caller
    throw error;
  }
}
