import { NextRequest, NextResponse } from "next/server";
import getUrlParams from "@/app/lib/get_url_params";

export const dynamic = "force-dynamic";

const { API_URL, NEXT_PUBLIC_API_KEY, FEDAPAY_SECRET_KEY } = getUrlParams();

function getFedaPayBaseUrl(secretKey: string): string {
  return secretKey.startsWith("sk_sandbox_")
    ? "https://sandbox-api.fedapay.com/v1"
    : "https://api.fedapay.com/v1";
}

export async function GET(request: NextRequest) {
  try {
    const paymentId = request.nextUrl.searchParams.get("paymentId");
    const transactionId =
      request.nextUrl.searchParams.get("transactionId") ||
      request.nextUrl.searchParams.get("id");

    const response = await fetch(
      `${API_URL}/public/tickets/payment-callback${paymentId ? `?paymentId=${encodeURIComponent(paymentId)}` : ""}`,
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

    // Si le paiement est encore pending et qu'on a un transactionId FedaPay, vérifier directement via fazio-prod
    if (response.ok && data.status === "pending" && paymentId && transactionId) {
      try {
        const fedaRes = await fetch(
          `${getFedaPayBaseUrl(FEDAPAY_SECRET_KEY)}/transactions/${encodeURIComponent(transactionId)}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${FEDAPAY_SECRET_KEY}`,
            },
            cache: "no-store",
          }
        );

        if (fedaRes.ok) {
          const fedaData = await fedaRes.json();
          const tx = fedaData["v1/transaction"] || fedaData.transaction || fedaData;
          const txStatus = tx?.status;

          if (txStatus === "approved") {
            const confirmRes = await fetch(`${API_URL}/public/tickets/payment-callback`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${NEXT_PUBLIC_API_KEY}`,
              },
              body: JSON.stringify({
                paymentId,
                status: "success",
                transactionId: String(transactionId),
              }),
            });
            if (confirmRes.ok) {
              const confirmData = await confirmRes.json();
              return NextResponse.json(
                {
                  paymentId,
                  status: "success",
                  amount: data.amount,
                  tickets: confirmData.tickets || [],
                },
                { status: 200 }
              );
            }
          } else if (["declined", "canceled", "expired"].includes(txStatus)) {
            await fetch(`${API_URL}/public/tickets/payment-callback`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${NEXT_PUBLIC_API_KEY}`,
              },
              body: JSON.stringify({
                paymentId,
                status: "failed",
                transactionId: String(transactionId),
              }),
            });
            return NextResponse.json(
              {
                paymentId,
                status: "failed",
                amount: data.amount,
                tickets: [],
              },
              { status: 200 }
            );
          }
        }
      } catch (err) {
        console.error("Erreur vérification FedaPay (fazio-prod):", err);
      }
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Erreur GET /api/public/tickets/payment-callback:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await fetch(`${API_URL}/public/tickets/payment-callback`, {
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
    console.error("Erreur POST /api/public/tickets/payment-callback:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
