import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Plus } from 'lucide-react';
import BookingSteps from '../components/BookingSteps';
import type { Passenger } from '../types';
import { useBookingStore } from '../store/bookingStore';

const MEALS = [
  { value: 'standard', label: 'Padrão' },
  { value: 'vegetarian', label: 'Vegetariana' },
  { value: 'vegan', label: 'Vegana' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'halal', label: 'Halal' },
];

function formatCpf(value: string) {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .slice(0, 14);
}

export default function PassengerDetails() {
  const navigate = useNavigate();
  const { selectedOutbound, searchParams, passengers: storedPax, setPassengers } = useBookingStore();

  const totalPax = (searchParams?.adults || 1) + (searchParams?.children || 0);

  const emptyPax = (): Passenger => ({
    firstName: '', lastName: '', cpf: '', dateOfBirth: '', type: 'adult', meal: 'standard',
  });

  const [paxList, setPaxList] = useState<Passenger[]>(
    storedPax.length === totalPax
      ? storedPax
      : Array.from({ length: totalPax }, (_, i) => storedPax[i] || emptyPax())
  );
  const [contact, setContact] = useState({ email: '', phone: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!selectedOutbound) { navigate('/'); return null; }

  function updatePax(index: number, field: keyof Passenger, value: string) {
    setPaxList(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
    setErrors(prev => { const next = { ...prev }; delete next[`${index}-${field}`]; return next; });
  }

  function validate() {
    const errs: Record<string, string> = {};
    paxList.forEach((p, i) => {
      if (!p.firstName.trim()) errs[`${i}-firstName`] = 'Obrigatório';
      if (!p.lastName.trim()) errs[`${i}-lastName`] = 'Obrigatório';
      if (!p.dateOfBirth) errs[`${i}-dateOfBirth`] = 'Obrigatório';
    });
    if (!contact.email.includes('@')) errs['contact-email'] = 'E-mail inválido';
    if (!contact.phone.trim()) errs['contact-phone'] = 'Obrigatório';
    return errs;
  }

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setPassengers(paxList);
    navigate('/pagamento');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BookingSteps current={2} />

        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>

        <form onSubmit={handleContinue}>
          {/* Passengers */}
          <div className="space-y-4 mb-6">
            {paxList.map((pax, index) => (
              <div key={index} className="card p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Passageiro {index + 1}</h3>
                    <p className="text-xs text-gray-400">
                      {index < (searchParams?.adults || 1) ? 'Adulto' : 'Criança'}
                      {pax.seat ? ` · Assento ${pax.seat}` : ''}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome *</label>
                    <input
                      type="text"
                      className={`input-field ${errors[`${index}-firstName`] ? 'border-red-300 ring-1 ring-red-300' : ''}`}
                      placeholder="Como no documento"
                      value={pax.firstName}
                      onChange={e => updatePax(index, 'firstName', e.target.value)}
                    />
                    {errors[`${index}-firstName`] && <p className="text-red-500 text-xs mt-1">{errors[`${index}-firstName`]}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Sobrenome *</label>
                    <input
                      type="text"
                      className={`input-field ${errors[`${index}-lastName`] ? 'border-red-300 ring-1 ring-red-300' : ''}`}
                      placeholder="Como no documento"
                      value={pax.lastName}
                      onChange={e => updatePax(index, 'lastName', e.target.value)}
                    />
                    {errors[`${index}-lastName`] && <p className="text-red-500 text-xs mt-1">{errors[`${index}-lastName`]}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">CPF</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="000.000.000-00"
                      value={pax.cpf}
                      onChange={e => updatePax(index, 'cpf', formatCpf(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Data de Nascimento *</label>
                    <input
                      type="date"
                      className={`input-field ${errors[`${index}-dateOfBirth`] ? 'border-red-300 ring-1 ring-red-300' : ''}`}
                      value={pax.dateOfBirth}
                      onChange={e => updatePax(index, 'dateOfBirth', e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                    />
                    {errors[`${index}-dateOfBirth`] && <p className="text-red-500 text-xs mt-1">{errors[`${index}-dateOfBirth`]}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Preferência Alimentar</label>
                    <select
                      className="input-field"
                      value={pax.meal}
                      onChange={e => updatePax(index, 'meal', e.target.value)}
                    >
                      {MEALS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Contact info */}
          <div className="card p-6 mb-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Plus className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Dados de Contato</h3>
                <p className="text-xs text-gray-400">Para receber confirmação e atualizações do voo</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">E-mail *</label>
                <input
                  type="email"
                  className={`input-field ${errors['contact-email'] ? 'border-red-300 ring-1 ring-red-300' : ''}`}
                  placeholder="seu@email.com"
                  value={contact.email}
                  onChange={e => { setContact(c => ({ ...c, email: e.target.value })); setErrors(p => ({ ...p, 'contact-email': '' })); }}
                />
                {errors['contact-email'] && <p className="text-red-500 text-xs mt-1">{errors['contact-email']}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefone / WhatsApp *</label>
                <input
                  type="tel"
                  className={`input-field ${errors['contact-phone'] ? 'border-red-300 ring-1 ring-red-300' : ''}`}
                  placeholder="(11) 99999-9999"
                  value={contact.phone}
                  onChange={e => { setContact(c => ({ ...c, phone: e.target.value })); setErrors(p => ({ ...p, 'contact-phone': '' })); }}
                />
                {errors['contact-phone'] && <p className="text-red-500 text-xs mt-1">{errors['contact-phone']}</p>}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
              Voltar
            </button>
            <button type="submit" className="btn-primary flex-1">
              Continuar para Pagamento →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
