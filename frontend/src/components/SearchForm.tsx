import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Search, ArrowLeftRight, ChevronDown, Plus, Minus } from 'lucide-react';
import { searchAirports } from '../api/client';
import type { Airport, SearchParams } from '../types';
import { useBookingStore } from '../store/bookingStore';

interface Props {
  compact?: boolean;
  initialValues?: SearchParams | null;
}

export default function SearchForm({ compact = false, initialValues }: Props) {
  const navigate = useNavigate();
  const { setSearchParams } = useBookingStore();

  const [tripType, setTripType] = useState<'roundtrip' | 'oneway'>('roundtrip');
  const [origin, setOrigin] = useState(initialValues?.origin || '');
  const [destination, setDestination] = useState(initialValues?.destination || '');
  const [originLabel, setOriginLabel] = useState('');
  const [destLabel, setDestLabel] = useState('');
  const [date, setDate] = useState(initialValues?.date || '');
  const [returnDate, setReturnDate] = useState(initialValues?.returnDate || '');
  const [adults, setAdults] = useState(initialValues?.adults || 1);
  const [children, setChildren] = useState(initialValues?.children || 0);
  const [infants, setInfants] = useState(initialValues?.infants || 0);
  const [cabin, setCabin] = useState<'economy' | 'business'>(initialValues?.cabin || 'economy');
  const [showPassengers, setShowPassengers] = useState(false);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [showOriginList, setShowOriginList] = useState(false);
  const [showDestList, setShowDestList] = useState(false);
  const passRef = useRef<HTMLDivElement>(null);

  const totalPax = adults + children + infants;
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (passRef.current && !passRef.current.contains(e.target as Node)) {
        setShowPassengers(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  async function handleAirportSearch(q: string, type: 'origin' | 'dest') {
    if (type === 'origin') { setOrigin(q); setOriginLabel(q); }
    else { setDestination(q); setDestLabel(q); }
    if (q.length < 2) { setAirports([]); return; }
    const results = await searchAirports(q);
    setAirports(results);
    if (type === 'origin') setShowOriginList(true);
    else setShowDestList(true);
  }

  function selectAirport(a: Airport, type: 'origin' | 'dest') {
    if (type === 'origin') {
      setOrigin(a.iata);
      setOriginLabel(`${a.city} (${a.iata})`);
      setShowOriginList(false);
    } else {
      setDestination(a.iata);
      setDestLabel(`${a.city} (${a.iata})`);
      setShowDestList(false);
    }
    setAirports([]);
  }

  function swapAirports() {
    const tc = origin; const tl = originLabel;
    setOrigin(destination); setOriginLabel(destLabel);
    setDestination(tc); setDestLabel(tl);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!origin || !destination) return;
    const params: SearchParams = {
      origin, destination, date,
      returnDate: tripType === 'roundtrip' ? returnDate : undefined,
      adults, children, infants, cabin,
    };
    setSearchParams(params);
    navigate(`/buscar?origin=${origin}&destination=${destination}&date=${date}${returnDate ? `&returnDate=${returnDate}` : ''}&adults=${adults}&children=${children}&infants=${infants}&cabin=${cabin}`);
  }

  const isDark = !compact;

  const labelClass = `text-xs font-semibold uppercase tracking-wider mb-1.5 block ${isDark ? 'text-white/60' : 'text-gray-500'}`;
  const inputBase = `w-full rounded-xl px-4 py-3 text-sm transition-all duration-150 focus:outline-none focus:ring-2`;
  const inputClass = isDark
    ? `${inputBase} bg-white/10 border border-white/20 text-white placeholder-white/50 focus:ring-white/40 focus:bg-white/15`
    : `${inputBase} bg-white border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-primary-500 focus:border-transparent shadow-sm`;

  // Grid columns: origin | destination | ida | [volta] | passengers
  // On hero (non-compact): 5 cols for roundtrip, 4 cols for oneway
  // Compact: same but different sizing
  const colCount = tripType === 'roundtrip' ? 5 : 4;
  const gridClass = compact
    ? `grid gap-3 grid-cols-2 ${colCount === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`
    : `grid gap-3 grid-cols-2 md:grid-cols-${colCount === 5 ? '3' : '2'} lg:grid-cols-${colCount}`;

  return (
    <form onSubmit={handleSearch} className={compact ? '' : 'animate-slide-up'}>
      {/* Trip type tabs */}
      {!compact && (
        <div className="flex gap-2 mb-4">
          {(['roundtrip', 'oneway'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTripType(type)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                tripType === type
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {type === 'roundtrip' ? 'Ida e Volta' : 'Somente Ida'}
            </button>
          ))}
        </div>
      )}

      <div className={compact
        ? 'bg-white rounded-2xl p-4 shadow-sm border border-gray-100'
        : 'bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20'
      }>
        <div className={gridClass}>

          {/* ORIGIN */}
          <div className="relative col-span-1">
            <label className={labelClass}>
              <MapPin className="inline w-3 h-3 mr-1 opacity-70" />Origem
            </label>
            <input
              type="text"
              className={inputClass}
              placeholder="Cidade ou aeroporto"
              value={originLabel}
              onChange={(e) => handleAirportSearch(e.target.value, 'origin')}
              onFocus={() => airports.length > 0 && setShowOriginList(true)}
              required
            />
            {showOriginList && airports.length > 0 && (
              <AirportDropdown airports={airports} onSelect={(a) => selectAirport(a, 'origin')} />
            )}
          </div>

          {/* DESTINATION */}
          <div className="relative col-span-1">
            <label className={labelClass}>
              <MapPin className="inline w-3 h-3 mr-1 opacity-70" />Destino
            </label>
            <div className="relative">
              <input
                type="text"
                className={inputClass}
                placeholder="Cidade ou aeroporto"
                value={destLabel}
                onChange={(e) => handleAirportSearch(e.target.value, 'dest')}
                onFocus={() => airports.length > 0 && setShowDestList(true)}
                required
              />
              {/* Swap button — overlaid at right edge on large screens */}
              <button
                type="button"
                onClick={swapAirports}
                title="Inverter origem e destino"
                className={`absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full shadow-md hidden lg:flex items-center justify-center transition-transform hover:scale-110 ${
                  isDark ? 'bg-white/90' : 'bg-white border border-gray-200'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-gray-600" />
              </button>
            </div>
            {showDestList && airports.length > 0 && (
              <AirportDropdown airports={airports} onSelect={(a) => selectAirport(a, 'dest')} />
            )}
          </div>

          {/* DATE IDA */}
          <div className="col-span-1">
            <label className={labelClass}>
              <Calendar className="inline w-3 h-3 mr-1 opacity-70" />Ida
            </label>
            <input
              type="date"
              className={inputClass}
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* DATE VOLTA — only for roundtrip */}
          {tripType === 'roundtrip' && (
            <div className="col-span-1">
              <label className={labelClass}>
                <Calendar className="inline w-3 h-3 mr-1 opacity-70" />Volta
              </label>
              <input
                type="date"
                className={inputClass}
                min={date || today}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </div>
          )}

          {/* PASSENGERS & CABIN */}
          <div className="relative col-span-1" ref={passRef}>
            <label className={labelClass}>
              <Users className="inline w-3 h-3 mr-1 opacity-70" />Passageiros
            </label>
            <button
              type="button"
              onClick={() => setShowPassengers(!showPassengers)}
              className={`${inputClass} text-left flex items-center justify-between`}
            >
              <span className="truncate">
                {totalPax} {totalPax === 1 ? 'passageiro' : 'passageiros'} · {cabin === 'economy' ? 'Econômica' : 'Executiva'}
              </span>
              <ChevronDown className={`w-4 h-4 shrink-0 ml-1 transition-transform ${showPassengers ? 'rotate-180' : ''}`} />
            </button>
            {showPassengers && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-30 min-w-[260px]">
                {[
                  { label: 'Adultos', sub: '12+ anos', val: adults, set: setAdults, min: 1 },
                  { label: 'Crianças', sub: '2–11 anos', val: children, set: setChildren, min: 0 },
                  { label: 'Bebês', sub: 'Até 2 anos', val: infants, set: setInfants, min: 0 },
                ].map(({ label, sub, val, set, min }) => (
                  <div key={label} className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{label}</p>
                      <p className="text-xs text-gray-400">{sub}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="button"
                        onClick={() => set(Math.max(min, val - 1))}
                        disabled={val <= min}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-primary-500 hover:text-primary-600 transition-colors disabled:opacity-30">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center text-sm font-semibold">{val}</span>
                      <button type="button"
                        onClick={() => set(val + 1)}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-primary-500 hover:text-primary-600 transition-colors">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(['economy', 'business'] as const).map((c) => (
                    <button key={c} type="button" onClick={() => setCabin(c)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        cabin === c ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {c === 'economy' ? 'Econômica' : 'Executiva'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search button */}
        <div className="mt-4 flex justify-end">
          <button type="submit" className="btn-primary flex items-center gap-2 px-8 py-3">
            <Search className="w-4 h-4" />
            Buscar Voos
          </button>
        </div>
      </div>
    </form>
  );
}

function AirportDropdown({ airports, onSelect }: { airports: Airport[]; onSelect: (a: Airport) => void }) {
  return (
    <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 z-20 max-h-52 overflow-y-auto">
      {airports.map((a) => (
        <button
          key={a.iata}
          type="button"
          onClick={() => onSelect(a)}
          className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors"
        >
          <div className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-primary-700">{a.iata}</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{a.city} <span className="text-gray-400 font-normal">({a.iata})</span></p>
            <p className="text-xs text-gray-500 truncate">{a.name}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
