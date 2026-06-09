import { Plane, Clock, Wifi, Luggage, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import type { Flight } from '../types';

interface Props {
  flight: Flight;
  cabin: 'economy' | 'business';
  onSelect: (flight: Flight) => void;
  selected?: boolean;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h${m > 0 ? ` ${m}min` : ''}`;
}

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function FlightCard({ flight, cabin, onSelect, selected = false }: Props) {
  const [expanded, setExpanded] = useState(false);
  const price = cabin === 'business' ? flight.priceBusiness : flight.priceEconomy;
  const available = cabin === 'business' ? flight.availableBusiness : flight.availableEconomy;
  const isLowStock = available <= 5;

  return (
    <div className={`card transition-all duration-200 hover:shadow-md ${selected ? 'ring-2 ring-primary-500 shadow-md' : ''}`}>
      <div className="p-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Flight info */}
          <div className="flex items-center gap-6 flex-1 min-w-0">
            {/* Airline */}
            <div className="flex flex-col items-center w-16 flex-shrink-0">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center mb-1">
                <Plane className="w-5 h-5 text-white -rotate-45" />
              </div>
              <span className="text-xs text-gray-400 font-medium">GreenLine</span>
            </div>

            {/* Times */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{formatTime(flight.departure)}</p>
                <p className="text-sm font-semibold text-gray-600">{flight.origin}</p>
              </div>

              <div className="flex-1 flex flex-col items-center gap-1 min-w-[80px]">
                <span className="text-xs text-gray-400">{formatDuration(flight.durationMinutes)}</span>
                <div className="w-full flex items-center gap-1">
                  <div className="h-px flex-1 bg-gray-200" />
                  <Plane className="w-3.5 h-3.5 text-primary-500 -rotate-45" />
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
                <span className="text-xs text-gray-400">
                  {flight.stops === 0 ? 'Direto' : `${flight.stops} parada${flight.stops > 1 ? 's' : ''}`}
                </span>
              </div>

              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{formatTime(flight.arrival)}</p>
                <p className="text-sm font-semibold text-gray-600">{flight.destination}</p>
              </div>
            </div>
          </div>

          {/* Price & CTA */}
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <div className="text-right">
              <p className="text-xs text-gray-400">a partir de</p>
              <p className="text-2xl font-bold text-primary-600">{formatPrice(price)}</p>
              <p className="text-xs text-gray-400">por passageiro</p>
            </div>
            {isLowStock && (
              <span className="badge bg-red-50 text-red-600">
                Últimas {available} vagas!
              </span>
            )}
            <button
              onClick={() => onSelect(flight)}
              className={selected ? 'btn-secondary text-sm py-2 px-5' : 'btn-primary text-sm py-2 px-5'}
            >
              {selected ? 'Selecionado ✓' : 'Selecionar'}
            </button>
          </div>
        </div>

        {/* Quick features */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <Luggage className="w-3.5 h-3.5 text-primary-500" />
            {flight.baggageKg}kg incluso
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <Wifi className="w-3.5 h-3.5 text-primary-500" />
            Wi-Fi a bordo
          </span>
          <span className="text-xs text-gray-500">{flight.aircraft}</span>
          <span className="text-xs font-medium text-primary-600">{flight.flightNumber}</span>
          <button
            onClick={() => setExpanded(!expanded)}
            className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600 transition-colors"
          >
            Detalhes {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Expanded details */}
        {expanded && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-in">
            <div>
              <p className="text-xs text-gray-400 mb-1">Partida</p>
              <p className="text-sm font-medium text-gray-900">{new Date(flight.departure).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Chegada</p>
              <p className="text-sm font-medium text-gray-900">{new Date(flight.arrival).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Cabine</p>
              <p className="text-sm font-medium text-gray-900 capitalize">{cabin === 'economy' ? 'Econômica' : 'Executiva'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Milhas a ganhar</p>
              <p className="text-sm font-medium text-primary-600">{Math.floor(price * 0.08).toLocaleString('pt-BR')} pts</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
