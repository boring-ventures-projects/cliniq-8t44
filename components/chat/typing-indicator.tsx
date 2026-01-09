'use client'

import { useEffect, useState } from 'react';

interface TypingIndicatorProps {
  show: boolean;
  botName?: string;
}

export function TypingIndicator({ show, botName = "MediBot" }: TypingIndicatorProps) {
  const [dots, setDots] = useState('');
  const [message, setMessage] = useState('escribiendo');

  const typingMessages = [
    'escribiendo',
    'procesando consulta',
    'buscando información',
    'preparando respuesta'
  ];

  useEffect(() => {
    if (!show) {
      setDots('');
      return;
    }

    // Animación de puntos
    const dotsInterval = setInterval(() => {
      setDots(prev => {
        if (prev === '...') return '';
        return prev + '.';
      });
    }, 500);

    // Cambio de mensaje ocasional
    const messageInterval = setInterval(() => {
      setMessage(typingMessages[Math.floor(Math.random() * typingMessages.length)]);
    }, 2000);

    return () => {
      clearInterval(dotsInterval);
      clearInterval(messageInterval);
    };
  }, [show]);

  if (!show) return null;

  return (
    <div className="flex items-start gap-3 mb-3 animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-md">
        🤖
      </div>

      <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm max-w-xs">
        <div className="flex items-center gap-2 text-gray-600 text-sm">
          <span className="font-medium">{botName}</span>
          <span>{message}</span>
          <span className="inline-block w-6 text-left font-mono">{dots}</span>
        </div>

        {/* Puntos animados */}
        <div className="flex items-center gap-1 mt-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
}