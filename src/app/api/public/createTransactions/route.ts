import getUrlParams from "@/app/lib/get_url_params";

export const dynamic = 'force-dynamic';

// Base URL de l'API externe
const{ FEDAPAY_SECRET_KEY } = getUrlParams();

const FEDAPAY_BASE_URL = FEDAPAY_SECRET_KEY.startsWith("sk_sandbox_")
  ? "https://sandbox-api.fedapay.com/v1"
  : "https://api.fedapay.com/v1";

export async function POST(request: Request) {
  const body = await request.json();

  try {
     const response = await fetch(`${FEDAPAY_BASE_URL}/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${FEDAPAY_SECRET_KEY}`,
      },
      body: JSON.stringify(body),
      cache: "no-store"
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error("Erreur FedaPay createTransactions:", response.status, responseData);
      return Response.json(
        {
          error: "Erreur lors de la création du paiement",
          message: responseData.message || JSON.stringify(responseData.errors || responseData),
          details: responseData.errors || responseData,
        },
        { status: response.status }
      );
    }

    return Response.json(responseData, { status: 201 });
  } catch (e) {
    console.error("Erreur lors de la création du paiement:", e);
    return Response.json("Erreur lors de la création du paiement", { status: 500 });
  }
}
