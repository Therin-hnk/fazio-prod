import { NextRequest, NextResponse } from "next/server";
import getUrlParams from "@/app/lib/get_url_params";

export const dynamic = "force-dynamic";

const { API_URL, NEXT_PUBLIC_API_KEY } = getUrlParams();

export async function GET(request: NextRequest) {
  try {
    const eventId = request.nextUrl.searchParams.get("eventId");
    if (!eventId) return NextResponse.json({ error: "eventId requis" }, { status: 400 });

    const response = await fetch(
      `${API_URL}/public/tickets/categories?eventId=${encodeURIComponent(eventId)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${NEXT_PUBLIC_API_KEY}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Erreur GET /api/public/tickets/categories:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
