import { useState } from 'react';
import { Search, Plane, CheckCircle, AlertCircle, Clock, User, MapPin, Calendar } from 'lucide-react';
import { getBookingByCode } from '../api/client';
import type { Booking } from '../types';

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
function fmtDateFull(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

const STATUS_MAP = {
  confirmed: { label: 'Confirmada', color: 'text-green-700', bg: 'bg-green-50 border-green-200', Icon: CheckCircle },
  pending:   { label: 'Pendente',   color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200',  Icon: Clock        },
  cancelled: { label: 'Cancelada',  color: 'text-red-700',   bg: 'bg-red-50 border-red-200',       Icon: AlertCircle  },
  completed: { label: 'Concluída',  color: 'text-gray-600',  bg: 'bg-gray-50 border-gray-200',     Icon: CheckCircle  },
};

export default function CheckIn() {
  const [bookingCode, setBookingCode] = useState('');
  const [lastName, setLastName] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkedIn, setCheckedIn] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingCode.trim()) return;
    setLoading(true); setError(''); setBooking(null); setCheckedIn(false);
    try {
      const data = await getBookingByCode(bookingCode.trim().toUpperCase());
      if (lastName.trim() && !data.passengers?.some(
        (p: { lastName: string }) => p.lastName.toLowerCase() === lastName.trim().toLowerCase()
      )) {
        setError('Sobrenome não confere com a reserva. Verifique os dados.');
        return;
      }
      setBooking(data);
    } catch {
      setError('Reserva não encontrada. Verifique o código e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  function handleCheckIn() {
    setCheckedIn(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const status = booking ? STATUS_MAP[booking.status] ?? STATUS_MAP.pending : null;

  const hoursBeforeDep = booking
    ? (new Date(booking.flight.departure).getTime() - Date.now()) / 3_600_000
    : 0;
  const canCheckIn = booking?.status === 'confirmed' && hoursBeforeDep > 0 && hoursBeforeDep <= 48;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header banner */}
      <div className="bg-gray-950 py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Plane className="w-7 h-7 text-white -rotate-45" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-2">Check-in Online</h1>
          <p className="text-gray-400">
            Disponível a partir de 48h antes do voo. Tenha seu código de reserva em mãos.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-8 pb-16">

        {/* Search card */}
        <div className="card p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Localizar reserva</h2>
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Código de Reserva
                </label>
                <input
                  type="text"
                  className="input-field uppercase tracking-widest font-mono"
                  placeholder="Ex: AB1C2D"
                  value={bookingCode}
                  onChange={e => setBookingCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6))}
                  maxLength={6}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Sobrenome do Passageiro
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Silva"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                />
              </div>
              <div className="sm:col-span-1 flex items-end">
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                  {loading
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Search className="w-4 h-4" />}
                  Buscar
                </button>
              </div>
            </div>
          </form>
          {error && (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Booking result */}
        {booking && !checkedIn && (
          <div className="space-y-4 animate-fade-in">
            {/* Status */}
            {status && (
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${status.bg}`}>
                <status.Icon className={`w-5 h-5 ${status.color} shrink-0`} />
                <div>
                  <p className={`text-sm font-semibold ${status.color}`}>Reserva {status.label}</p>
                  <p className="text-xs text-gray-500">Código: <span className="font-mono font-bold">{booking.bookingCode}</span></p>
                </div>
              </div>
            )}

            {/* Flight info */}
            <div className="card p-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <p className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Voo</p>
                  <p className="text-sm font-semibold text-gray-500">{booking.flight.flightNumber ?? '—'} · {booking.cabin === 'economy' ? 'Econômica' : 'Executiva'}</p>
                </div>
                <div className={`badge ${booking.status === 'confirmed' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {status?.label}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-gray-900">{fmtTime(booking.flight.departure)}</p>
                  <p className="text-lg font-bold text-gray-700">{booking.flight.origin}</p>
                </div>
                <div className="flex-1 flex items-center justify-center gap-2">
                  <div className="h-px flex-1 bg-gray-200" />
                  <Plane className="w-5 h-5 text-gray-300" />
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-gray-900">{fmtTime(booking.flight.arrival)}</p>
                  <p className="text-lg font-bold text-gray-700">{booking.flight.destination}</p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-500">
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span className="truncate">{fmtDateFull(booking.flight.departure)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <User className="w-4 h-4 shrink-0" />
                  <span>{booking.passengers?.length ?? 1} passageiro{(booking.passengers?.length ?? 1) > 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{booking.flight.origin} → {booking.flight.destination}</span>
                </div>
              </div>
            </div>

            {/* Passengers */}
            {booking.passengers && booking.passengers.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4 pb-2 border-b border-gray-100">
                  Passageiros
                </h3>
                <div className="space-y-2.5">
                  {booking.passengers.map((p, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{p.firstName} {p.lastName}</p>
                          <p className="text-xs text-gray-400">{p.type === 'adult' ? 'Adulto' : p.type === 'child' ? 'Criança' : 'Bebê'}{p.seat ? ` · Assento ${p.seat}` : ''}</p>
                        </div>
                      </div>
                      {p.seat && (
                        <span className="badge bg-primary-50 text-primary-700">{p.seat}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="card p-5">
              {canCheckIn ? (
                <>
                  <div className="flex items-start gap-3 mb-4 p-3 bg-green-50 border border-green-200 rounded-xl">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-green-700">
                      Check-in disponível! Seu voo parte em {Math.floor(hoursBeforeDep)}h. Confirme abaixo para gerar seu cartão de embarque.
                    </p>
                  </div>
                  <button onClick={handleCheckIn} className="btn-primary w-full py-4 text-base">
                    Confirmar Check-in e Gerar Cartão de Embarque
                  </button>
                </>
              ) : hoursBeforeDep > 48 ? (
                <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700">
                    Check-in ainda não disponível. Abre em {Math.floor(hoursBeforeDep - 48)}h (48h antes do voo).
                  </p>
                </div>
              ) : booking.status !== 'confirmed' ? (
                <div className="flex items-start gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-600">
                    Não é possível fazer check-in para esta reserva (status: {status?.label}).
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-600">O prazo de check-in online encerrou. Dirija-se ao balcão no aeroporto.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Success */}
        {checkedIn && booking && (
          <div className="animate-fade-in">
            <div className="card p-8 text-center mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Check-in confirmado!</h2>
              <p className="text-gray-500 mb-1">Reserva <span className="font-mono font-bold text-gray-900">{booking.bookingCode}</span></p>
              <p className="text-gray-500 text-sm mb-6">{booking.flight.origin} → {booking.flight.destination} · {fmtDateFull(booking.flight.departure)}</p>

              {/* Mock boarding pass */}
              <div className="bg-gray-950 rounded-2xl p-6 text-left max-w-sm mx-auto">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs text-gray-500">PORTÃO EMBARQUE</p>
                    <p className="text-3xl font-extrabold text-white">B12</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">EMBARQUE</p>
                    <p className="text-xl font-bold text-primary-400">
                      {new Date(new Date(booking.flight.departure).getTime() - 40*60000).toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-2xl font-extrabold text-white">{booking.flight.origin}</p>
                    <p className="text-xs text-gray-500">{fmtTime(booking.flight.departure)}</p>
                  </div>
                  <Plane className="w-5 h-5 text-gray-500" />
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-white">{booking.flight.destination}</p>
                    <p className="text-xs text-gray-500">{fmtTime(booking.flight.arrival)}</p>
                  </div>
                </div>
                <div className="border-t border-gray-800 pt-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">PASSAGEIRO</p>
                    <p className="text-sm font-semibold text-white">
                      {booking.passengers?.[0] ? `${booking.passengers[0].firstName} ${booking.passengers[0].lastName}` : '—'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">ASSENTO</p>
                    <p className="text-sm font-semibold text-white">
                      {booking.passengers?.[0]?.seat ?? '—'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setBooking(null); setCheckedIn(false); setBookingCode(''); setLastName(''); }}
                className="btn-secondary flex-1 py-3"
              >
                Fazer outro check-in
              </button>
              <button className="btn-primary flex-1 py-3">
                Salvar cartão de embarque
              </button>
            </div>
          </div>
        )}

        {/* Info boxes */}
        {!booking && !checkedIn && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 text-center">
            {[
              { Icon: Clock,        title: '48h antes',         desc: 'O check-in online abre 48 horas antes da partida do voo' },
              { Icon: User,         title: 'Documentos',        desc: 'Tenha seu RG ou passaporte em mãos no embarque' },
              { Icon: CheckCircle,  title: 'Cartão digital',    desc: 'Após o check-in, salve ou imprima seu cartão de embarque' },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="card p-5">
                <Icon className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                <p className="font-semibold text-gray-900 text-sm mb-1">{title}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
