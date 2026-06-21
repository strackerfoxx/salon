import AuthGuard from '@/components/AuthGuard'
import AgendarClient from './AgendarClient';
import LoginPrompt from '@/components/ReUsableComponents/LoginPrompt';

export const metadata = {
  title: 'Agendar cita',
  description: 'Agenda tu próxima cita en Dental Lanz para brackets, endodoncia, consulta, limpieza o revision.'
};

export default async function AgendarPage({ searchParams }) {
  const { id, serviceId } = await searchParams;
  return (
    <AuthGuard requireAuth fallback={<LoginPrompt />}>
      <AgendarClient id={id} serviceId={serviceId} />
    </AuthGuard>
  );
}
