import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, CreditCard, Shield, Award,
  Edit3, Save, X, LogOut, Ticket, ChevronRight, CheckCircle,
  Star, Calendar, Lock,
} from 'lucide-react';
import { useBookingStore } from '../store/bookingStore';

const TIER_CONFIG = {
  standard: { label: 'Standard',  color: 'text-gray-500',   bg: 'bg-gray-100',   border: 'border-gray-200',   next: 'Prata',   ptsTier: 7500  },
  silver:   { label: 'Prata',     color: 'text-gray-600',   bg: 'bg-gray-100',   border: 'border-gray-300',   next: 'Ouro',    ptsTier: 25000 },
  gold:     { label: 'Ouro',      color: 'text-amber-600',  bg: 'bg-amber-50',   border: 'border-amber-200',  next: 'Diamante',ptsTier: 50000 },
  platinum: { label: 'Diamante',  color: 'text-primary-600',bg: 'bg-primary-50', border: 'border-primary-200',next: null,      ptsTier: 0     },
};

function maskCPF(cpf?: string) {
  if (!cpf) return '—';
  const c = cpf.replace(/\D/g,'');
  return `***.${c.slice(3,6)}.${c.slice(6,9)}-**`;
}

function fmtDate(iso?: string) {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('pt-BR');
}

function formatPhone(p?: string) {
  if (!p) return '—';
  const d = p.replace(/\D/g,'');
  return d.length === 11
    ? `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`
    : d.length === 10
    ? `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`
    : d;
}

interface SectionProps { title: string; children: React.ReactNode }
function Section({ title, children }: SectionProps) {
  return (
    <div className="card p-6">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-5 pb-3 border-b border-gray-100">{title}</h3>
      {children}
    </div>
  );
}

