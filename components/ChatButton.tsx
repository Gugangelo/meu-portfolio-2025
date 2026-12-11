"use client";

import { useState, useRef, useEffect } from "react";
import { FiMessageSquare, FiX, FiSend } from "react-icons/fi";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Quais são suas principais tecnologias?",
  "Você tem experiência com React Native?",
  "Como entrar em contato com o Gustavo?",
  "Quais projetos ele desenvolveu?",
];

export default function ChatButton() {
  const [isOpen, setIsOpen]     = useState(false);
  const [input, setInput]       = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading]   = useState(false);

  const bottomRef   = useRef<HTMLDivElement>(null);
  const inputRef    = useRef<HTMLInputElement>(null);

  // Rola para a última mensagem sempre que o histórico muda
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Foca o input ao abrir
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 150);
  }, [isOpen]);

  async function sendMessage(text?: string) {
    const userText = (text ?? input).trim();
    if (!userText || loading) return;

    const userMessage: Message = { role: "user", content: userText };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ messages: updatedMessages }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Erro desconhecido");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role:    "assistant",
          content: "Desculpe, ocorreu um erro. Tente novamente em instantes.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <>
      {/* Janela de chat */}
      <div
        className={`
          fixed bottom-24 right-6 z-50 w-[340px] flex flex-col
          rounded-2xl border border-white/10 overflow-hidden
          bg-[#0d0d1f]/95 backdrop-blur-md shadow-2xl shadow-black/40
          transition-all duration-300 origin-bottom-right
          ${isOpen
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-90 pointer-events-none"}
        `}
        style={{ maxHeight: "480px" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#0a0a1a]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            <span className="text-sm font-medium text-white">
              Pergunte sobre o Gustavo
            </span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white/40 hover:text-white transition-colors"
            aria-label="Fechar chat"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Mensagens */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" style={{ minHeight: "260px", maxHeight: "300px" }}>
          {/* Estado inicial com sugestões */}
          {messages.length === 0 && (
            <div className="space-y-3">
              <p className="text-xs text-white/40 text-center">
                Olá! Sou um assistente com IA. Pergunte qualquer coisa sobre o Gustavo.
              </p>
              <div className="grid grid-cols-1 gap-2 mt-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="
                      text-left text-xs px-3 py-2 rounded-lg
                      border border-white/10 text-white/50
                      hover:border-indigo-400/50 hover:text-white/80
                      transition-all duration-200
                    "
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Histórico de mensagens */}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`
                  max-w-[85%] text-xs leading-relaxed px-3 py-2 rounded-xl
                  ${msg.role === "user"
                    ? "bg-indigo-500/80 text-white rounded-br-none"
                    : "bg-white/8 text-white/80 border border-white/10 rounded-bl-none"}
                `}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {/* Indicador de digitação */}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/8 border border-white/10 rounded-xl rounded-bl-none px-4 py-3">
                <div className="flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-white/10 bg-[#0a0a1a] flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Digite sua pergunta..."
            className="
              flex-1 bg-white/5 border border-white/10 rounded-lg
              px-3 py-2 text-xs text-white placeholder:text-white/25
              focus:outline-none focus:border-indigo-400/50
              transition-colors duration-200
            "
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="
              w-8 h-8 flex items-center justify-center rounded-lg
              bg-indigo-500 text-white
              hover:bg-indigo-400 disabled:opacity-30 disabled:cursor-not-allowed
              transition-all duration-200
            "
            aria-label="Enviar mensagem"
          >
            <FiSend size={13} />
          </button>
        </div>
      </div>

      {/* Botão flutuante */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={`
          fixed bottom-6 right-6 z-50
          w-12 h-12 rounded-full flex items-center justify-center
          bg-indigo-500 hover:bg-indigo-400 text-white
          shadow-lg shadow-indigo-500/30
          transition-all duration-300
          ${isOpen ? "rotate-0 scale-90" : "rotate-0 scale-100"}
        `}
        aria-label={isOpen ? "Fechar assistente" : "Abrir assistente"}
      >
        {isOpen ? <FiX size={20} /> : <FiMessageSquare size={20} />}
      </button>
    </>
  );
}