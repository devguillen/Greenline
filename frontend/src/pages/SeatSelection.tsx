import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { getFlightDetails } from '../api/client';
import SeatMap from '../components/SeatMap';
import BookingSteps from '../components/BookingSteps';
import type { Seat } from '../types';
import { useBookingStore } from '../store/bookingStore';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function SeatSelection() {
  const navigate = useNavigate();
  const { selectedOutbound, searchParams, passengers, setPassengers } = useBookingStore();
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const totalPax = (searchParams?.adults || 1) + (searchParams?.children || 0);

  useEffect(() => {
    if (!selectedOutbound) { navigate('/'); return; }
    getFlightDetails(selectedOutbound.id)
      .then(data => setSeats(data.seats || []))
      .catch(() => setSeats([]))
      .finally(() => setLoading(false));
  }, [selectedOutbound, navigate]);

  function toggleSeat(seatNum: string) {
    setSelectedSeats(prev =>
      prev.includes(seatNum) ? prev.filter(s => s !== seatNum) : [...prev, seatNum]
    );
  }

  function handleSkip() {
    navigate('/passageiros');
  }

  function handleContinue() {
    const updated = (passengers.length > 0 ? passengers : Array.from({ length: totalPax }, () => ({
      firstName: '', lastName: '', cpf: '', dateOfBirth: '', type: 'adult' as const, meal: 'standard',
    }))).map((p, i) => ({ ...p, seat: selectedSeats[i] }));
    setPassengers(updated);
    navigate('/passageiros');
  }

  if (!selectedOutbound) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BookingSteps current={1} />

        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>

        {/* Flight summary */}
        <div className="card p-5 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm text-gray-500">Voo de ida</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-2xl font-bold text-gray-900">
                  {formatTime(selectedOutbound.departure)}
                </span>
                <span className="text-gray-400">→</span>
                <span className="text-2xl font-bold text-gray-900">
                  {formatTime(selectedOutbound.arrival)}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {selectedOutbound.origin} → {selectedOutbound.destination} · {formatDate(selectedOutbound.departure)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Aeronave</p>
              <p className="font-semibold text-gray-900">{selectedOutbound.aircraft}</p>
              <p className="text-sm text-gray-400">{selectedOutbound.flightNumber}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-6">
          {/* Seat map */}
          <div className="card p-6 flex-1 overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Escolha seus Assentos</h2>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Info className="w-4 h-4" />
                {selectedSeats.length}/{totalPax} selecionado{totalPax > 1 ? 's' : ''}
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <SeatMap
                seats={seats}
                selectedSeats={selectedSeats}
                onToggle={toggleSeat}
                maxSelectable={totalPax}
              />
            )}
          </div>

          {/* Summary sidebar */}
          <div className="xl:w-64 flex-shrink-0 space-y-4">
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Resumo</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Passageiros</span>
                  <span className="font-medium">{totalPax}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Cabine</span>
                  <span className="font-medium capitalize">
                    {searchParams?.cabin === 'economy' ? 'Econômica' : 'Executiva'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Assentos</span>
                  <span className="font-medium">
                    {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Não selecionados'}
                  </span>
                </div>
                {selectedSeats.length > 0 && (
                  <div className="flex justify-between border-t border-gray-100 pt-2">
                    <span className="text-gray-500">Adicional</span>
                    <span className="font-medium text-primary-600">
                      {selectedSeats.reduce((sum, sn) => {
                        const seat = seats.find(s => s.seatNumber === sn);
                        return sum + (seat?.extraPrice || 0);
                      }, 0) > 0
                        ? `R$ ${selectedSeats.reduce((sum, sn) => {
                            const seat = seats.find(s => s.seatNumber === sn);
                            return sum + (seat?.extraPrice || 0);
                          }, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                        : 'Grátis'
                      }
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <button onClick={handleContinue} className="btn-primary w-full" disabled={loading}>
                Continuar →
              </button>
              <button onClick={handleSkip} className="btn-secondary w-full text-sm">
                Pular seleção de assento
              </button>
            </div>

            <p className="text-xs text-gray-400 text-center">
              Você pode escolher assentos para todos os passageiros ou pular e selecionar depois no check-in.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
