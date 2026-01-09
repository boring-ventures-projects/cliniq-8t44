'use client'

interface MessageRendererProps {
  message: string;
}

export function MessageRenderer({ message }: MessageRendererProps) {
  // Función para procesar y formatear el mensaje
  const formatMessage = (text: string) => {
    // Convertir texto plano en HTML con formato mejorado
    let formatted = text;

    // Reemplazar patrones de formato comunes
    formatted = formatted
      // Texto en negritas **texto**
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Enlaces simulados entre corchetes [texto]
      .replace(/\[([^\]]+)\]/g, '<span class="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium mx-1">$1</span>')
      // Líneas divisorias
      .replace(/━{5,}/g, '<hr class="border-gray-300 my-2">')
      // Viñetas mejoradas
      .replace(/^•\s/gm, '<span class="text-primary">•</span> ')
      .replace(/^-\s/gm, '<span class="text-primary">•</span> ')
      // Números de lista
      .replace(/^(\d+)[\.\)]\s/gm, '<span class="font-semibold text-primary">$1.</span> ')
      // Emojis con espaciado mejorado
      .replace(/([\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])/gu, '<span class="emoji">$1</span>');

    return formatted;
  };

  return (
    <div
      className="formatted-message leading-relaxed"
      dangerouslySetInnerHTML={{ __html: formatMessage(message) }}
      style={{
        wordBreak: 'break-word',
      }}
    />
  );
}