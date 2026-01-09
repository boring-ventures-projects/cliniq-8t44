import { useRef, useState } from "react";
import { useClinicChat } from "@/hooks/use-clinic-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConversation } from "@elevenlabs/react";
import { MessageRenderer } from "./message-renderer";
import { TypingIndicator } from "./typing-indicator";

interface ClinicChatProps {
  clinicId: string;
  userId: string;
  userName?: string;
}

export function ClinicChat({ clinicId, userId, userName }: ClinicChatProps) {
  const { messages, sendMessage, loading, error } = useClinicChat(clinicId, userId);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const ELEVEN_AGENT_ID = "agent_8701k603f0m9eb9ajx6y0wm5ax98";

  // Mensaje de bienvenida
  const welcomeMessage = messages.length === 0 ? {
    id: 'welcome',
    response: '¡Hola! 👋 Soy MediBot, tu asistente virtual de Clínica San Rafael 🏥\n\n¿En qué puedo ayudarte hoy?\n• Agendar una cita\n• Consultar horarios\n• Conocer nuestros servicios\n• Otro tema\n\nSolo escribe tu consulta 😊'
  } : null;

  const conversation = useConversation({
    onConnect: () => {
      console.log('Conectado a ElevenLabs');
    },
    onDisconnect: () => {
      console.log('Desconectado de ElevenLabs');
    },
    onError: (error) => {
      console.error('Error en ElevenLabs:', error);
    },
    onMessage: (message) => {
      console.log('Mensaje recibido:', message);
    }
  });

  async function openVoiceAgent() {
    try {
      setVoiceLoading(true);

      // Verificar que el navegador soporta getUserMedia
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Tu navegador no soporta grabación de audio');
      }

      // Solicitar permisos del micrófono primero
      await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Iniciar la conversación con ElevenLabs
      await conversation.startSession({
        agentId: ELEVEN_AGENT_ID,
        connectionType: 'websocket',
      });

      console.log('Sesión de voz iniciada correctamente');

    } catch (error) {
      console.error('Error al iniciar el agente de voz:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'No se pudo conectar con el servicio de voz'}`);
    } finally {
      setVoiceLoading(false);
    }
  }

  // Función para detener la conversación de voz
  async function stopVoiceAgent() {
    try {
      await conversation.endSession();
    } catch (error) {
      console.error('Error al detener el agente de voz:', error);
    }
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }

  return (
    <div className="flex flex-col h-full max-h-[500px] border rounded-lg bg-white shadow">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Mensaje de bienvenida */}
        {welcomeMessage && (
          <div className="flex items-start gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-md flex-shrink-0">
              🤖
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm max-w-xs lg:max-w-md border border-blue-200">
              <div className="font-semibold text-blue-700 mb-2 text-sm">MediBot</div>
              <MessageRenderer message={welcomeMessage.response} />
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className="space-y-2 animate-fade-in">
            {/* Mensaje del usuario */}
            <div className="flex justify-end">
              <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-4 py-2 max-w-xs shadow-sm">
                <div className="text-sm">{msg.message}</div>
              </div>
            </div>

            {/* Respuesta del bot */}
            {msg.response && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-md flex-shrink-0">
                  🤖
                </div>
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm max-w-xs lg:max-w-md">
                  <div className="font-semibold text-primary mb-2 text-sm">MediBot</div>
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

      <form onSubmit={handleSend} className="flex gap-2 p-2 border-t bg-gray-50">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu mensaje..."
          className="flex-1"
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !input.trim()}>Enviar</Button>
        {conversation.status === 'connected' ? (
          <Button type="button" variant="destructive" onClick={stopVoiceAgent} className="relative">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse absolute -top-1 -right-1"></div>
            Detener voz
          </Button>
        ) : (
          <Button type="button" variant="secondary" onClick={openVoiceAgent} disabled={voiceLoading || conversation.status === 'connecting'}>
            {voiceLoading || conversation.status === 'connecting' ? 'Conectando...' : 'Hablar con voz'}
          </Button>
        )}
      </form>

      {/* Estado de la conversación */}
      {conversation.status === 'connected' && (
        <div className="px-2 py-1 bg-green-50 border-t border-green-200 text-xs text-green-700 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          Conversación de voz activa - Puedes hablar ahora
        </div>
      )}
      {conversation.status === 'connecting' && (
        <div className="px-2 py-1 bg-yellow-50 border-t border-yellow-200 text-xs text-yellow-700 flex items-center gap-2">
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
          Conectando con el servicio de voz...
        </div>
      )}

      {error && <div className="text-destructive text-xs p-2">{error}</div>}
    </div>
  );
}
