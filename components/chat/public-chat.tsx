'use client'

import { useRef, useState } from "react";
import { useClinicChat } from "@/hooks/use-clinic-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageRenderer } from "./message-renderer";
import { TypingIndicator } from "./typing-indicator";

interface PublicChatProps {
  clinicId: string;
  userId: string;
  userName?: string;
  clinicName?: string;
}

export function PublicChat({ clinicId, userId, userName, clinicName = "Clínica San Rafael" }: PublicChatProps) {
  const { messages, sendMessage, loading, error } = useClinicChat(clinicId, userId);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Mensaje de bienvenida personalizado para chat público
  const welcomeMessage = messages.length === 0 ? {
    id: 'welcome',
    response: `¡Hola${userName ? ` ${userName}` : ''}! 👋

Bienvenido al chat de **${clinicName}** 🏥

Soy MediBot, tu asistente virtual. Puedo ayudarte con:

• 📅 **Agendar citas médicas**
• ⏰ **Consultar horarios disponibles**
• 👩‍⚕️ **Información sobre especialistas**
• 📋 **Servicios y procedimientos**
• 📍 **Ubicación y contacto**
• ❓ **Preguntas generales**

¿En qué puedo asistirte hoy? Solo escribe tu consulta 😊`
  } : null;

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input);
    setInput("");
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }

  return (
    <div className="flex flex-col h-full min-h-[600px] bg-white border rounded-2xl shadow-xl overflow-hidden">
      {/* Header del chat público */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-2xl">
          🏥
        </div>
        <div>
          <h2 className="font-semibold text-lg">{clinicName}</h2>
          <p className="text-blue-100 text-sm">Chat de atención al paciente</p>
        </div>
      </div>

      {/* Área de mensajes */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {/* Mensaje de bienvenida */}
        {welcomeMessage && (
          <div className="flex items-start gap-3 animate-fade-in">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-lg font-semibold shadow-lg flex-shrink-0">
              🤖
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm max-w-md border border-blue-200">
              <div className="font-semibold text-blue-700 mb-2 text-base">MediBot</div>
              <MessageRenderer message={welcomeMessage.response} />
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className="space-y-3 animate-fade-in">
            {/* Mensaje del usuario */}
            <div className="flex justify-end">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl rounded-br-sm px-5 py-3 max-w-md shadow-sm">
                <div className="text-sm font-medium mb-1 text-blue-100">
                  {userName || 'Tú'}
                </div>
                <div className="text-base">{msg.message}</div>
              </div>
            </div>

            {/* Respuesta del bot */}
            {msg.response && (
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-lg font-semibold shadow-lg flex-shrink-0">
                  🤖
                </div>
                <div className="bg-white rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm max-w-md border border-gray-200">
                  <div className="font-semibold text-blue-700 mb-2 text-base">MediBot</div>
                  <MessageRenderer message={msg.response} />
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Indicador de escritura */}
        <TypingIndicator show={loading} botName="MediBot" />

        <div ref={bottomRef} />
      </div>

      {/* Input de mensaje */}
      <div className="border-t bg-white p-4">
        <form onSubmit={handleSend} className="flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu consulta aquí..."
            className="flex-1 rounded-full border-2 border-gray-200 focus:border-blue-500 px-4 py-3"
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
          >
            {loading ? '...' : 'Enviar'}
          </Button>
        </form>

        {error && (
          <div className="text-red-600 text-sm mt-2 p-2 bg-red-50 rounded-lg border border-red-200">
            ⚠️ {error}
          </div>
        )}

        <div className="text-center text-xs text-gray-500 mt-3">
          💬 Chat seguro y confidencial • Powered by MediBot
        </div>
      </div>
    </div>
  );
}