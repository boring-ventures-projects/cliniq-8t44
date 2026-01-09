import { useState } from "react";

export interface ChatMessage {
  id: string;
  userId: string;
  clinicId: string;
  message: string;
  response?: string;
  createdAt: Date;
}

export function useClinicChat(clinicId: string, userId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Usar el proxy interno en lugar del webhook externo
  const endpoint = '/api/chat/proxy';

  async function sendMessage(message: string) {
    setLoading(true);
    setError(null);
    const newMsg: ChatMessage = {
      id: crypto.randomUUID(),
      userId,
      clinicId,
      message,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, newMsg]);

    try {
      // Tiempo mínimo de "escritura" para hacer la experiencia más natural
      const minTypingTime = 1500;
      const startTime = Date.now();

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clinicId, userId, message }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Error en el chat");
      }

      const data = await res.json();
      const botResponse = data.response || 'Sin respuesta del bot';

      // Calcular tiempo restante para llegar al mínimo
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, minTypingTime - elapsedTime);

      // Esperar el tiempo restante antes de mostrar la respuesta
      if (remainingTime > 0) {
        await new Promise(resolve => setTimeout(resolve, remainingTime));
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === newMsg.id ? { ...msg, response: botResponse } : msg
        )
      );
    } catch (e: unknown) {
      console.error('Error en chat:', e);
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('Error desconocido');
      }
    } finally {
      setLoading(false);
    }
  }

  return { messages, sendMessage, loading, error };
}
