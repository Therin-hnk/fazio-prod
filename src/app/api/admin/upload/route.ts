import { NextRequest, NextResponse } from 'next/server';
import getUrlParams from '@/app/lib/get_url_params';
import getManagerTokenFromCookies from '@/app/lib/get_manager_token_from_cookies';

export const dynamic = 'force-dynamic';

const { API_URL, APP_API_KEY } = getUrlParams();

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'userId non fourni' }, { status: 400 });
    }

    const token = getManagerTokenFromCookies();
    if (!token) {
      return NextResponse.json({ error: 'Token non fourni' }, { status: 401 });
    }

    const formData = await request.formData();

    const response = await fetch(`${API_URL}/admin/${userId}/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${APP_API_KEY}`,
        'X-Auth-Token': token,
      },
      body: formData,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Erreur proxy upload R2:', error);
    return NextResponse.json(
      { error: "Erreur lors de la communication avec le serveur d'upload" },
      { status: 500 }
    );
  }
}
