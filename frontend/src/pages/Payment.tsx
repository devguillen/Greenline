import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Smartphone, Barcode, Star, Shield, Lock } from 'lucide-react';
import { createBooking } from '../api/client';
import BookingSteps from '../components/BookingSteps';
import { useBookingStore } from '../store/bookingStore';

type Method = 'credit_card' | 'pix' | 'boleto' | 'miles';

function formatPrice(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatCard(v: string) {
  return v.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19);
}

function formatExpiry(v: string) {
  return v.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);
}

export default function Payment() {
  const navigate = useNavigate();
  const { selectedOutbound, searchParams, passengers, user, setLastBooking } = useBookingStore();
  const [method, setMethod] = useState<Method>('credit_card');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [installments, setInstallments] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!selectedOutbound || !searchParams) { navigate('/'); return null; }

  const totalPax = (searchParams.adults || 1) + (searchParams.children || 0);
  const pricePerPax = searchParams.cabin === 'business'
    ? selectedOutbound.priceBusiness
    : selectedOutbound.priceEconomy;
  const subtotal = pricePerPax * totalPax;
  const taxes = Math.round(subtotal * 0.12 * 100) / 100;
  const total = subtotal + taxes;
  const milesTotal = user?.milesBalance || 0;
  const canPayMiles = milesTotal >= Math.ceil(total * 10);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { navigate('/entrar'); return; }
    setLoading(true);
    setError('');
    try {
      const booking = await createBooking({
        flightId: selectedOutbound!.id,
        cabin: searchParams!.cabin,
        passengers,
        paymentMethod: method,
      });
      setLastBooking(booking);
      navigate('/confirmacao');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Erro ao processar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <BookingSteps current={3} />

        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>

        <form onSubmit={handlePay}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Payment form */}
            <div className="lg:col-span-2 space-y-4">
              {/* Method selector */}
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 mb-4">Forma de Pagamento</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {([
                    { k: 'credit_card', icon: CreditCard, label: 'Cartão de\nCrédito' },
                    { k: 'pix', icon: Smartphone, label: 'PIX' },
                    { k: 'boleto', icon: Barcode, label: 'Boleto' },
                    { k: 'miles', icon: Star, label: 'GreenMiles' },
                  ] as const).map(({ k, icon: Icon, label }) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setMethod(k)}
                      disabled={k === 'miles' && !canPayMiles}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all text-sm font-medium
                        ${method === k
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                        }
                        disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-center leading-tight whitespace-pre-line">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Credit card form */}
              {method === 'credit_card' && (
                <div className="card p-5 animate-fade-in">
                  <h3 className="font-semibold text-gray-900 mb-4">Dados do Cartão</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Número do Cartão</label>
                      <div className="relative">
                        <input
                          type="text"
                          className="input-field pr-12"
                          placeholder="0000 0000 0000 0000"
                          value={card.number}
                          onChange={e => setCard(c => ({ ...c, number: formatCard(e.target.value) }))}
                          required
                        />
                        <CreditCard className="absolute right-4 top-3.5 w-5 h-5 text-gray-300" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome no Cartão</label>
                      <input
                        type="text"
                        className="input-field uppercase"
                        placeholder="NOME SOBRENOME"
                        value={card.name}
                        onChange={e => setCard(c => ({ ...c, name: e.target.value.toUpperCase() }))}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Validade</label>
                        <input
                          type="text"
                          className="input-field"
                          placeholder="MM/AA"
                          value={card.expiry}
                          onChange={e => setCard(c => ({ ...c, expiry: formatExpiry(e.target.value) }))}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">CVV</label>
                        <input
                          type="text"
                          className="input-field"
                          placeholder="000"
                          maxLength={4}
                          value={card.cvv}
                          onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Parcelas</label>
                      <select className="input-field" value={installments} onChange={e => setInstallments(Number(e.target.value))}>
                        {[1, 2, 3, 4, 5, 6, 10, 12].map(n => (
                          <option key={n} value={n}>
                            {n}x de {formatPrice(total / n)}{n === 1 ? ' (sem juros)' : n <= 3 ? ' (sem juros)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* PIX */}
              {method === 'pix' && (
                <div className="card p-8 text-center animate-fade-in">
                  <div className="w-40 h-40 bg-gray-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                    <div className="grid grid-cols-3 gap-1">
                      {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className={`w-4 h-4 rounded-sm ${Math.random() > 0.5 ? 'bg-gray-800' : 'bg-gray-100'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900 mb-2">Pague via PIX</p>
                  <p className="text-sm text-gray-500 mb-4">Escaneie o QR Code ou copie a chave PIX abaixo</p>
                  <div className="bg-gray-100 rounded-xl p-3 mb-4 font-mono text-xs text-gray-600 break-all">
                    00020126580014br.gov.bcb.pix0136greenline@greenline.com.br5204000053039865802BR5910GreenLine6009SAO PAULO62140510{Date.now()}6304ABCD
                  </div>
                  <button type="button" className="btn-secondary text-sm py-2 w-full">
                    Copiar Chave PIX
                  </button>
                  <p className="text-xs text-gray-400 mt-3">Após o pagamento, sua reserva será confirmada em instantes.</p>
                </div>
              )}

              {/* Boleto */}
              {method === 'boleto' && (
                <div className="card p-6 animate-fade-in">
                  <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl border border-amber-200 mb-4">
                    <Barcode className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    <p className="text-sm text-amber-700">
                      O boleto expira em 2 dias úteis. Após o pagamento, a confirmação ocorre em até 3 dias.
                    </p>
                  </div>
                  <p className="text-sm text-gray-500">O boleto bancário será gerado após confirmar o pedido.</p>
                </div>
              )}

              {/* Miles */}
              {method === 'miles' && (
                <div className="card p-6 animate-fade-in">
                  <div className="flex items-center justify-between p-4 bg-primary-50 rounded-xl border border-primary-200 mb-4">
                    <div>
                      <p className="text-sm font-medium text-primary-700">Seu saldo de milhas</p>
                      <p className="text-2xl font-bold text-primary-600">{milesTotal.toLocaleString('pt-BR')}</p>
                    </div>
                    <Star className="w-10 h-10 text-primary-400" />
                  </div>
                  <p className="text-sm text-gray-600">
                    Equivalente a aproximadamente {formatPrice(milesTotal / 10)}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Taxa de conversão: 10 milhas = R$ 1,00
                  </p>
                </div>
              )}

              {/* Security badges */}
              <div className="flex items-center justify-center gap-6 py-3">
                {[
                  { icon: Shield, label: 'Pagamento Seguro' },
                  { icon: Lock, label: 'SSL Criptografado' },
                  { icon: CreditCard, label: 'PCI Compliant' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </div>
                ))}
              </div>
            </div>

            {/* Order summary */}
            <div className="space-y-4">
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 mb-4">Resumo da Compra</h3>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-xs text-gray-500 mb-1">Voo</p>
                  <p className="font-bold text-gray-900">
                    {selectedOutbound.origin} → {selectedOutbound.destination}
                  </p>
                  <p className="text-sm text-gray-600">
                    {new Date(selectedOutbound.departure).toLocaleDateString('pt-BR', {
                      weekday: 'short', day: 'numeric', month: 'short'
                    })}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {selectedOutbound.flightNumber} · {searchParams.cabin === 'economy' ? 'Econômica' : 'Executiva'}
                  </p>
                </div>

                <div className="space-y-2.5 text-sm border-t border-gray-100 pt-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      {totalPax}x passageiro{totalPax > 1 ? 's' : ''} ({formatPrice(pricePerPax)})
                    </span>
                    <span className="font-medium">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Taxas e encargos</span>
                    <span className="font-medium">{formatPrice(taxes)}</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-100 pt-2.5">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="font-bold text-primary-600 text-lg">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-primary-50 rounded-xl text-sm text-primary-700">
                  <Star className="w-3.5 h-3.5 inline mr-1" />
                  Você vai ganhar <strong>{Math.floor(total * 0.08).toLocaleString('pt-BR')} milhas</strong> nesta compra!
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                  {error}
                </div>
              )}

              {!user && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
                  Você precisa estar logado para finalizar a compra.
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-4 text-base relative"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processando...
                  </span>
                ) : (
                  `Pagar ${formatPrice(total)}`
                )}
              </button>
              <p className="text-xs text-gray-400 text-center">
                Ao confirmar, você aceita os Termos de Uso e a Política de Privacidade da GreenLine.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
