'use server';
/**
 * @fileOverview An AI agent that generates aesthetic descriptions and mood board suggestions for products.
 *
 * - generateAestheticDescription - A function that handles the generation process.
 * - GenerateAestheticDescriptionInput - The input type for the generateAestheticDescription function.
 * - GenerateAestheticDescriptionOutput - The return type for the generateAestheticDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAestheticDescriptionInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  productDescription: z
    .string()
    .describe('A detailed description of the product.'),
});
export type GenerateAestheticDescriptionInput = z.infer<
  typeof GenerateAestheticDescriptionInputSchema
>;

const GenerateAestheticDescriptionOutputSchema = z.object({
  aestheticDescription: z
    .string()
    .describe(
      'A short, evocative aesthetic description for the product, capturing its style and feel.'
    ),
  moodBoardSuggestions: z
    .array(z.string())
    .describe(
      'A list of 3-5 mood board suggestions (e.g., "Nordic Hygge", "Bohemian Chic") that complement the product\'s aesthetic.'
    ),
});
export type GenerateAestheticDescriptionOutput = z.infer<
  typeof GenerateAestheticDescriptionOutputSchema
>;

export async function generateAestheticDescription(
  input: GenerateAestheticDescriptionInput
): Promise<GenerateAestheticDescriptionOutput> {
  return generateAestheticDescriptionFlow(input);
}

const generateAestheticDescriptionPrompt = ai.definePrompt({
  name: 'generateAestheticDescriptionPrompt',
  input: {schema: GenerateAestheticDescriptionInputSchema},
  output: {schema: GenerateAestheticDescriptionOutputSchema},
  prompt: `You are an expert aesthetician and interior designer.
Given the following product details, generate:
1. A short, evocative aesthetic description for the product, capturing its style and feel.
2. A list of 3-5 mood board suggestions that complement the product's aesthetic. Each suggestion should be a short phrase (e.g., "Nordic Hygge", "Urban Jungle", "Bohemian Chic").

Product Name: {{{productName}}}
Product Description: {{{productDescription}}}`,
});

const generateAestheticDescriptionFlow = ai.defineFlow(
  {
    name: 'generateAestheticDescriptionFlow',
    inputSchema: GenerateAestheticDescriptionInputSchema,
    outputSchema: GenerateAestheticDescriptionOutputSchema,
  },
  async input => {
    const {output} = await generateAestheticDescriptionPrompt(input);
    return output!;
  }
);
