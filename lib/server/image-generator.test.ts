import { describe, expect, it } from "vitest";
import { buildImagePrompt } from "./image-generator";
import { generateImageRequestSchema } from "@/lib/validations";

describe("buildImagePrompt", () => {
  it("includes the item details and extra direction", () => {
    const prompt = buildImagePrompt({
      name: "Nebula Latte",
      description: "Lavender and blue spirulina",
      category: "Signature",
      ingredients: ["espresso", "oat milk"],
      instructions: "tall clear glass",
    });
    expect(prompt).toContain("Item: Nebula Latte");
    expect(prompt).toContain("Lavender and blue spirulina");
    expect(prompt).toContain("Menu category: Signature");
    expect(prompt).toContain("Made with: espresso, oat milk");
    expect(prompt).toContain("tall clear glass");
  });

  it("omits sections that are empty", () => {
    const prompt = buildImagePrompt(
      generateImageRequestSchema.parse({ name: "Espresso", description: "", instructions: " " })
    );
    expect(prompt).not.toContain("Description:");
    expect(prompt).not.toContain("Made with:");
    expect(prompt).not.toContain("Extra direction");
  });

  it("requires a name", () => {
    expect(generateImageRequestSchema.safeParse({ name: "  " }).success).toBe(false);
  });
});
