import { NextRequest } from "next/server";
import getUrlParams from "@/app/lib/get_url_params";

export const dynamic = 'force-dynamic';

// Base URL de l'API externe
const{ API_URL, NEXT_PUBLIC_API_KEY } = getUrlParams();

export async function GET(request: NextRequest) {

  try {
    const query = request.nextUrl.searchParams.toString();
    const response = await fetch(`${API_URL}/public/events${query ? `?${query}` : ""}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${NEXT_PUBLIC_API_KEY}`,
      },
      cache: "no-store"
    });

    const responseData = await response.json();
    
    if (!response.ok) {
      return Response.json(
        {
          error: "Erreur lors de la récupération des utilisateurs",
          message: responseData.message,
        },
        { status: response.status }
      );
    }

    return Response.json(responseData, { status: 200 });
  } catch (e) {
    console.error("Erreur lors de la récupération des utilisateurs:", e);
    return Response.json("Erreur lors de la récupération des utilisateurs", { status: 500 });
  }
}