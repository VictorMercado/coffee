import { NextRequest, NextResponse } from "next/server";
import { checkAdminAuth } from "@/lib/server/auth-helper";
import { generateMenuItemImage } from "@/lib/server/image-generator";
import { generateImageRequestSchema } from "@/lib/validations";

// Returns the generated image without storing it, so the admin can preview it
// first. Saving goes through /api/menu-items/[id]/upload-image.
export async function POST(request: NextRequest) {
  const authResult = await checkAdminAuth();
  if (!authResult.authorized) {
    return NextResponse.json({ error: authResult.error }, { status: 401 });
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return NextResponse.json(
      { error: "Image generation is not configured: GOOGLE_GENERATIVE_AI_API_KEY is missing" },
      { status: 503 }
    );
  }

  const parsed = generateImageRequestSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    const image = await generateMenuItemImage(parsed.data);
    if (!image) {
      return NextResponse.json(
        { error: "The model did not return an image. Try adjusting the description or direction." },
        { status: 422 }
      );
    }

    return new NextResponse(Buffer.from(image.uint8Array), {
      headers: { "Content-Type": image.mediaType, "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Error generating image:", error);
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      {
        error: timedOut
          ? "Image generation timed out. Please try again."
          : "Failed to generate image. Please try again.",
      },
      { status: timedOut ? 504 : 502 }
    );
  }
}
