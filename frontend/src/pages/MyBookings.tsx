import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plane, Calendar, Search, ChevronRight, X, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { getMyBookings, cancelBooking } from '../api/client';
import type { Booking } from '../types';
import { useBookingStore } from '../store/bookingStore';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatPrice(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const STATUS_STYLES: Record<string, { cls: string; icon: React.ElementType; label: string }> = {
  confirmed:  { cls: 'bg-green-50 text-green-700', icon: CheckCircle, label: 'Confirmado' },
  cancelled:  { cls: 'bg-red-50 text-red-600',     icon: XCircle,     label: 'Cancelado' },
  completed:  { cls: 'bg-gray-100 text-gray-600',  icon: CheckCircle, label: 'Concluído' },
  pending:    { cls: 'bg-amber-50 text-amber-700', icon: Clock,       label: 'Pendente' },
};

export default function MyBookings() {
  const navigate = useNavigate();
  const { user } = useBookingStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { navigate('/entrar'); return; }
    getMyBookings()
      .then(setBookings)
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [user, navigate]);

  async function handleCancel(id: string) {
    if (!confirm('Tem certeza que deseja cancelar esta reserva?')) return;
    setCancelling(id);
    try {
      const updated = await cancelBooking(id);
      setBookings(prev => prev.map(b => b.id === id ? updated : b));
    } catch {
      alert('Erro ao cancelar. Tente novamente.');
    } finally {
      setCancelling(null);
    }
  }

  const filtered = bookings.filter(b =>
    b.bookingCode.toLowerCase().includes(search.toLowerCase()) ||
    b.flight?.origin?.toLowerCase().includes(search.toLowerCase()) ||
    b.flight?.destination?.toLowerCase().includes(search.toLowerCase())
  );

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Minhas Viagens</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Olá, {user.firstName}! Você tem {bookings.filter(b => b.status === 'confirmed').length} reserva{bookings.filter(b => b.status === 'confirmed').length !== 1 ? 's' : ''} ativa{bookings.filter(b => b.status === 'confirmed').length !== 1 ? 's' : ''}.
            </p>
          </div>
          <Link to="/" className="btn-primary text-sm py-2 px-4">
            + Nova Viagem
          </Link>
        </div>

        {/* Miles card */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-200 text-sm mb-1">Seu saldo GreenMiles</p>
              <p className="text-4xl font-bold">{user.milesBalance.toLocaleString('pt-BR')}</p>
              <p className="text-primary-200 text-sm mt-1">milhas</p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-xl px-3 py-1.5 mb-2">
                <span className="text-sm font-semibold capitalize">{user.tierLevel}</span>
              </div>
              <p className="text-primary-200 text-xs">Nível do programa</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            className="input-field pl-11"
            placeholder="Buscar por código, origem ou destino..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Bookings list */}
        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <Plane className="w-14 h-14 text-gray-200 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">
              {search ? 'Nenhuma reserva encontrada' : 'Nenhuma viagem ainda'}
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              {search ? 'Tente outro termo de busca.' : 'Sua próxima aventura começa com um clique.'}
            </p>
            {!search && (
              <Link to="/" className="btn-primary inline-block">
                Buscar Voos
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(booking => {
              const statusInfo = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
              const StatusIcon = statusInfo.icon;
              const isExpanded = expandedId === booking.id;
              const isPast = new Date(booking.flight?.departure) < new Date();

              return (
                <div key={booking.id} className="card hover:shadow-md transition-shadow">
                  <button
                    className="w-full p-5 text-left"
                    onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          booking.status === 'cancelled' ? 'bg-red-50' : isPast ? 'bg-gray-100' : 'bg-primary-100'
                        }`}>
                          <Plane className={`w-6 h-6 -rotate-45 ${
                            booking.status === 'cancelled' ? 'text-red-400' : isPast ? 'text-gray-400' : 'text-primary-600'
                          }`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-gray-900 text-lg">
                              {booking.flight?.origin} → {booking.flight?.destination}
                            </p>
                            <span className={`badge ${statusInfo.cls}`}>
                              <StatusIcon className="w-3 h-3" />
                              {statusInfo.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1 text-sm text-gray-500">
                              <Calendar className="w-3.5 h-3.5" />
                              {booking.flight?.departure ? formatDate(booking.flight.departure) : 'N/A'}
                            </span>
                            <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                              {booking.bookingCode}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right hidden sm:block">
                          <p className="font-bold text-primary-600">{formatPrice(booking.totalPrice)}</p>
                          <p className="text-xs text-gray-400">{booking.passengers?.length} passageiro{booking.passengers?.length !== 1 ? 's' : ''}</p>
                        </div>
                        <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-gray-100 p-5 animate-fade-in">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Partida</p>
                          <p className="text-sm font-medium">{booking.flight?.departure ? formatTime(booking.flight.departure) : '—'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Chegada</p>
                          <p className="text-sm font-medium">{booking.flight?.arrival ? formatTime(booking.flight.arrival) : '—'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Pagamento</p>
                          <p className="text-sm font-medium capitalize">{booking.paymentMethod?.replace('_', ' ')}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Milhas ganhas</p>
                          <p className="text-sm font-medium text-primary-600">+{booking.milesEarned?.toLocaleString('pt-BR') || 0}</p>
                        </div>
                      </div>

                      {booking.passengers?.length > 0 && (
                        <div className="mb-4">
                          <p className="text-xs text-gray-400 mb-2">Passageiros</p>
                          <div className="flex flex-wrap gap-2">
                            {booking.passengers.map((p, i) => (
                              <span key={i} className="badge bg-gray-100 text-gray-600">
                                {p.firstName} {p.lastName}{p.seat ? ` · ${p.seat}` : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button className="btn-secondary text-sm py-2 flex-1">
                          Baixar Passagem
                        </button>
                        {booking.status === 'confirmed' && !isPast && (
                          <button
                            onClick={() => handleCancel(booking.id)}
                            disabled={cancelling === booking.id}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 border border-red-200 transition-colors disabled:opacity-50"
                          >
                            {cancelling === booking.id ? (
                              <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <X className="w-4 h-4" />
                            )}
                            Cancelar
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
