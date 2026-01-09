import { Metadata } from 'next';
import ClinicPublicChatClient from '@/components/chat/clinic-public-chat-client';

interface PublicChatPageProps {
  params: Promise<{ clinicId: string }>;
}

export async function generateMetadata({ params }: PublicChatPageProps): Promise<Metadata> {
  const resolved = await params;
  const clinicId = resolved.clinicId;

  return {
    title: 'Chat Médico - Clínica San Rafael',
    description: 'Chat de consultas médicas online. Consulta con nuestro asistente virtual las 24 horas.',
    keywords: 'chat médico, consulta online, clínica, asistente virtual, salud',
    robots: 'index, follow',
    openGraph: {
      title: 'Chat Médico - Clínica San Rafael',
      description: 'Consulta médica online disponible 24/7',
      type: 'website',
      images: ['/og-chat-medical.png'], // Puedes agregar una imagen later
    },
  };
}

export default async function PublicChatPage({ params }: PublicChatPageProps) {
  const resolved = await params;
  const clinicId = resolved.clinicId;

  if (!clinicId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-600">ID de clínica inválido</p>
        </div>
      </div>
    );
  }

  return <ClinicPublicChatClient clinicId={clinicId} />;
}