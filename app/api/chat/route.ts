import { NextRequest, NextResponse } from 'next/server';
import { streamChatWithAssistant } from '@/lib/groq';
import { saveChatMessage, checkAndIncrementCredits } from '@/lib/db';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;
    const credits = await checkAndIncrementCredits(userId, 1000);
    if (!credits.allowed) {
      return NextResponse.json(
        { error: 'AI token limit reached. Upgrade to Pro for unlimited usage.' },
        { status: 429 }
      );
    }

    const { messages, sessionId, resumeContext } = await req.json();

    // Save the user's message to DB if logged in
    const lastUserMessage = [...messages].reverse().find((m: any) => m.role === 'user');
    if (userId && sessionId && lastUserMessage) {
      try {
        await saveChatMessage(sessionId, 'user', lastUserMessage.content);
      } catch (e) {
        console.error('Failed to save user msg', e);
      }
    }

    // Stream from Groq
    const stream = await streamChatWithAssistant(messages, resumeContext);

    // Return a ReadableStream to the client
    const readableStream = new ReadableStream({
      async start(controller) {
        let fullResponse = '';
        try {
          for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content ?? '';
            if (delta) {
              fullResponse += delta;
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ delta })}\n\n`));
            }
          }
          // Persist assistant message after full response if logged in
          if (userId && sessionId && fullResponse) {
            try {
              await saveChatMessage(sessionId, 'assistant', fullResponse);
            } catch (e) {
              console.error('Failed to save assistant msg', e);
            }
          }
          controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    console.error('[Chat API]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Chat failed' },
      { status: 500 }
    );
  }
}
