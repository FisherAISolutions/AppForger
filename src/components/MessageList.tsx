"use client";

import React from "react";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type MessageListProps = {
  messages: ChatMessage[];
};

export default function MessageList({ messages }: MessageListProps) {
  return (
    <div className="flex flex-col space-y-4">
      {/* Empty state */}
      {messages.length === 0 && (
        <p className="text-[12px] text-slate-500 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
          Start by describing the app you want.  
          Your conversation and the AI’s build plan will appear here.
        </p>
      )}

      {/* Messages */}
      {messages.map((msg, i) => {
        const isUser = msg.role === "user";

        return (
          <div
            key={i}
            className={`flex ${
              isUser ? "justify-end" : "justify-start"
            } w-full`}
          >
            <div
              className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 border text-[13px] whitespace-pre-line shadow-sm
                ${
                  isUser
                    ? "bg-slate-900/90 border-slate-700 text-slate-100"
                    : "bg-slate-900/90 border-cyan-700 text-cyan-100"
                }`}
            >
              {/* Message Label */}
              <p
                className={`text-[10px] uppercase tracking-wide mb-1 ${
                  isUser ? "text-slate-400" : "text-cyan-300"
                }`}
              >
                {isUser ? "You" : "AppForger"}
              </p>

              {/* Message Content */}
              <p className="whitespace-pre-line leading-relaxed">
                {msg.content}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
