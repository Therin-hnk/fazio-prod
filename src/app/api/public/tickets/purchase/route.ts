import { NextRequest, NextResponse } from "next/server";
import getUrlParams from "@/app/lib/get_url_params";

export const dynamic = "force-dynamic";

const { API_URL, NEXT_PUBLIC_API_KEY } = getUrlParams();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await fetch(`${API_URL}/public/tickets/purchase`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${NEXT_PUBLIC_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Erreur POST /api/public/tickets/purchase:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
