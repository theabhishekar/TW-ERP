// @ts-nocheck
import { NextRequest } from 'next/server';
import { requireInternalRole } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requireInternalRole();

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          `data: ${JSON.stringify({ type: 'connected' })}\n\n`
        );

        const interval = setInterval(() => {
          controller.enqueue(
            `data: ${JSON.stringify({
              type: 'update',
              timestamp: new Date().toISOString()
            })}\n\n`
          );
        }, 30000);

        request.signal.addEventListener('abort', () => {
          clearInterval(interval);
          controller.close();
        });
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive'
      }
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || 'Access denied' }),
      {
        status: error.message?.includes('Access denied') ? 403 : 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
