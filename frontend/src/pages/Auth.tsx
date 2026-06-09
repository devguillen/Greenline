import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Plane, Mail, Lock, User, Phone, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';
import { login, register } from '../api/client';
import { useBookingStore } from '../store/bookingStore';

interface Props {
  mode?: 'login' | 'register';
}

// ---- formatters ----
function fmtCPF(v: string)   { return v.replace(/\D/g,'').slice(0,11).replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2'); }
function fmtPhone(v: string) { const d = v.replace(/\D/g,'').slice(0,11); return d.length<=10?d.replace(/(\d{2})(\d)/,'($1) $2').replace(/(\d{4})(\d)/,'$1-$2'):d.replace(/(\d{2})(\d)/,'($1) $2').replace(/(\d{5})(\d)/,'$1-$2'); }
function fmtCEP(v: string)   { return v.replace(/\D/g,'').slice(0,8).replace(/(\d{5})(\d)/,'$1-$2'); }
function fmtRG(v: string) {
  const d = v.replace(/[^\dXx]/g,'').slice(0,9);
  if (d.length <= 2) return d;
  if (d.length <= 5) return d.replace(/(\d{2})(\d+)/,'$1.$2');
  if (d.length <= 8) return d.replace(/(\d{2})(\d{3})(\d+)/,'$1.$2.$3');
  return d.replace(/(\d{2})(\d{3})(\d{3})([\dXx])/,'$1.$2.$3-$4');
}
function fmtDate(v: string)  { return v.replace(/\D/g,'').slice(0,8).replace(/(\d{2})(\d)/,'$1/$2').replace(/(\d{2})(\d)/,'$1/$2'); }
function parseDateBR(s: string) { const [d,m,y]=s.split('/'); return y&&m&&d?`${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`:''; }

function validateCPF(cpf: string) {
  const c = cpf.replace(/\D/g,'');
  if (c.length!==11||/^(\d)\1+$/.test(c)) return false;
  let s=0; for(let i=0;i<9;i++) s+=+c[i]*(10-i);
  let r=(s*10)%11; if(r>=10) r=0; if(r!==+c[9]) return false;
  s=0; for(let i=0;i<10;i++) s+=+c[i]*(11-i);
  r=(s*10)%11; if(r>=10) r=0; return r===+c[10];
}

const STEP_LABELS = ['Dados Pessoais', 'Documentos', 'Acesso'];

const STATES = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

// ---- Field helper — MUST be outside Auth to avoid focus loss on re-render ----
interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
  className?: string;
}
function Field({ label, error, children, required, className = '' }: FieldProps) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export default function Auth({ mode = 'login' }: Props) {
  const navigate = useNavigate();
  const { setAuth } = useBookingStore();

  // login
  const [loginForm, setLoginForm] = useState({ email: 'demo@greenline.com.br', password: 'Demo1234!' });
  const [showPwd, setShowPwd] = useState(false);

  // register multi-step
  const [step, setStep] = useState(0);
  const [reg, setReg] = useState({
    firstName: '', lastName: '', dateOfBirth: '', gender: '',
    nationality: 'Brasileira', motherName: '', fatherName: '',
    cpf: '', rg: '', rgExpeditor: '', rgDate: '',
    phone: '', phoneAlt: '',
    cep: '', street: '', streetNumber: '', complement: '',
    neighborhood: '', city: '', state: '',
    email: '', password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  function upd(field: string, value: string) {
    setReg(r => ({ ...r, [field]: value }));
    setErrors(e => { const n={...e}; delete n[field]; return n; });
    setApiError('');
  }

  function validate(s: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!reg.firstName.trim())   e.firstName   = 'Nome obrigatório';
      if (!reg.lastName.trim())    e.lastName    = 'Sobrenome obrigatório';
      if (!reg.dateOfBirth)        e.dateOfBirth = 'Data de nascimento obrigatória';
      if (!reg.gender)             e.gender      = 'Selecione o sexo';
      if (!reg.nationality.trim()) e.nationality = 'Nacionalidade obrigatória';
      if (!reg.motherName.trim())  e.motherName  = 'Nome da mãe obrigatório';
    }
    if (s === 1) {
      if (!reg.cpf || !validateCPF(reg.cpf)) e.cpf = 'CPF inválido';
      if (!reg.rg.trim())                    e.rg  = 'RG obrigatório';
      if (!reg.rgExpeditor.trim())           e.rgExpeditor = 'Órgão emissor obrigatório';
      if (!reg.phone || reg.phone.replace(/\D/g,'').length < 10) e.phone = 'Celular inválido';
    }
    if (s === 2) {
      if (!reg.email.match(/^[^@]+@[^@]+\.[^@]+$/)) e.email = 'E-mail inválido';
      if (reg.password.length < 8)                  e.password = 'Mínimo 8 caracteres';
      else if (!/[A-Z]/.test(reg.password))         e.password = 'Inclua ao menos uma letra maiúscula';
      else if (!/\d/.test(reg.password))            e.password = 'Inclua ao menos um número';
      if (reg.password !== reg.confirmPassword)      e.confirmPassword = 'As senhas não coincidem';
    }
    return e;
  }

  function nextStep() {
    const e = validate(step);
    if (Object.keys(e).length) { setErrors(e); return; }
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'login') {
      setLoading(true); setApiError('');
      try {
        const data = await login(loginForm.email, loginForm.password);
        setAuth(data.user, data.token);
        navigate('/');
      } catch (err: unknown) {
        setApiError((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'E-mail ou senha incorretos.');
      } finally { setLoading(false); }
      return;
    }

    const e2 = validate(2);
    if (Object.keys(e2).length) { setErrors(e2); return; }

    setLoading(true); setApiError('');
    try {
      const data = await register({
        firstName: reg.firstName, lastName: reg.lastName,
        dateOfBirth: parseDateBR(reg.dateOfBirth),
        gender: reg.gender, nationality: reg.nationality,
        motherName: reg.motherName,
        fatherName: reg.fatherName || undefined,
        cpf: reg.cpf, rg: reg.rg,
        rgExpeditor: reg.rgExpeditor,
        rgDate: parseDateBR(reg.rgDate),
        phone: reg.phone,
        phoneAlt: reg.phoneAlt || undefined,
        address: {
          cep: reg.cep.replace(/\D/g,''),
          street: reg.street, streetNumber: reg.streetNumber,
          complement: reg.complement || undefined,
          neighborhood: reg.neighborhood,
          city: reg.city, state: reg.state,
        },
        email: reg.email, password: reg.password,
      });
      setAuth(data.user, data.token);
      navigate('/');
    } catch (err: unknown) {
      setApiError((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Erro ao criar conta. Tente novamente.');
    } finally { setLoading(false); }
  }

  async function fillCEP() {
    const cep = reg.cep.replace(/\D/g,'');
    if (cep.length !== 8) return;
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const d = await r.json();
      if (d.erro) return;
      setReg(prev => ({ ...prev, street: d.logradouro||prev.street, neighborhood: d.bairro||prev.neighborhood, city: d.localidade||prev.city, state: d.uf||prev.state }));
    } catch { /* ignore */ }
  }

  // =================== LOGIN ===================
  if (mode === 'login') {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Plane className="w-7 h-7 text-white -rotate-45" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Bem-vindo de volta</h1>
            <p className="text-gray-500 mt-1">Entre na sua conta GreenLine</p>
          </div>

          <div className="card p-8">
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 mb-6 text-sm">
              <p className="font-semibold text-primary-700 mb-1">Conta de demonstração</p>
              <p className="text-primary-600">Email: <code className="bg-primary-100 px-1 rounded">demo@greenline.com.br</code></p>
              <p className="text-primary-600 mt-0.5">Senha: <code className="bg-primary-100 px-1 rounded">Demo1234!</code></p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="E-mail" required>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input type="email" className="input-field pl-10" placeholder="seu@email.com"
                    value={loginForm.email} onChange={e => setLoginForm(f => ({...f, email: e.target.value}))}
                    required autoComplete="email" />
                </div>
              </Field>

              <Field label="Senha" required>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input type={showPwd?'text':'password'} className="input-field pl-10 pr-11" placeholder="Sua senha"
                    value={loginForm.password} onChange={e => setLoginForm(f => ({...f, password: e.target.value}))}
                    required autoComplete="current-password" />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex justify-end mt-1.5">
                  <a href="#" className="text-xs text-primary-600 hover:text-primary-700">Esqueceu a senha?</a>
                </div>
              </Field>

              {apiError && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{apiError}</div>}

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
                {loading
                  ? <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Entrando...</span>
                  : 'Entrar'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Ainda não tem conta?{' '}
              <Link to="/cadastrar" className="text-primary-600 font-semibold hover:text-primary-700">Criar conta grátis</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =================== REGISTER ===================
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">

        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Plane className="w-7 h-7 text-white -rotate-45" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Criar sua conta GreenLine</h1>
          <p className="text-gray-500 mt-1">Cadastro completo para emissão de passagens aéreas</p>
        </div>

        {/* Step progress */}
        <div className="flex items-center justify-center mb-8 gap-2">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                i < step  ? 'bg-primary-100 text-primary-700'
                : i===step ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-400'}`}>
                {i < step
                  ? <CheckCircle className="w-4 h-4" />
                  : <span className="w-4 h-4 flex items-center justify-center rounded-full border-2 border-current text-xs">{i+1}</span>}
                <span className="hidden sm:inline">{label}</span>
              </div>
              {i < STEP_LABELS.length-1 && <div className={`w-6 h-px ${i<step?'bg-primary-400':'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit}>

            {/* ===== STEP 0: DADOS PESSOAIS ===== */}
            {step === 0 && (
              <div className="space-y-5 animate-fade-in">
                <p className="form-section-title">Dados Pessoais</p>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Primeiro nome" required error={errors.firstName}>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input type="text" className={`input-field pl-10 ${errors.firstName?'input-error':''}`}
                        placeholder="João" value={reg.firstName}
                        onChange={e => upd('firstName', e.target.value)} />
                    </div>
                  </Field>
                  <Field label="Sobrenome" required error={errors.lastName}>
                    <input type="text" className={`input-field ${errors.lastName?'input-error':''}`}
                      placeholder="Silva" value={reg.lastName}
                      onChange={e => upd('lastName', e.target.value)} />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Data de nascimento" required error={errors.dateOfBirth}>
                    <input type="text" className={`input-field ${errors.dateOfBirth?'input-error':''}`}
                      placeholder="DD/MM/AAAA" value={reg.dateOfBirth} maxLength={10}
                      onChange={e => upd('dateOfBirth', fmtDate(e.target.value))} />
                  </Field>
                  <Field label="Sexo" required error={errors.gender}>
                    <select className={`input-field ${errors.gender?'input-error':''}`}
                      value={reg.gender} onChange={e => upd('gender', e.target.value)}>
                      <option value="">Selecione</option>
                      <option value="M">Masculino</option>
                      <option value="F">Feminino</option>
                      <option value="O">Outro / Prefiro não informar</option>
                    </select>
                  </Field>
                </div>

                <Field label="Nacionalidade" required error={errors.nationality}>
                  <input type="text" className={`input-field ${errors.nationality?'input-error':''}`}
                    placeholder="Brasileira" value={reg.nationality}
                    onChange={e => upd('nationality', e.target.value)} />
                </Field>

                <Field label="Nome completo da mãe" required error={errors.motherName}>
                  <input type="text" className={`input-field ${errors.motherName?'input-error':''}`}
                    placeholder="Maria da Silva" value={reg.motherName}
                    onChange={e => upd('motherName', e.target.value)} />
                </Field>

                <Field label="Nome completo do pai">
                  <input type="text" className="input-field"
                    placeholder="José da Silva (opcional)" value={reg.fatherName}
                    onChange={e => upd('fatherName', e.target.value)} />
                </Field>

                <div className="flex justify-end pt-2">
                  <button type="button" onClick={nextStep} className="btn-primary flex items-center gap-2">
                    Continuar <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ===== STEP 1: DOCUMENTOS ===== */}
            {step === 1 && (
              <div className="space-y-5 animate-fade-in">
                <p className="form-section-title">Documentos de Identificação</p>

                <Field label="CPF" required error={errors.cpf}>
                  <input type="text" className={`input-field ${errors.cpf?'input-error':''}`}
                    placeholder="000.000.000-00" value={reg.cpf} maxLength={14}
                    onChange={e => upd('cpf', fmtCPF(e.target.value))} />
                </Field>

                <div className="grid grid-cols-5 gap-3">
                  <div className="col-span-3">
                    <Field label="RG" required error={errors.rg}>
                      <input type="text" className={`input-field ${errors.rg?'input-error':''}`}
                        placeholder="00.000.000-0" value={reg.rg} maxLength={12}
                        onChange={e => upd('rg', fmtRG(e.target.value))} />
                    </Field>
                  </div>
                  <div className="col-span-2">
                    <Field label="Órgão Emissor" required error={errors.rgExpeditor}>
                      <input type="text" className={`input-field ${errors.rgExpeditor?'input-error':''}`}
                        placeholder="SSP/SP" value={reg.rgExpeditor}
                        onChange={e => upd('rgExpeditor', e.target.value.toUpperCase())} />
                    </Field>
                  </div>
                </div>

                <Field label="Data de emissão do RG">
                  <input type="text" className="input-field"
                    placeholder="DD/MM/AAAA" value={reg.rgDate} maxLength={10}
                    onChange={e => upd('rgDate', fmtDate(e.target.value))} />
                </Field>

                <div className="border-t border-gray-100 pt-5">
                  <p className="form-section-title">Contato</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Celular" required error={errors.phone}>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input type="tel" className={`input-field pl-10 ${errors.phone?'input-error':''}`}
                        placeholder="(11) 99999-9999" value={reg.phone}
                        onChange={e => upd('phone', fmtPhone(e.target.value))} />
                    </div>
                  </Field>
                  <Field label="Telefone fixo">
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input type="tel" className="input-field pl-10"
                        placeholder="(11) 3333-4444" value={reg.phoneAlt}
                        onChange={e => upd('phoneAlt', fmtPhone(e.target.value))} />
                    </div>
                  </Field>
                </div>

                <div className="flex justify-between pt-2">
                  <button type="button" onClick={() => setStep(0)} className="btn-secondary flex items-center gap-2">
                    <ChevronLeft className="w-4 h-4" /> Voltar
                  </button>
                  <button type="button" onClick={nextStep} className="btn-primary flex items-center gap-2">
                    Continuar <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ===== STEP 2: ENDEREÇO & ACESSO ===== */}
            {step === 2 && (
              <div className="space-y-5 animate-fade-in">
                <p className="form-section-title">Endereço Residencial</p>

                <div className="flex gap-3 items-end">
                  <Field label="CEP" className="flex-1">
                    <input type="text" className="input-field"
                      placeholder="00000-000" value={reg.cep} maxLength={9}
                      onChange={e => upd('cep', fmtCEP(e.target.value))}
                      onBlur={fillCEP} />
                  </Field>
                  <button type="button" onClick={fillCEP} className="btn-secondary text-sm py-3 px-4 shrink-0 mb-0.5">
                    Buscar CEP
                  </button>
                </div>

                <Field label="Logradouro">
                  <input type="text" className="input-field"
                    placeholder="Rua, Avenida, etc." value={reg.street}
                    onChange={e => upd('street', e.target.value)} />
                </Field>

                <div className="grid grid-cols-3 gap-3">
                  <Field label="Número">
                    <input type="text" className="input-field"
                      placeholder="123" value={reg.streetNumber} maxLength={10}
                      onChange={e => upd('streetNumber', e.target.value.replace(/[^0-9A-Za-z\s]/g,'').slice(0,10))} />
                  </Field>
                  <Field label="Complemento" className="col-span-2">
                    <input type="text" className="input-field"
                      placeholder="Apto, Bloco..." value={reg.complement}
                      onChange={e => upd('complement', e.target.value)} />
                  </Field>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Field label="Bairro">
                    <input type="text" className="input-field"
                      placeholder="Centro" value={reg.neighborhood}
                      onChange={e => upd('neighborhood', e.target.value)} />
                  </Field>
                  <Field label="Cidade">
                    <input type="text" className="input-field"
                      placeholder="São Paulo" value={reg.city}
                      onChange={e => upd('city', e.target.value)} />
                  </Field>
                  <Field label="Estado">
                    <select className="input-field" value={reg.state} onChange={e => upd('state', e.target.value)}>
                      <option value="">UF</option>
                      {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                </div>

                <div className="border-t border-gray-100 pt-5">
                  <p className="form-section-title">Dados de Acesso</p>
                </div>

                <Field label="E-mail" required error={errors.email}>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                    <input type="email" className={`input-field pl-10 ${errors.email?'input-error':''}`}
                      placeholder="seu@email.com" value={reg.email}
                      onChange={e => upd('email', e.target.value)} autoComplete="email" />
                  </div>
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Senha" required error={errors.password}>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input type={showPwd?'text':'password'}
                        className={`input-field pl-10 pr-11 ${errors.password?'input-error':''}`}
                        placeholder="Mín. 8 caracteres" value={reg.password}
                        onChange={e => upd('password', e.target.value)} autoComplete="new-password" />
                      <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600">
                        {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Maiúsculas, minúsculas e números</p>
                  </Field>
                  <Field label="Confirmar senha" required error={errors.confirmPassword}>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input type={showPwd?'text':'password'}
                        className={`input-field pl-10 ${errors.confirmPassword?'input-error':''}`}
                        placeholder="Repita a senha" value={reg.confirmPassword}
                        onChange={e => upd('confirmPassword', e.target.value)} autoComplete="new-password" />
                    </div>
                  </Field>
                </div>

                {apiError && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{apiError}</div>}

                <div className="flex justify-between pt-2">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary flex items-center gap-2">
                    <ChevronLeft className="w-4 h-4" /> Voltar
                  </button>
                  <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                    {loading
                      ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Criando...</>
                      : <><CheckCircle className="w-4 h-4" /> Criar Conta</>}
                  </button>
                </div>

                <p className="text-xs text-gray-400 text-center pt-2">
                  Ao criar sua conta você concorda com os{' '}
                  <a href="#" className="text-primary-600 hover:underline">Termos de Uso</a>{' '}e{' '}
                  <a href="#" className="text-primary-600 hover:underline">Política de Privacidade</a> da GreenLine.
                </p>
              </div>
            )}
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-5">
          Já tem conta?{' '}
          <Link to="/entrar" className="text-primary-600 font-semibold hover:text-primary-700">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
