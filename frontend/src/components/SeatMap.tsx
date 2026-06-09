import type { Seat } from '../types';

interface Props {
  seats: Seat[];
  selectedSeats: string[];
  onToggle: (seatNumber: string) => void;
  maxSelectable: number;
}

export default function SeatMap({ seats, selectedSeats, onToggle, maxSelectable }: Props) {
  const businessSeats = seats.filter(s => s.class === 'business');
  const economySeats = seats.filter(s => s.class === 'economy');

  function getSeatClass(seat: Seat) {
    if (seat.isOccupied) return 'seat seat-occupied';
    if (selectedSeats.includes(seat.seatNumber)) return 'seat seat-selected';
    if (seat.class === 'business') return 'seat seat-business';
    if (seat.isExtraLegroom) return 'seat seat-extra';
    return 'seat seat-available';
  }

  function handleClick(seat: Seat) {
    if (seat.isOccupied) return;
    if (!selectedSeats.includes(seat.seatNumber) && selectedSeats.length >= maxSelectable) return;
    onToggle(seat.seatNumber);
  }

  function groupByRow(seatList: Seat[]) {
    const rows = new Map<number, Seat[]>();
    for (const seat of seatList) {
      if (!rows.has(seat.row)) rows.set(seat.row, []);
      rows.get(seat.row)!.push(seat);
    }
    return Array.from(rows.entries()).sort((a, b) => a[0] - b[0]);
  }

  function SeatRow({ row, rowSeats }: { row: number; rowSeats: Seat[] }) {
    const left = rowSeats.filter(s => ['A', 'B', 'C'].includes(s.column)).sort((a, b) => a.column.localeCompare(b.column));
    const right = rowSeats.filter(s => ['D', 'E', 'F'].includes(s.column)).sort((a, b) => a.column.localeCompare(b.column));

    return (
      <div className="flex items-center gap-2 my-0.5">
        <div className="w-6 text-right text-xs text-gray-400 font-mono flex-shrink-0">{row}</div>
        <div className="flex gap-1">
          {left.map(seat => (
            <button
              key={seat.seatNumber}
              type="button"
              title={`${seat.seatNumber}${seat.isExtraLegroom ? ' (Mais espaço)' : ''}${seat.isWindow ? ' (Janela)' : seat.isAisle ? ' (Corredor)' : ''}${seat.isOccupied ? ' - Ocupado' : ''}`}
              className={getSeatClass(seat)}
              onClick={() => handleClick(seat)}
            >
              {seat.column}
            </button>
          ))}
        </div>
        {/* Aisle */}
        <div className="w-5 flex-shrink-0" />
        <div className="flex gap-1">
          {right.map(seat => (
            <button
              key={seat.seatNumber}
              type="button"
              title={`${seat.seatNumber}${seat.isExtraLegroom ? ' (Mais espaço)' : ''}${seat.isWindow ? ' (Janela)' : seat.isAisle ? ' (Corredor)' : ''}${seat.isOccupied ? ' - Ocupado' : ''}`}
              className={getSeatClass(seat)}
              onClick={() => handleClick(seat)}
            >
              {seat.column}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="select-none">
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-6 justify-center">
        {[
          { cls: 'seat seat-available w-6 h-6', label: 'Disponível' },
          { cls: 'seat seat-selected w-6 h-6', label: 'Selecionado' },
          { cls: 'seat seat-occupied w-6 h-6', label: 'Ocupado' },
          { cls: 'seat seat-business w-6 h-6', label: 'Executiva' },
          { cls: 'seat seat-extra w-6 h-6', label: 'Mais espaço (+R$79)' },
        ].map(({ cls, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={cls} />
            <span className="text-xs text-gray-500">{label}</span>
          </div>
        ))}
      </div>

      {/* Aircraft nose */}
      <div className="flex justify-center mb-2">
        <div className="w-16 h-8 bg-gray-200 rounded-t-full flex items-center justify-center">
          <span className="text-xs text-gray-500 font-medium">Frente</span>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="inline-block bg-gray-50 rounded-2xl p-4 border border-gray-200">
          {/* Column headers */}
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6" />
            <div className="flex gap-1">
              {['A', 'B', 'C'].map(c => (
                <div key={c} className="w-8 text-center text-xs font-semibold text-gray-400">{c}</div>
              ))}
            </div>
            <div className="w-5" />
            <div className="flex gap-1">
              {['D', 'E', 'F'].map(c => (
                <div key={c} className="w-8 text-center text-xs font-semibold text-gray-400">{c}</div>
              ))}
            </div>
          </div>

          {/* Business section */}
          {businessSeats.length > 0 && (
            <>
              <div className="text-center text-xs font-semibold text-amber-600 bg-amber-50 rounded-lg py-1.5 mb-2 mx-2">
                ✦ EXECUTIVA
              </div>
              {groupByRow(businessSeats).map(([row, rowSeats]) => (
                <SeatRow key={row} row={row} rowSeats={rowSeats} />
              ))}
              <div className="border-b-2 border-dashed border-gray-300 my-3 mx-2" />
            </>
          )}

          {/* Economy section */}
          <div className="text-center text-xs font-semibold text-gray-500 bg-gray-100 rounded-lg py-1.5 mb-2 mx-2">
            ECONÔMICA
          </div>
          {groupByRow(economySeats).map(([row, rowSeats]) => (
            <SeatRow key={row} row={row} rowSeats={rowSeats} />
          ))}
        </div>
      </div>

      {/* Selected summary */}
      {selectedSeats.length > 0 && (
        <div className="mt-4 p-3 bg-primary-50 rounded-xl border border-primary-100 text-center">
          <p className="text-sm text-primary-700 font-medium">
            Assentos selecionados: {selectedSeats.join(', ')}
          </p>
          <p className="text-xs text-primary-500 mt-0.5">
            {maxSelectable - selectedSeats.length} restante{maxSelectable - selectedSeats.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
}
