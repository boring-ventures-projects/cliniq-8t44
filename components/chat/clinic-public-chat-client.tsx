"use client"

import React, { useEffect, useState } from 'react'
import { PublicChat } from './public-chat'

export interface ClinicPublicChatClientProps {
  clinicId: string
}

export default function ClinicPublicChatClient({ clinicId }: ClinicPublicChatClientProps) {
  const [userId, setUserId] = useState<string>("")
  const [name, setName] = useState<string>("")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      let anonId = localStorage.getItem(`anon-chat-user-${clinicId}`)
      if (!anonId) {
        anonId = crypto.randomUUID()
        localStorage.setItem(`anon-chat-user-${clinicId}`, anonId)
      }
      setUserId(anonId)
    } catch (e: unknown) {
      // localStorage may not be available in some contexts; fallback to timestamp id
      setUserId(String(Date.now()))
    }
  }, [clinicId])

  function handleStart(e: React.FormEvent) {
    e.preventDefault()
    setReady(true)
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50">
        <div className="w-full max-w-md p-8">
          <form onSubmit={handleStart} className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg">
                🏥
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Chat Médico</h1>
              <p className="text-gray-600">Clínica San Rafael</p>
            </div>

            {/* Form */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tu nombre (opcional)
                </label>
                <input
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-blue-500 focus:outline-none transition-colors"
                  placeholder="Ej: María González"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Nos ayuda a personalizar la conversación
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-[1.02] transition-all duration-200 shadow-lg"
              >
                💬 Iniciar Chat
              </button>
            </div>

            {/* Footer */}
            <div className="mt-6 text-center text-xs text-gray-500">
              <p>🔒 Chat seguro y confidencial</p>
              <p>No se requiere registro</p>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        <PublicChat
          clinicId={clinicId}
          userId={userId}
          userName={name || undefined}
          clinicName="Clínica San Rafael"
        />
      </div>
    </div>
  )
}
