import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import type { GenerateImageInput } from "@/lib/validations";

const IMAGE_MODEL = "gemini-3.1-flash-image";
const TIMEOUT_MS = 90_000;

// Shared art direction, so every generated image looks like part of the same menu.
const HOUSE_STYLE = `Art direction:
- Photorealistic professional food photography with a subtle 1970s retro-futuristic, space-age mood.
- Deep espresso-brown background and surface, warm atomic-orange rim light, faint teal accent light.
- A single hero serving, centered, fully in frame with a little space around it, at a slight three-quarter angle.
- Square composition that still reads clearly as a small thumbnail.
- No text, letters, logos, watermarks, borders, people or hands.`;

export function buildImagePrompt(input: GenerateImageInput): string {
  const lines = [
    "Create a menu photo for a specialty coffee shop.",
    `Item: ${input.name}`,
  ];

  if (input.description) lines.push(`Description: ${input.description}`);
  if (input.category) lines.push(`Menu category: ${input.category}`);
  if (input.ingredients.length > 0) {
    lines.push(`Made with: ${input.ingredients.join(", ")}`);
  }

  lines.push(
    "Show the item as it would really be served: choose the vessel, temperature (steam or ice), color, layers and garnish that match the details above. Do not add ingredients that are not implied by them.",
    HOUSE_STYLE
  );

  if (input.instructions) {
    lines.push(
      `Extra direction from the shop, which takes priority over the art direction: ${input.instructions}`
    );
  }

  return lines.join("\n\n");
}

export async function generateMenuItemImage(input: GenerateImageInput) {
  const result = await generateText({
    model: google(IMAGE_MODEL),
    prompt: buildImagePrompt(input),
    providerOptions: {
      google: {
        responseModalities: ["IMAGE"],
        imageConfig: { aspectRatio: "1:1", imageSize: "1K" },
      },
    },
    maxRetries: 1,
    abortSignal: AbortSignal.timeout(TIMEOUT_MS),
  });

  // No image usually means the model declined the prompt.
  return result.files.find((file) => file.mediaType.startsWith("image/")) ?? null;
}
