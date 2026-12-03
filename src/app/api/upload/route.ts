import { NextResponse } from "next/server";

type ImgBbResponse = {
  success: boolean;
  data?: {
    url: string;
    display_url: string;
  };
  error?: {
    message?: string;
  };
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.IMAGEBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "IMAGEBB_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { success: false, message: "An image file is required." },
        { status: 400 }
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Please select a valid image file." },
        { status: 400 }
      );
    }

    const uploadData = new FormData();
    uploadData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body: uploadData }
    );
    const result = (await response.json()) as ImgBbResponse;

    if (!response.ok || !result.success || !result.data) {
      return NextResponse.json(
        {
          success: false,
          message: result.error?.message ?? "Image upload failed.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        url: result.data.url,
        displayUrl: result.data.display_url,
      },
    });
  } catch (error) {
    console.error("Image upload failed:", error);
    return NextResponse.json(
      { success: false, message: "Image upload failed. Please try again." },
      { status: 500 }
    );
  }
}
