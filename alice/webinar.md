## Webinar: Build a Streaming Chatbot with Next.js App Router and Vercel AI SDK

### Audience, Duration, Outcomes
- **Audience**: Intermediate React/Next.js developers
- **Duration**: 60–90 minutes
- **You will learn**: How to wire the AI SDK into a Next.js App Router app, stream model output to the UI, and ship a minimal but production-ready chatbot endpoint.

### Prerequisites
- Node.js 18+ and a Next.js App Router project (this repo already uses `src/app/`)
- An API key for Google Generative AI (Gemini). Set `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local`.
- Package manager: `pnpm` (or `npm`/`yarn`).

### High-Level Agenda
1. Why the AI SDK and how it standardizes providers
2. Project setup and dependencies
3. Server route: streaming with `streamText`
4. Client UI: `useChat` for real-time updates
5. Enhance UI with Shadcn
6. Enhanced UI: Adding Markdown Support for AI Responses
7. Run and test
8. Hardening and next steps

---

## 1) Why the AI SDK?
- **Unified API** across providers (Google Generative AI, Anthropic, Groq, etc.)
- **Streaming-first** primitives for chat UIs
- **Lightweight UI hooks** for quick integration

Reference: See the official docs for concepts, providers, and examples: `https://ai-sdk.dev/docs`

---

## 2) Install Dependencies
Use one provider for the demo (Gemini shown here). You may swap providers with a single change.

```bash
pnpm add ai @ai-sdk/react @ai-sdk/google # install AI SDK core, React hooks, and Gemini provider
# or: npm i ai @ai-sdk/react @ai-sdk/google # same install using npm
```

Environment:

```bash
echo "GOOGLE_GENERATIVE_AI_API_KEY=YOUR_KEY" >> .env.local # append your Gemini API key
```

---

## 3) Server: Streaming Route in App Router
Create `src/app/api/chat/route.ts` to handle chat requests and stream responses.

```ts
import { google } from '@ai-sdk/google';
import { streamText, UIMessage, convertToModelMessages } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google('gemini-2.5-flash'),
    messages: convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
```

Notes:
- `messages` should be in the standard chat format that the UI hook sends.
- You can switch to any provider by changing the `model` import and identifier.

---

## 4) Client: Minimal Chat UI with Streaming
Wire a small UI using `useChat` that posts to `/api/chat` and streams tokens into the UI.

```tsx
'use client';

import { useChat } from '@ai-sdk/react';
import { useState } from 'react';

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage } = useChat();
  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {messages.map(message => (
        <div key={message.id} className="whitespace-pre-wrap">
          {message.role === 'user' ? 'User: ' : 'AI: '}
          {message.parts.map((part, i) => {
            switch (part.type) {
              case 'text':
                return <div key={`${message.id}-${i}`}>{part.text}</div>;
            }
          })}
        </div>
      ))}

      <form
        onSubmit={e => {
          e.preventDefault();
          sendMessage({ text: input });
          setInput('');
        }}
      >
        <input
          className="fixed dark:bg-zinc-900 bottom-0 w-full max-w-md p-2 mb-8 border border-zinc-300 dark:border-zinc-800 rounded shadow-xl"
          value={input}
          placeholder="Say something..."
          onChange={e => setInput(e.currentTarget.value)}
        />
      </form>
    </div>
  );
}
```

---

## 5) Enhance UI with Shadcn

Transform the basic chat interface into a polished, modern UI using Shadcn components. This step elevates the user experience with proper styling, avatars, cards, and smooth interactions.

### Install Shadcn Components
The project already includes the necessary Shadcn components. If starting from scratch:

```bash
npx shadcn@latest init
npx shadcn@latest add card input button avatar badge scroll-area
```

### Enhanced Chat Interface
Replace the basic chat UI with a modern, card-based interface:

