import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chat Médico | Clínica San Rafael',
  description: 'Consulta médica online las 24 horas. Chat gratuito con asistente médico virtual.',
};

export default function PublicChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
    </>
  );
}