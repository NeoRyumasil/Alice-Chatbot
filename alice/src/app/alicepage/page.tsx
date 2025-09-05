'use client';

import { useChat } from '@ai-sdk/react';
import { useState, useRef, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Send } from 'lucide-react';

import Image from "next/image";

export default function Home() {
  const [input, setInput] = useState('');
  const { messages, sendMessage } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="relative min-h-screen bg-[conic-gradient(at_bottom_left,_var(--tw-gradient-stops))] from-slate-950 via-blue-950 to-slate-950 flex flex-col items-center overflow-hidden">
      <Image 
        src="/gddbackground.svg" 
        alt="Background"
        fill
        className="object-cover object-center opacity-20"
        priority
      />
      {/* Header */}
      <header className="sticky top-0 z-10 w-full bg-slate-950/50 backdrop-blur-xl border-b border-blue-500/10">
        <div className="container max-w-2xl mx-auto py-4">
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-[length:200%_auto] animate-gradient bg-clip-text text-transparent text-glow">
              Alice ⚡
            </h1>
          </div>
          <Separator className="mt-4 bg-blue-500/20" />
        </div>
      </header>

      {/* Main chat area */}
      <main className="flex-1 container max-w-2xl px-4 py-6">
        <ScrollArea className="h-[calc(100vh-12rem)] rounded-xl bg-slate-950/30 backdrop-blur-xl p-4 border-2 border-blue-500/20 shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)] transition-all duration-500">
          <div className="space-y-4">
            {messages.map((message) => (
              <Card key={message.id} 
                className={`transition-all duration-300 hover:-translate-y-1 group ${
                  message.role === 'assistant' 
                    ? 'bg-gradient-to-r from-blue-950/50 to-slate-900/50 hover:from-blue-900/50 hover:to-slate-800/50 border-blue-500/30' 
                    : 'bg-gradient-to-l from-blue-950/50 to-slate-900/50 hover:from-blue-900/50 hover:to-slate-800/50 border-cyan-500/20'
                }`}
              >
                <div className="flex items-start space-x-4 p-4 relative">
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-blue-600/5 to-cyan-500/5 rounded-lg"></div>
                  <Avatar 
                    className={`ring-2 ring-offset-2 ring-offset-slate-950 shadow-lg transition-all duration-300 ${
                      message.role === 'assistant' 
                        ? 'ring-blue-500 hover:ring-blue-400 hover:shadow-blue-500/20' 
                        : 'ring-cyan-500 hover:ring-cyan-400 hover:shadow-cyan-500/20'
                    }`}
                  >
                    <AvatarFallback className={`font-medium ${
                      message.role === 'assistant' 
                        ? 'bg-blue-950 text-blue-400' 
                        : 'bg-slate-950 text-cyan-400'
                    }`}>
                      {message.role === 'assistant' ? 'PA' : 'You'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center">
                      <span className={`text-sm font-medium tracking-wide ${
                        message.role === 'assistant' 
                          ? 'text-blue-400 group-hover:text-blue-300 transition-colors duration-300' 
                          : 'text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300'
                      }`}>
                        {message.role === 'assistant' ? 'Alice' : 'You'}
                      </span>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-slate-900/50 prose-pre:border prose-pre:border-blue-500/20 prose-pre:rounded-lg">
                      <div className="whitespace-pre-wrap text-sm">
                        {message.parts.map((part, i) => {
                          switch (part.type) {
                            case 'text':
                              return (
                                <div key={`${message.id}-${i}`} 
                                   className={`prose-p:mb-2 prose-p:last:mb-0 prose-p:leading-relaxed
                                   prose-headings:text-blue-400 prose-headings:font-bold
                                   prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
                                   prose-code:text-blue-300 prose-code:bg-blue-950/30 prose-code:px-1 prose-code:rounded
                                   prose-strong:text-blue-300 prose-em:text-blue-200/90
                                   ${
                                     message.role === 'assistant' 
                                      ? 'prose-p:text-blue-100 group-hover:prose-p:text-blue-50 transition-colors duration-300' 
                                      : 'prose-p:text-slate-300 group-hover:prose-p:text-slate-200 transition-colors duration-300'
                                   }`}
                                   dangerouslySetInnerHTML={{ __html: part.text }}
                                />
                              );
                            default:
                              return null;
                          }
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>
      </main>

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return;
          sendMessage({ text: input });
          setInput('');
        }}
        className="fixed bottom-0 left-0 w-full bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent py-6 backdrop-blur-sm"
      >
        <div className="container max-w-2xl mx-auto px-4">
          <div className="flex gap-3 items-center relative group">
            <Input
              value={input}
              placeholder="Ask Alice anything..."
              onChange={(e) => setInput(e.currentTarget.value)}
              className="h-12 bg-slate-900/50 backdrop-blur-xl border-2 border-blue-500/20 text-blue-50 
                placeholder:text-blue-400/40 focus:border-blue-400/50 focus:ring-blue-500/20
                transition-all duration-300 hover:bg-slate-800/50 hover:border-blue-400/30
                rounded-xl shadow-[0_4px_20px_-12px_rgba(59,130,246,0.5)]
                focus:shadow-[0_4px_20px_-12px_rgba(59,130,246,0.7)]"
            />
            <Button 
              type="submit" 
              size="icon"
              className="h-12 w-12 bg-blue-600 hover:bg-blue-500 transition-all duration-300
                hover:scale-105 active:scale-100 rounded-xl shadow-lg
                shadow-blue-500/30 hover:shadow-blue-500/50
                hover:-translate-y-0.5 active:translate-y-0"
            >
              <Send className="h-5 w-5" />
            </Button>
            <div className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-blue-600/20 via-blue-500/10 to-cyan-500/20 blur-xl 
              opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
        </div>
      </form>
    </div>
  );
}