interface InfoRowProps { label: string; value?: string; icon?: React.ReactNode; masked?: boolean }
function InfoRow({ label, value, icon }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
      <div className="flex items-center gap-2.5 text-gray-500">
        {icon && <span className="w-4 h-4 shrink-0">{icon}</span>}
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-sm font-medium text-gray-900 text-right max-w-[55%] truncate">{value || '—'}</span>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useBookingStore();
  const [activeTab, setActiveTab] = useState<'perfil' | 'milhas' | 'seguranca'>('perfil');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (!user) {
    navigate('/entrar');
    return null;
  }

  const tier = TIER_CONFIG[user.tierLevel] || TIER_CONFIG.standard;
  const milesProgress = tier.ptsTier > 0 ? Math.min(100, (user.milesBalance / tier.ptsTier) * 100) : 100;
  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase();
  const fullName = `${user.firstName} ${user.lastName}`;

  const address = user.address;
  const addressLine = address?.street
    ? `${address.street}${address.streetNumber ? ', '+address.streetNumber : ''}${address.complement ? ' '+address.complement : ''}`
    : undefined;
  const cityStateLine = address?.city
    ? `${address.city}${address.state ? ' – '+address.state : ''}${address.cep ? ', CEP '+address.cep.replace(/(\d{5})(\d{3})/,'$1-$2') : ''}`
    : undefined;

  function handleLogout() {
    logout();
    navigate('/');
  }

  const TABS = [
    { id: 'perfil',    label: 'Meus Dados',  Icon: User    },
    { id: 'milhas',    label: 'GreenMiles',  Icon: Award   },
    { id: 'seguranca', label: 'Segurança',   Icon: Shield  },
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header / Hero */}
      <div className="bg-gray-950 pt-8 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="text-gray-400 hover:text-white text-sm transition-colors">
              ← Início
            </Link>
            <button onClick={() => setShowLogoutConfirm(true)} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm transition-colors">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
            <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shrink-0">
              <span className="text-white text-2xl font-bold">{initials}</span>
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-2xl font-bold text-white">{fullName}</h1>
              <p className="text-gray-400 text-sm mt-0.5">{user.email}</p>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${tier.color} ${tier.bg} ${tier.border}`}>
                  <Star className="w-3 h-3" />
                  {tier.label}
                </span>
                <span className="text-xs text-gray-500">
                  Membro desde {new Date(user.createdAt).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'GreenMiles',   value: user.milesBalance.toLocaleString('pt-BR'), sub: 'saldo atual',   icon: <Award className="w-5 h-5 text-primary-600" />, bg: 'bg-primary-50 border-primary-200' },
            { label: 'Categoria',    value: tier.label,                                  sub: 'nível atual',   icon: <Star className="w-5 h-5 text-amber-500" />,   bg: 'bg-amber-50 border-amber-200'   },
            { label: 'Viagens',      value: '—',                                         sub: 'no histórico',  icon: <Ticket className="w-5 h-5 text-blue-500" />,  bg: 'bg-blue-50 border-blue-200'     },
          ].map(({ label, value, sub, icon, bg }) => (
            <div key={label} className={`card p-4 border ${bg}`}>
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-medium text-gray-500">{label}</span>
                <div className="w-9 h-9 bg-white rounded-xl shadow-sm flex items-center justify-center">{icon}</div>
              </div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-100 p-1 mb-6 shadow-sm">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* ===== TAB: PERFIL ===== */}
        {activeTab === 'perfil' && (
          <div className="space-y-5 animate-fade-in">
            <Section title="Dados Pessoais">
              <InfoRow label="Nome completo" value={fullName} icon={<User className="w-4 h-4" />} />
              <InfoRow label="Data de nascimento" value={fmtDate(user.dateOfBirth)} icon={<Calendar className="w-4 h-4" />} />
              <InfoRow label="Sexo" value={user.gender === 'M' ? 'Masculino' : user.gender === 'F' ? 'Feminino' : user.gender ? 'Outro' : undefined} icon={<User className="w-4 h-4" />} />
              <InfoRow label="Nacionalidade" value={user.nationality} icon={<MapPin className="w-4 h-4" />} />
              <InfoRow label="Nome da mãe" value={user.motherName} icon={<User className="w-4 h-4" />} />
              {user.fatherName && <InfoRow label="Nome do pai" value={user.fatherName} icon={<User className="w-4 h-4" />} />}
            </Section>

            <Section title="Documentos">
              <InfoRow label="CPF" value={maskCPF(user.cpf)} icon={<CreditCard className="w-4 h-4" />} />
              {user.rg && <InfoRow label="RG" value={`${user.rg}${user.rgExpeditor ? ' – '+user.rgExpeditor : ''}`} icon={<CreditCard className="w-4 h-4" />} />}
            </Section>

            <Section title="Contato">
              <InfoRow label="E-mail" value={user.email} icon={<Mail className="w-4 h-4" />} />
              <InfoRow label="Celular" value={formatPhone(user.phone)} icon={<Phone className="w-4 h-4" />} />
              {user.phoneAlt && <InfoRow label="Telefone fixo" value={formatPhone(user.phoneAlt)} icon={<Phone className="w-4 h-4" />} />}
            </Section>

            {address && (address.street || address.city) && (
              <Section title="Endereço">
                {addressLine && <InfoRow label="Logradouro" value={addressLine} icon={<MapPin className="w-4 h-4" />} />}
                {address.neighborhood && <InfoRow label="Bairro" value={address.neighborhood} />}
                {cityStateLine && <InfoRow label="Cidade / Estado / CEP" value={cityStateLine} />}
              </Section>
            )}

            <div className="card p-5 border border-amber-200 bg-amber-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Edit3 className="w-4 h-4 text-amber-600 shrink-0" />
                <p className="text-sm text-amber-700">
                  Para alterar dados cadastrais, entre em contato com a Central de Atendimento.
                </p>
              </div>
              <a href="tel:08009999999" className="shrink-0 ml-4 text-sm font-semibold text-amber-700 hover:text-amber-800">
                0800 999-9999
              </a>
            </div>

            <div className="card p-4 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <Ticket className="w-5 h-5 text-primary-600" />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Minhas Reservas</p>
                  <p className="text-xs text-gray-500">Ver histórico de passagens</p>
                </div>
              </div>
              <Link to="/minhas-viagens" className="flex items-center gap-1 text-primary-600 text-sm font-medium">
                Ver todas <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* ===== TAB: GREENMILES ===== */}
        {activeTab === 'milhas' && (
          <div className="space-y-5 animate-fade-in">
            <Section title="Seu Saldo">
              <div className="text-center py-4">
                <p className="text-5xl font-extrabold text-primary-600 mb-1">
                  {user.milesBalance.toLocaleString('pt-BR')}
                </p>
                <p className="text-gray-500 text-sm">GreenMiles disponíveis</p>
                <p className="text-xs text-gray-400 mt-1">
                  Equivalente a aprox. {(user.milesBalance / 10).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
              </div>
            </Section>

            <Section title={`Categoria ${tier.label}`}>
              <div className={`flex items-center gap-3 p-4 rounded-xl border ${tier.bg} ${tier.border} mb-4`}>
                <Award className={`w-8 h-8 ${tier.color}`} />
                <div>
                  <p className={`font-bold ${tier.color}`}>{tier.label}</p>
                  <p className="text-xs text-gray-500">
                    {tier.ptsTier > 0
                      ? `${user.milesBalance.toLocaleString('pt-BR')} / ${tier.ptsTier.toLocaleString('pt-BR')} pts para ${tier.next}`
                      : 'Categoria máxima atingida'}
                  </p>
                </div>
              </div>
              {tier.ptsTier > 0 && (
                <div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full transition-all duration-1000"
                      style={{ width: `${milesProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 text-right">{Math.round(milesProgress)}% para {tier.next}</p>
                </div>
              )}
            </Section>

            <Section title="Benefícios da Categoria">
              <div className="space-y-3">
                {[
                  { tier: 'Standard',  pts: '0',      benefits: ['Acumule milhas em todos os voos', 'Check-in online gratuito', 'Acesso ao app GreenLine'] },
                  { tier: 'Prata',     pts: '7.500',  benefits: ['Embarque prioritário', '1 bagagem extra incluída', 'Alteração gratuita 1×/ano'] },
                  { tier: 'Ouro',      pts: '25.000', benefits: ['Acesso à Sala VIP GreenLine', 'Upgrade de cabine sujeito a disponibilidade', 'Milhas não expiram'] },
                  { tier: 'Diamante',  pts: '50.000', benefits: ['Todos os benefícios Ouro', 'Acompanhante na Sala VIP', 'Assistência dedicada 24h'] },
                ].map(({ tier: t, pts, benefits }) => {
                  const isCurrent = tier.label === t;
                  return (
                    <div key={t} className={`p-4 rounded-xl border transition-all ${isCurrent ? 'border-primary-300 bg-primary-50' : 'border-gray-100'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Star className={`w-4 h-4 ${isCurrent ? 'text-primary-600' : 'text-gray-300'}`} />
                          <span className={`text-sm font-bold ${isCurrent ? 'text-primary-700' : 'text-gray-600'}`}>{t}</span>
                          {isCurrent && <span className="badge bg-primary-600 text-white text-xs">Seu nível</span>}
                        </div>
                        <span className="text-xs text-gray-400">{pts} pts/ano</span>
                      </div>
                      <ul className="space-y-1">
                        {benefits.map(b => (
                          <li key={b} className="flex items-center gap-2 text-xs text-gray-500">
                            <CheckCircle className={`w-3 h-3 shrink-0 ${isCurrent ? 'text-primary-500' : 'text-gray-300'}`} />
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </Section>
          </div>
        )}

        {/* ===== TAB: SEGURANÇA ===== */}
        {activeTab === 'seguranca' && (
          <div className="space-y-5 animate-fade-in">
            <Section title="Acesso à Conta">
              <InfoRow label="E-mail de acesso" value={user.email} icon={<Mail className="w-4 h-4" />} />
              <InfoRow label="Senha" value="••••••••" icon={<Lock className="w-4 h-4" />} />

              <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm text-gray-600 mb-3">
                  Para alterar sua senha, confirme seu e-mail e siga as instruções enviadas.
                </p>
                <button className="btn-secondary text-sm py-2.5 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Enviar link para alterar senha
                </button>
              </div>
            </Section>

            <Section title="Privacidade e Dados">
              {[
                { title: 'Histórico de acessos',    desc: 'Visualize os últimos acessos à sua conta' },
                { title: 'Dispositivos conectados', desc: 'Gerencie onde sua conta está ativa' },
                { title: 'Exportar meus dados',     desc: 'Baixe uma cópia de todos os seus dados (LGPD)' },
              ].map(({ title, desc }) => (
                <div key={title} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </div>
              ))}
            </Section>

            <div className="card p-5 border border-red-100">
              <h3 className="text-sm font-semibold text-red-600 mb-3">Zona de Risco</h3>
              <p className="text-sm text-gray-500 mb-4">
                O encerramento da conta é permanente e removerá todos os seus dados, milhas e histórico de reservas.
              </p>
              <button className="text-sm text-red-500 hover:text-red-600 font-medium transition-colors">
                Solicitar encerramento de conta
              </button>
            </div>
          </div>
        )}

        <div className="h-10" />
      </div>

      {/* Logout confirm modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-scale-in">
            <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <LogOut className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Sair da conta</h3>
            <p className="text-sm text-gray-500 text-center mb-6">Tem certeza que deseja sair da sua conta GreenLine?</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="btn-secondary flex-1 py-3 text-sm">
                <X className="w-4 h-4 inline mr-1" />Cancelar
              </button>
              <button onClick={handleLogout} className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2">
                <Save className="w-4 h-4" />Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