```tsx
'use client';

import { useChat } from '@ai-sdk/react';
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, User, Send } from 'lucide-react';
import { TypingIndicator } from '@/components/ui/typing-indicator';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function Chat() {
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage } = useChat({
    onFinish: () => setIsStreaming(false),
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4">
      {/* Messages Area */}
      <ScrollArea className="flex-1 w-full rounded-md border">
        <div className="p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              <Bot className="size-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-lg font-medium mb-2">Welcome to AI Chat</p>
              <p className="text-sm">Send a message to start the conversation</p>
            </div>
          )}

          {messages.map((message, index) => (
            <Card key={message.id} className={`${
              message.role === 'user' 
                ? 'ml-auto max-w-[80%] bg-primary text-primary-foreground' 
                : 'mr-auto max-w-[80%]'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <Avatar className="size-8">
                    <AvatarFallback className={message.role === 'user' ? 'bg-primary-foreground/10' : ''}>
                      {message.role === 'user' ? (
                        <User className="size-4" />
                      ) : (
                        <Bot className="size-4" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <Badge 
                      variant={message.role === 'user' ? 'secondary' : 'outline'}
                      className={message.role === 'user' ? 'bg-primary-foreground/20 text-primary-foreground' : ''}
                    >
                      {message.role === 'user' ? 'You' : 'Assistant'}
                    </Badge>
                    <div className="text-sm leading-relaxed">
                      {message.parts?.map((part, i) => (
                        <div key={i}>
                          {part.type === 'text' ? (
                            message.role === 'assistant' ? (
                              <div className="markdown-content">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {part.text}
                                </ReactMarkdown>
                              </div>
                            ) : (
                              part.text
                            )
                          ) : ''}
                        </div>
                      )) || ''}
                      {/* Show blinking cursor for streaming */}
                      {message.role === 'assistant' && 
                       index === messages.length - 1 && 
                       isStreaming && (
                        <span className="inline-block w-0.5 h-4 bg-primary ml-1 animate-pulse"></span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          <TypingIndicator />
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="mt-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) {
              setIsStreaming(true);
              sendMessage({ text: input });
              setInput('');
            }
          }}
          className="flex space-x-2"
        >
          <Input
            value={input}
            placeholder="Type your message here..."
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
            className="flex-1"
          />
          <Button 
            type="submit" 
            disabled={isStreaming || !input.trim()}
            size="icon"
          >
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
```

**Key UI Enhancements:**
- **Card-based messages**: Each message in a styled card with proper spacing
- **User vs AI distinction**: Different colors and alignment for user/assistant messages  
- **Avatars and badges**: Visual indicators for message roles
- **Scrollable area**: Proper message history with auto-scroll
- **Loading states**: Typing indicator and streaming cursor
- **Modern input**: Clean input field with send button
- **Responsive layout**: Works well on different screen sizes

---

## 6) Enhanced UI: Adding Markdown Support for AI Responses

To make AI responses more readable with proper formatting for code, lists, and text styling, add markdown rendering:

### Install Markdown Dependencies
```bash
pnpm add react-markdown remark-gfm
# react-markdown: Core markdown rendering
# remark-gfm: GitHub Flavored Markdown (tables, strikethrough, etc.)
```

### Update Client Code for Markdown Rendering
Replace the message rendering part in your chat component:

```tsx
'use client';

import { useChat } from '@ai-sdk/react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage } = useChat();
  
  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {messages.map(message => (
        <div key={message.id} className="whitespace-pre-wrap mb-4">
          {message.role === 'user' ? 'User: ' : 'AI: '}
          {message.parts?.map((part, i) => {
            if (part.type === 'text') {
              return message.role === 'assistant' ? (
                <div key={`${message.id}-${i}`} className="markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {part.text}
                  </ReactMarkdown>
                </div>
              ) : (
                <div key={`${message.id}-${i}`}>{part.text}</div>
              );
            }
            return null;
          })}
        </div>
      ))}

      <form
        onSubmit={e => {
          e.preventDefault();
          sendMessage({ text: input });
          setInput('');
        }}
      >
        <input
          className="fixed dark:bg-zinc-900 bottom-0 w-full max-w-md p-2 mb-8 border border-zinc-300 dark:border-zinc-800 rounded shadow-xl"
          value={input}
          placeholder="Say something..."
          onChange={e => setInput(e.currentTarget.value)}
        />
      </form>
    </div>
  );
}
```

### Add Markdown Styling
Add these styles to your `globals.css` for better markdown formatting:

```css
@layer components {
  /* Markdown styling for AI responses */
  .markdown-content {
    @apply text-sm leading-relaxed;
  }
  
  .markdown-content h1 { @apply text-lg font-bold mt-4 mb-2 first:mt-0; }
  .markdown-content h2 { @apply text-base font-bold mt-3 mb-2 first:mt-0; }
  .markdown-content h3 { @apply text-sm font-bold mt-2 mb-1 first:mt-0; }
  
  .markdown-content p { @apply mb-2 last:mb-0; }
  .markdown-content ul { @apply mb-2 pl-4 list-disc; }
  .markdown-content ol { @apply mb-2 pl-4 list-decimal; }
  .markdown-content li { @apply mb-1; }
  
  .markdown-content blockquote { 
    @apply pl-4 border-l-2 border-gray-300 italic my-2 text-gray-600;
  }
  
  .markdown-content code:not(pre code) { 
    @apply bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-xs font-mono;
  }
  
  .markdown-content pre { 
    @apply bg-gray-100 dark:bg-gray-800 p-3 rounded-md text-xs overflow-x-auto my-2;
  }
  
  .markdown-content pre code { 
    @apply bg-transparent p-0 text-xs;
  }
  
  .markdown-content a {
    @apply text-blue-600 dark:text-blue-400 underline hover:no-underline;
  }
  
  .markdown-content strong { @apply font-bold; }
  .markdown-content em { @apply italic; }
}
```

**Benefits:**
- **Rich formatting**: AI can respond with headers, lists, code blocks, and links
- **Code highlighting**: Inline code and code blocks are properly styled
- **User messages**: Remain as plain text for simplicity
- **GitHub Flavored Markdown**: Support for tables, strikethrough, task lists

---

## 7) Run and Test
```bash
pnpm dev # start Next.js dev server
# open http://localhost:3000 # visit the app
```

Try a few prompts and confirm that responses stream token-by-token. Test markdown formatting by asking the AI to:
- "Explain how JavaScript closures work with code examples"
- "Create a bullet list of React best practices" 
- "Show me a simple table comparing different HTTP methods"

---

## 8) Hardening and Next Steps
- **Enhanced formatting**: ✅ Markdown rendering for rich AI responses (covered above)
- **Validation & safety**: validate inputs, limit history length, redact secrets
- **Provider flexibility**: switch `google("gemini-2.5-flash")` to other Gemini models or providers
- **Observability**: add basic logging and latency measurements
- **Persistence**: store chat history (DB or session) for longer conversations
- **Advanced**: tools, RAG, multi-modal messages, and guardrails

---

## Troubleshooting
- 401/403: Check `GOOGLE_GENERATIVE_AI_API_KEY` is present and valid in `.env.local`
- 404 on `/api/chat`: ensure file path is `src/app/api/chat/route.ts`
- No streaming: confirm you return `result.toUIMessageStreamResponse()` and are not buffering the response via proxies
- Markdown not styling: ensure `.markdown-content` CSS is added and Tailwind is processing the styles

---

## References
- AI SDK Documentation: `https://ai-sdk.dev/docs`