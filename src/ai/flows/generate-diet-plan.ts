'use server';

/**
 * @fileOverview Diet plan generation flow.
 *
 * This file defines a Genkit flow that generates a personalized diet plan based on user health profile data.
 * - generateDietPlan - The main function to trigger the diet plan generation flow.
 * - GenerateDietPlanInput - The input type for the generateDietPlan function.
 * - GenerateDietPlanOutput - The output type for the generateDietPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDietPlanInputSchema = z.object({
  bmi: z.number().describe('The Body Mass Index of the user.'),
  age: z.number().describe('The age of the user in years.'),
  medicalHistory: z
    .string()
    .describe('A comma-separated list of past medical conditions of the user.'),
  dietaryPreferences: z
    .string()
    .optional()
    .describe('Any dietary preferences or restrictions the user has.'),
});
export type GenerateDietPlanInput = z.infer<typeof GenerateDietPlanInputSchema>;

const GenerateDietPlanOutputSchema = z.object({
  dietPlan: z.string().describe('A personalized diet plan for the user.'),
});
export type GenerateDietPlanOutput = z.infer<typeof GenerateDietPlanOutputSchema>;

export async function generateDietPlan(input: GenerateDietPlanInput): Promise<GenerateDietPlanOutput> {
  return generateDietPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDietPlanPrompt',
  input: {schema: GenerateDietPlanInputSchema},
  output: {schema: GenerateDietPlanOutputSchema},
  prompt: `You are a registered dietitian creating personalized diet plans for patients.

  Based on the following information, create a diet plan tailored to the user's needs and medical history.

  BMI: {{{bmi}}}
  Age: {{{age}}}
  Medical History: {{{medicalHistory}}}
  Dietary Preferences: {{{dietaryPreferences}}}

  The diet plan should be easy to follow and include specific meal suggestions.
  Consider any medical conditions when creating the plan. Format the diet plan in markdown.
  `,
});

const generateDietPlanFlow = ai.defineFlow(
  {
    name: 'generateDietPlanFlow',
    inputSchema: GenerateDietPlanInputSchema,
    outputSchema: GenerateDietPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
