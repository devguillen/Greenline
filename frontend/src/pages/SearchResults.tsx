import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, ArrowUpDown, Plane, Clock, DollarSign, AlertCircle, Calendar } from 'lucide-react';
import { searchFlights } from '../api/client';
import FlightCard from '../components/FlightCard';
import SearchForm from '../components/SearchForm';
import BookingSteps from '../components/BookingSteps';
import type { Flight } from '../types';
import { useBookingStore } from '../store/bookingStore';

function groupByDate(flights: Flight[]): Record<string, Flight[]> {
  return flights.reduce((acc, f) => {
    const d = f.departure.slice(0, 10);
    if (!acc[d]) acc[d] = [];
    acc[d].push(f);
    return acc;
  }, {} as Record<string, Flight[]>);
}

function fmtDateLabel(iso: string) {
  const d = new Date(iso + 'T12:00:00');
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  if (iso === today.toISOString().slice(0, 10))    return 'Hoje, ' + d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  if (iso === tomorrow.toISOString().slice(0, 10)) return 'Amanhã, ' + d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

type SortKey = 'price' | 'duration' | 'departure';

export default function SearchResults() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setSelectedOutbound, setSelectedReturn, searchParams } = useBookingStore();

  const [outboundFlights, setOutboundFlights] = useState<Flight[]>([]);
  const [returnFlights, setReturnFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sort, setSort] = useState<SortKey>('price');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [directOnly, setDirectOnly] = useState(false);
  const [selectedOut, setSelectedOut] = useState<Flight | null>(null);
  const [selectedRet, setSelectedRet] = useState<Flight | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const origin = params.get('origin') || '';
  const destination = params.get('destination') || '';
  const date = params.get('date') || '';
  const returnDate = params.get('returnDate') || '';
  const adults = Number(params.get('adults') || 1);
  const cabin = (params.get('cabin') as 'economy' | 'business') || 'economy';
  const isRoundtrip = Boolean(returnDate);

  // date is optional — only origin+destination are required to trigger a search
  const hasParams = Boolean(origin && destination);

  useEffect(() => {
    if (!hasParams) return;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await searchFlights({ origin, destination, ...(date && { date }), ...(returnDate && { returnDate }), adults, cabin });
        setOutboundFlights(data.outbound || []);
        setReturnFlights(data.return || []);
      } catch {
        setError('Não foi possível buscar voos. Verifique se o servidor backend está rodando (porta 3001).');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [origin, destination, date, returnDate, adults, cabin, hasParams]);

  function sortFlights(flights: Flight[]) {
    return [...flights]
      .filter(f => {
        const price = cabin === 'business' ? f.priceBusiness : f.priceEconomy;
        return price <= maxPrice && (!directOnly || f.stops === 0);
      })
      .sort((a, b) => {
        if (sort === 'price') return (cabin === 'business' ? a.priceBusiness - b.priceBusiness : a.priceEconomy - b.priceEconomy);
        if (sort === 'duration') return a.durationMinutes - b.durationMinutes;
        return new Date(a.departure).getTime() - new Date(b.departure).getTime();
      });
  }

  function handleSelectOut(flight: Flight) {
    setSelectedOut(flight);
    setSelectedOutbound(flight);
  }

  function handleSelectRet(flight: Flight) {
    setSelectedRet(flight);
    setSelectedReturn(flight);
  }

  function handleContinue() {
    if (!selectedOut) return;
    navigate('/selecionar-assento');
  }

  const sortedOut = sortFlights(outboundFlights);
  const sortedRet = sortFlights(returnFlights);

  const SortButton = ({ k, icon: Icon, label }: { k: SortKey; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => setSort(k)}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        sort === k ? 'bg-primary-50 text-primary-700 border border-primary-200' : 'text-gray-500 hover:bg-gray-100'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search bar */}
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SearchForm compact initialValues={searchParams} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BookingSteps current={0} />

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters sidebar */}
          <aside className={`lg:w-64 flex-shrink-0 ${showFilters ? '' : 'hidden lg:block'}`}>
            <div className="card p-5 sticky top-20">
              <h3 className="font-semibold text-gray-900 mb-4">Filtros</h3>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Preço máximo</label>
                  <input
                    type="range" min={100} max={2000} step={50}
                    value={maxPrice}
                    onChange={e => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-primary-600"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-1">
                    <span>R$ 100</span>
                    <span className="font-semibold text-primary-600">R$ {maxPrice}</span>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={directOnly}
                      onChange={e => setDirectOnly(e.target.checked)}
                      className="w-4 h-4 accent-primary-600"
                    />
                    <span className="text-sm font-medium text-gray-700">Somente voos diretos</span>
                  </label>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Cabine</p>
                  <div className="text-sm font-medium text-primary-600 capitalize">
                    {cabin === 'economy' ? 'Econômica' : 'Executiva'}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">

            {/* No params — invite to search */}
            {!hasParams && (
              <div className="card p-16 text-center">
                <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Plane className="w-8 h-8 text-primary-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Busque seu voo</h2>
                <p className="text-gray-500 max-w-sm mx-auto">
                  Preencha a origem, destino e data no formulário acima para ver os voos disponíveis.
                </p>
              </div>
            )}

            {/* Header — só aparece quando há parâmetros */}
            {hasParams && (
              <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                <div>
                  <h1 className="text-lg font-bold text-gray-900">
                    {origin} → {destination}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {loading
                      ? 'Buscando voos...'
                      : date
                        ? `${sortedOut.length} voo${sortedOut.length !== 1 ? 's' : ''} encontrado${sortedOut.length !== 1 ? 's' : ''} · ${adults} passageiro${adults > 1 ? 's' : ''}`
                        : `${sortedOut.length} voo${sortedOut.length !== 1 ? 's' : ''} nos próximos 14 dias · ${adults} passageiro${adults > 1 ? 's' : ''}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center gap-1.5 btn-secondary text-sm py-2 px-4"
                  >
                    <SlidersHorizontal className="w-4 h-4" /> Filtros
                  </button>
                  <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
                    <span className="text-xs text-gray-400 px-2 hidden sm:block"><ArrowUpDown className="w-3.5 h-3.5 inline" /></span>
                    <SortButton k="price" icon={DollarSign} label="Preço" />
                    <SortButton k="duration" icon={Clock} label="Duração" />
                    <SortButton k="departure" icon={Plane} label="Horário" />
                  </div>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="card p-5 flex items-center gap-3 text-red-600 border-red-100 mb-4">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Loading skeletons */}
            {loading && (
              <div className="space-y-4">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="card p-5 animate-pulse">
                    <div className="flex items-center gap-6">
                      <div className="w-10 h-10 bg-gray-200 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-2/3" />
                        <div className="h-3 bg-gray-200 rounded w-1/3" />
                      </div>
                      <div className="w-24 h-8 bg-gray-200 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Outbound flights */}
            {hasParams && !loading && !error && (
              <>
                {/* ── Mode with date: show header + flat list ── */}
                {date && (
                  <>
                    {isRoundtrip && (
                      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Voo de Ida — {new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                      </h2>
                    )}
                    {sortedOut.length === 0 ? (
                      <div className="card p-10 text-center text-gray-400">
                        <Plane className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p className="font-medium">Nenhum voo encontrado para esta rota e data.</p>
                        <p className="text-sm mt-1">Tente outra data ou deixe o campo de data em branco para ver todos os voos disponíveis.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {sortedOut.map(f => (
                          <FlightCard key={f.id} flight={f} cabin={cabin} onSelect={handleSelectOut} selected={selectedOut?.id === f.id} />
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* ── Mode without date: group by date ── */}
                {!date && (
                  <>
                    {sortedOut.length === 0 ? (
                      <div className="card p-10 text-center text-gray-400">
                        <Plane className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p className="font-medium">Nenhum voo encontrado para esta rota nos próximos 14 dias.</p>
                      </div>
                    ) : (
                      <div className="space-y-8">
                        {Object.entries(groupByDate(sortedOut)).map(([dateKey, flights]) => (
                          <div key={dateKey}>
                            <div className="flex items-center gap-3 mb-3">
                              <Calendar className="w-4 h-4 text-primary-500 shrink-0" />
                              <h2 className="text-sm font-semibold text-gray-700 capitalize">{fmtDateLabel(dateKey)}</h2>
                              <span className="badge bg-gray-100 text-gray-500">{flights.length} {flights.length === 1 ? 'voo' : 'voos'}</span>
                            </div>
                            <div className="space-y-3">
                              {flights.map(f => (
                                <FlightCard key={f.id} flight={f} cabin={cabin} onSelect={handleSelectOut} selected={selectedOut?.id === f.id} />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* Return flights */}
                {isRoundtrip && sortedRet.length > 0 && (
                  <div className="mt-8">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Voo de Volta — {returnDate && new Date(returnDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </h2>
                    <div className="space-y-4">
                      {sortedRet.map(f => (
                        <FlightCard key={f.id} flight={f} cabin={cabin} onSelect={handleSelectRet} selected={selectedRet?.id === f.id} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Continue button */}
                {selectedOut && (
                  <div className="sticky bottom-6 mt-6 animate-slide-up">
                    <div className="card p-4 flex items-center justify-between shadow-lg">
                      <div>
                        <p className="text-sm text-gray-500">Voo selecionado</p>
                        <p className="font-bold text-gray-900">
                          {selectedOut.flightNumber} · {selectedOut.origin} → {selectedOut.destination}
                        </p>
                        <p className="text-primary-600 font-bold text-lg">
                          R$ {(cabin === 'business' ? selectedOut.priceBusiness : selectedOut.priceEconomy).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <button onClick={handleContinue} className="btn-primary">
                        Continuar →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
