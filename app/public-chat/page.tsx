import Link from 'next/link';

export default function PublicChatIndex() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-6 shadow-lg">
          🏥
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Chat Médico Público
        </h1>

        <p className="text-gray-600 mb-6">
          Para acceder al chat de una clínica específica, necesitas el enlace directo proporcionado por la clínica.
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-800 font-medium mb-2">
            Formato del enlace:
          </p>
          <code className="text-xs bg-white px-2 py-1 rounded border text-blue-600">
            /public-chat/[id-de-clinica]
          </code>
        </div>

        <div className="space-y-2 text-sm text-gray-500">
          <p>🔒 Sin necesidad de registro</p>
          <p>💬 Acceso inmediato al chat</p>
          <p>🏥 Asistencia médica virtual</p>
        </div>

        <div className="mt-8">
          <Link
            href="/public-chat/demo"
            className="inline-block bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg"
          >
            Ver Demo del Chat
          </Link>
        </div>
      </div>
    </div>
  );
}