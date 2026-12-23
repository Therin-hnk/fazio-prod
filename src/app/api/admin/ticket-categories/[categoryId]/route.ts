import { NextRequest, NextResponse } from "next/server";
import getUrlParams from "@/app/lib/get_url_params";
import getManagerTokenFromCookies from "@/app/lib/get_manager_token_from_cookies";

export const dynamic = "force-dynamic";

const { API_URL, APP_API_KEY } = getUrlParams();

export async function PUT(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    const userId = request.headers.get("x-user-id");
    if (!userId) return NextResponse.json({ error: "userId non fourni" }, { status: 400 });

    const token = getManagerTokenFromCookies();
    if (!token) return NextResponse.json({ error: "Token non fourni" }, { status: 401 });

    const body = await request.json();
    const response = await fetch(
      `${API_URL}/admin/${userId}/ticket-categories/${params.categoryId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${APP_API_KEY}`,
          "X-Auth-Token": token,
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Erreur PUT /api/admin/ticket-categories/[categoryId]:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    const userId = request.headers.get("x-user-id");
    if (!userId) return NextResponse.json({ error: "userId non fourni" }, { status: 400 });

    const token = getManagerTokenFromCookies();
    if (!token) return NextResponse.json({ error: "Token non fourni" }, { status: 401 });

    const query = request.nextUrl.searchParams.toString();
    const response = await fetch(
      `${API_URL}/admin/${userId}/ticket-categories/${params.categoryId}${query ? `?${query}` : ""}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${APP_API_KEY}`,
          "X-Auth-Token": token,
        },
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Erreur DELETE /api/admin/ticket-categories/[categoryId]:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
