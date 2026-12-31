import { NextRequest, NextResponse } from 'next/server';
import getUrlParams from '@/app/lib/get_url_params';
import getManagerTokenFromCookies from '@/app/lib/get_manager_token_from_cookies';

export const dynamic = 'force-dynamic';

const { API_URL, APP_API_KEY } = getUrlParams();

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.headers.get('x-user-id') || params.id;
    if (!userId) {
      return NextResponse.json({ error: 'userId non fourni' }, { status: 400 });
    }

    const token = getManagerTokenFromCookies();
    if (!token) {
      return NextResponse.json({ error: 'Token non fourni' }, { status: 401 });
    }

    let participantIds: string[] = [];
    try {
      const body = await request.json();
      if (Array.isArray(body?.ids)) {
        participantIds = body.ids;
      } else if (body?.id) {
        participantIds = [body.id];
      }
    } catch {
      // No JSON body: fall back to params.id if it isn't the admin userId
    }

    if (participantIds.length === 0 && params.id && params.id !== userId) {
      participantIds = [params.id];
    }

    if (participantIds.length === 0) {
      return NextResponse.json({ error: 'Aucun ID de participant fourni' }, { status: 400 });
    }

    const results = await Promise.all(
      participantIds.map(async (participantId) => {
        const res = await fetch(
          `${API_URL}/admin/${userId}/participants/${participantId}/delete`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${APP_API_KEY}`,
              'X-Auth-Token': token,
            },
          }
        );
        const data = await res.json().catch(() => ({}));
        return { ok: res.ok, status: res.status, data };
      })
    );

    const failed = results.find((r) => !r.ok);
    if (failed) {
      return NextResponse.json(
        { error: failed.data?.error || 'Erreur lors de la suppression du participant' },
        { status: failed.status }
      );
    }

    return NextResponse.json({ message: 'Participant(s) supprimé(s) avec succès' }, { status: 200 });
  } catch (error) {
    console.error('Erreur DELETE /api/admin/participants/delete/[id]:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
