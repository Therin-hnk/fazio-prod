import { NextRequest, NextResponse } from "next/server";
import getUrlParams from "@/app/lib/get_url_params";

export const dynamic = "force-dynamic";

const { API_URL, NEXT_PUBLIC_API_KEY, FEDAPAY_SECRET_KEY } = getUrlParams();

function getFedaPayBaseUrl(secretKey: string): string {
  return secretKey.startsWith("sk_sandbox_")
    ? "https://sandbox-api.fedapay.com/v1"
    : "https://api.fedapay.com/v1";
}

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
    if (!response.ok || data.isFree) {
      return NextResponse.json(data, { status: response.status });
    }

    const paymentId: string | undefined = data.payment?.id;
    const totalAmount: number = data.payment?.amount;
    if (!paymentId || !totalAmount) {
      return NextResponse.json(data, { status: response.status });
    }

    const fedaBaseUrl = getFedaPayBaseUrl(FEDAPAY_SECRET_KEY);
    const baseCallback = body.callbackUrl || `${request.nextUrl.origin}/tickets`;
    const callbackUrl = `${baseCallback}${baseCallback.includes("?") ? "&" : "?"}paymentId=${paymentId}`;

    const nameParts = String(body.buyerName || "").trim().split(/\s+/);
    const firstname = nameParts[0] || "Client";
    const lastname = nameParts.slice(1).join(" ") || "Fazio";

    try {
      const fedaRes = await fetch(`${fedaBaseUrl}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${FEDAPAY_SECRET_KEY}`,
        },
        body: JSON.stringify({
          description: `Billetterie ${data.event?.name || ""} - ${data.category?.name || ""} (x${body.quantity || 1})`,
          amount: Math.round(totalAmount),
          currency: { iso: "XOF" },
          callback_url: callbackUrl,
          customer: {
            firstname,
            lastname,
            email: body.buyerEmail,
            phone_number: {
              number: body.buyerPhone,
              country: "bj",
            },
          },
          custom_metadata: {
            paymentId,
            categoryId: body.categoryId,
            quantity: body.quantity || 1,
          },
        }),
        cache: "no-store",
      });

      const fedaData = await fedaRes.json();

      if (!fedaRes.ok) {
        await fetch(`${API_URL}/public/tickets/payment-callback`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${NEXT_PUBLIC_API_KEY}`,
          },
          body: JSON.stringify({ paymentId, status: "failed" }),
        });

        return NextResponse.json(
          {
            error:
              fedaRes.status === 401
                ? "Clé API FedaPay invalide ou expirée (401). Vérifiez FEDAPAY_SECRET_KEY sur fazio-prod."
                : fedaData.message || "Impossible d'initialiser le paiement FedaPay.",
          },
          { status: 502 }
        );
      }

      const tx = fedaData["v1/transaction"] || fedaData.transaction || fedaData;
      let paymentUrl: string | undefined = tx?.payment_url;

      if (!paymentUrl && tx?.id) {
        const tokenRes = await fetch(`${fedaBaseUrl}/transactions/${tx.id}/token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${FEDAPAY_SECRET_KEY}`,
          },
          cache: "no-store",
        });
        if (tokenRes.ok) {
          const tokenData = await tokenRes.json();
          paymentUrl = tokenData.url;
        }
      }

      return NextResponse.json(
        {
          ...data,
          message: "Paiement FedaPay initié",
          payment: {
            ...data.payment,
            fedapayTransactionId: tx?.id,
          },
          paymentUrl,
        },
        { status: 201 }
      );
    } catch (fedaErr) {
      console.error("Erreur création transaction FedaPay (fazio-prod):", fedaErr);
      await fetch(`${API_URL}/public/tickets/payment-callback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${NEXT_PUBLIC_API_KEY}`,
        },
        body: JSON.stringify({ paymentId, status: "failed" }),
      }).catch(() => {});

      return NextResponse.json(
        { error: "Impossible de contacter FedaPay." },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Erreur POST /api/public/tickets/purchase:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
