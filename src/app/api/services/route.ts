import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

import { auth } from "@/lib/auth";

const mongodbUri = process.env.MONGODB_URI;
const client = mongodbUri ? new MongoClient(mongodbUri) : null;

const validCategories = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];
const validModes = ["Home Visit", "Shop Drop-off"];

export async function POST(request: Request) {
  if (!client) {
    return NextResponse.json({ success: false, message: "MONGODB_URI is not configured." }, { status: 500 });
  }

  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user as
    | { name: string; email: string; role?: string }
    | undefined;
  if (!user) {
    return NextResponse.json({ success: false, message: "You must be signed in." }, { status: 401 });
  }
  if (user.role !== "technician") {
    return NextResponse.json({ success: false, message: "Only technicians can add services." }, { status: 403 });
  }

  const values = await request.json();
  const {
    title,
    category,
    description,
    image,
    basePrice,
    estimatedDuration,
    serviceMode,
    serviceArea,
  } = values;

  if (!title || !description || !image || !estimatedDuration || !serviceArea) {
    return NextResponse.json(
      { success: false, message: "All service fields are required." },
      { status: 400 }
    );
  }
  if (!validCategories.includes(category) || !validModes.includes(serviceMode)) {
    return NextResponse.json(
      { success: false, message: "Invalid category or service mode." },
      { status: 400 }
    );
  }
  if (typeof basePrice !== "number" || basePrice <= 0) {
    return NextResponse.json(
      { success: false, message: "Base price must be greater than zero." },
      { status: 400 }
    );
  }

  await client.connect();
  const service = {
    title: String(title).trim(),
    category,
    description: String(description).trim(),
    image,
    basePrice,
    estimatedDuration: String(estimatedDuration).trim(),
    serviceMode,
    serviceArea: String(serviceArea).trim(),
    technicianName: user.name,
    technicianEmail: user.email,
    approvalStatus: "pending",
    isAvailable: true,
    createdAt: new Date(),
  };
  const result = await client.db("fixmate").collection("services").insertOne(service);

  return NextResponse.json(
    { success: true, data: { ...service, _id: result.insertedId.toString() } },
    { status: 201 }
  );
}
