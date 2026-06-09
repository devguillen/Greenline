import { Check } from 'lucide-react';

const STEPS = ['Voo', 'Assento', 'Passageiros', 'Pagamento', 'Confirmação'];

interface Props {
  current: number;
}

export default function BookingSteps({ current }: Props) {
  return (
    <div className="flex items-center justify-center py-6">
      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
                done    ? 'bg-primary-600 text-white' :
                active  ? 'bg-primary-600 text-white ring-4 ring-primary-100' :
                          'bg-gray-100 text-gray-400'
              }`}>
                {done ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs font-medium whitespace-nowrap hidden sm:block ${
                active ? 'text-primary-600' : done ? 'text-gray-600' : 'text-gray-400'
              }`}>
                {step}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-12 sm:w-20 h-0.5 mx-1 sm:mx-2 mb-5 ${i < current ? 'bg-primary-600' : 'bg-gray-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
