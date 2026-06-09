import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, Plane, Calendar, Users, Download, Share2, Ticket, Star } from 'lucide-react';
import { useBookingStore } from '../store/bookingStore';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatPrice(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function Confirmation() {
  const navigate = useNavigate();
  const { lastBooking, resetBooking } = useBookingStore();
  const [confettiDone, setConfettiDone] = useState(false);

  useEffect(() => {
    if (!lastBooking) { navigate('/'); return; }
    setTimeout(() => setConfettiDone(true), 3000);
  }, [lastBooking, navigate]);

  if (!lastBooking) return null;

  const { flight } = lastBooking;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Success header */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-primary-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reserva Confirmada! 🎉</h1>
          <p className="text-gray-500">
            Parabéns! Sua viagem está garantida. Enviamos os detalhes para o seu e-mail.
          </p>
        </div>

        {/* Booking code - boarding pass style */}
        <div className="card mb-6 overflow-hidden animate-fade-in">
          {/* Top strip */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-5 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Plane className="w-4 h-4 -rotate-45" />
                </div>
                <span className="font-bold text-lg">GreenLine</span>
              </div>
              <div className="text-right">
                <p className="text-primary-200 text-xs">Código da Reserva</p>
                <p className="text-3xl font-bold tracking-widest font-mono">{lastBooking.bookingCode}</p>
              </div>
            </div>
          </div>

          {/* Dotted separator */}
          <div className="flex items-center relative">
            <div className="w-5 h-5 bg-gray-50 rounded-full -ml-2.5 border-r border-gray-100" />
            <div className="flex-1 border-t-2 border-dashed border-gray-200" />
            <div className="w-5 h-5 bg-gray-50 rounded-full -mr-2.5 border-l border-gray-100" />
          </div>

          {/* Ticket body */}
          <div className="p-6">
            {/* Route */}
            <div className="flex items-center justify-between mb-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-gray-900">{flight.origin}</p>
                <p className="text-sm text-gray-500 mt-1">{formatTime(flight.departure)}</p>
              </div>
              <div className="flex-1 flex flex-col items-center px-4">
                <div className="w-full flex items-center gap-2">
                  <div className="h-px flex-1 bg-gray-200" />
                  <Plane className="w-5 h-5 text-primary-600 -rotate-45" />
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
                <p className="text-xs text-gray-400 mt-1">Direto</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-bold text-gray-900">{flight.destination}</p>
                <p className="text-sm text-gray-500 mt-1">{formatTime(flight.arrival)}</p>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <p className="text-xs text-gray-400">Data</p>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {new Date(flight.departure).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Ticket className="w-3.5 h-3.5 text-gray-400" />
                  <p className="text-xs text-gray-400">Voo</p>
                </div>
                <p className="text-sm font-semibold text-gray-900">{flight.flightNumber}</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Users className="w-3.5 h-3.5 text-gray-400" />
                  <p className="text-xs text-gray-400">Passageiros</p>
                </div>
                <p className="text-sm font-semibold text-gray-900">{lastBooking.passengers.length}</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Star className="w-3.5 h-3.5 text-gray-400" />
                  <p className="text-xs text-gray-400">Milhas ganhas</p>
                </div>
                <p className="text-sm font-semibold text-primary-600">+{lastBooking.milesEarned?.toLocaleString('pt-BR')}</p>
              </div>
            </div>
          </div>

          {/* Price footer */}
          <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Total pago</p>
              <p className="text-xl font-bold text-gray-900">{formatPrice(lastBooking.totalPrice)}</p>
            </div>
            <span className="badge bg-primary-50 text-primary-700">✓ Confirmado</span>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button className="btn-secondary flex items-center justify-center gap-2">
            <Download className="w-4 h-4" /> Baixar Passagem
          </button>
          <button className="btn-secondary flex items-center justify-center gap-2">
            <Share2 className="w-4 h-4" /> Compartilhar
          </button>
        </div>

        {/* Next steps */}
        <div className="card p-5 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Próximos Passos</h3>
          <div className="space-y-3">
            {[
              { step: '1', title: 'Verifique seu e-mail', desc: 'Confirmação e bilhete foram enviados para o seu e-mail.' },
              { step: '2', title: 'Check-in online', desc: 'Disponível 48h antes do voo. Rápido e sem filas.' },
              { step: '3', title: 'Chegue com antecedência', desc: 'Recomendamos chegar 2h antes para voos domésticos.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex items-start gap-3">
                <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary-600">{step}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Link to="/minhas-viagens" className="btn-secondary flex-1 text-center">
            Ver Minhas Viagens
          </Link>
          <Link to="/" onClick={resetBooking} className="btn-primary flex-1 text-center">
            Buscar outro voo
          </Link>
        </div>
      </div>
    </div>
  );
}
