import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plane, Shield, Award, HeadphonesIcon, ArrowRight,
  MapPin, Users, Clock, CheckCircle,
  ChevronRight, Wifi, Coffee, Tv,
} from 'lucide-react';
import SearchForm from '../components/SearchForm';
import RevealOnScroll from '../components/RevealOnScroll';

const DESTINATIONS = [
  {
    city: 'Lençóis Maranhenses', iata: 'SLZ', from: 'R$ 489',
    img: 'https://images.unsplash.com/photo-1563204604-cc1de3a8a81c?w=800&h=600&fit=crop',
    desc: 'Dunas e lagoas cristalinas', temp: '32°C',
  },
  {
    city: 'Fernando de Noronha', iata: 'FEN', from: 'R$ 699',
    img: 'https://images.unsplash.com/photo-1552353617-3bfd679b3bdd?w=400&h=600&fit=crop',
    desc: 'Paraíso ecológico', temp: '28°C',
  },
  {
    city: 'Brasília', iata: 'BSB', from: 'R$ 299',
    img: 'https://images.unsplash.com/photo-1562577309-4932fdd64cd1?w=400&h=600&fit=crop',
    desc: 'Arquitetura e cultura', temp: '26°C',
  },
  {
    city: 'Salvador', iata: 'SSA', from: 'R$ 389',
    img: 'https://images.unsplash.com/photo-1572203388792-8a3fa3957eca?w=400&h=600&fit=crop',
    desc: 'Pelourinho e axé', temp: '30°C',
  },
  {
    city: 'Foz do Iguaçu', iata: 'IGU', from: 'R$ 459',
    img: 'https://images.unsplash.com/photo-1536699671569-b0f19ef5f73f?w=400&h=600&fit=crop',
    desc: 'Cataratas imponentes', temp: '27°C',
  },
];

const OFFERS = [
  { from: 'GRU', fromCity: 'São Paulo', to: 'GIG', toCity: 'Rio de Janeiro', dep: '06:30', arr: '07:35', dur: '1h 05min', price: 199, discount: 25 },
  { from: 'GRU', fromCity: 'São Paulo', to: 'SSA', toCity: 'Salvador',       dep: '08:15', arr: '10:45', dur: '2h 30min', price: 379, discount: 18 },
  { from: 'GRU', fromCity: 'São Paulo', to: 'REC', toCity: 'Recife',         dep: '10:00', arr: '13:15', dur: '3h 15min', price: 449, discount: 22 },
  { from: 'GRU', fromCity: 'São Paulo', to: 'FLN', toCity: 'Florianópolis',  dep: '14:30', arr: '15:50', dur: '1h 20min', price: 259, discount: 15 },
  { from: 'CNF', fromCity: 'Confins',   to: 'BSB', toCity: 'Brasília',       dep: '07:00', arr: '08:30', dur: '1h 30min', price: 229, discount: 20 },
];

const STATS = [
  { label: 'Voos diários',        value: '900+',   Icon: Plane },
  { label: 'Destinos',            value: '150+',   Icon: MapPin },
  { label: 'Passageiros/ano',     value: '35M',    Icon: Users },
  { label: 'Anos conectando o Brasil', value: '14', Icon: Shield },
];

const AMENITIES = [
  { Icon: Wifi,           label: 'Wi-Fi a bordo',        desc: 'Conexão de alta velocidade em todos os voos' },
  { Icon: Coffee,         label: 'Serviço de bordo',     desc: 'Bebidas e lanches em voos acima de 1h30' },
  { Icon: Tv,             label: 'Entretenimento',       desc: 'Filmes, séries e músicas sem custo adicional' },
  { Icon: HeadphonesIcon, label: 'Suporte 24h',          desc: 'Central de atendimento sempre disponível' },
];

export default function Home() {
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="bg-white overflow-x-hidden">

      {/* HERO */}
      <section className="relative min-h-[680px] flex items-center overflow-hidden -mt-16 pt-16">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1800&h=900&fit=crop"
            alt="Rio de Janeiro vista aérea"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-900/75 to-gray-900/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/60 via-transparent to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          {/* Headline — limitado à esquerda */}
          <div className={`transition-all duration-700 ease-out max-w-2xl mb-10 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.08] mb-5 tracking-tight">
              Descubra o Brasil<br />
              <span className="text-primary-400">visto de cima.</span>
            </h1>
            <p className="text-lg text-gray-300 leading-relaxed max-w-lg">
              Mais de 150 destinos conectando você às paisagens mais extraordinárias do país.
            </p>
          </div>

          {/* SearchForm — largura total do container */}
          <div className={`transition-all duration-700 ease-out delay-150 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <SearchForm />
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {STATS.map(({ label, value, Icon }, i) => (
              <RevealOnScroll key={label} delay={i * 80} direction="up" className="py-6 px-6 flex flex-col items-center text-center border-r last:border-r-0 border-gray-100">
                <div className="w-11 h-11 bg-gray-50 rounded-2xl flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-gray-700" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500 mt-0.5">{label}</p>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* OFFERS */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold text-primary-600 uppercase tracking-widest mb-2">Ofertas</p>
              <h2 className="text-3xl font-bold text-gray-900">Voos com os melhores preços</h2>
              <p className="text-gray-500 mt-2">Tarifas promocionais para voar com conforto e economia.</p>
            </div>
            <Link to="/buscar" className="hidden sm:flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-medium text-sm">
              Ver todas as ofertas <ChevronRight className="w-4 h-4" />
            </Link>
          </RevealOnScroll>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50 overflow-hidden">
            {OFFERS.map((o, i) => (
              <RevealOnScroll key={o.to} delay={i * 60} direction="right">
                <Link
                  to={`/buscar?origin=${o.from}&destination=${o.to}`}
                  className="flex items-center gap-4 px-6 py-5 hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="text-center w-16 shrink-0">
                      <p className="text-xl font-bold text-gray-900">{o.dep}</p>
                      <p className="text-xs text-gray-400 font-medium">{o.from}</p>
                    </div>

                    <div className="flex-1 flex items-center gap-2 min-w-0 mx-2">
                      <div className="h-px flex-1 bg-gray-200 relative">
                        <Plane className="w-4 h-4 text-gray-300 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white" />
                      </div>
                    </div>

                    <div className="text-center w-16 shrink-0">
                      <p className="text-xl font-bold text-gray-900">{o.arr}</p>
                      <p className="text-xs text-primary-600 font-medium">{o.to}</p>
                    </div>

                    <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-400 ml-3">
                      <Clock className="w-3.5 h-3.5" />
                      {o.dur}
                    </div>

                    <span className="hidden md:inline-flex badge bg-green-50 text-green-700 ml-2">Direto</span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="badge bg-red-50 text-red-600">-{o.discount}%</span>
                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">
                        R$ {o.price.toLocaleString('pt-BR')}
                      </p>
                      <p className="text-xs text-gray-400">por trecho</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="mb-12">
            <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-2">Explore</p>
            <h2 className="text-3xl font-bold text-gray-900">Destinos que inspiram</h2>
            <p className="text-gray-500 mt-2">Cada lugar conta uma história. Encontre a sua próxima aventura.</p>
          </RevealOnScroll>

          <div className="flex gap-4 h-[500px]">
            {/* Featured large */}
            <RevealOnScroll direction="left" className="flex-[2] min-w-0">
              <Link
                to={`/buscar?destination=${DESTINATIONS[0].iata}`}
                className="group relative h-full rounded-2xl overflow-hidden block"
              >
                <img
                  src={DESTINATIONS[0].img}
                  alt={DESTINATIONS[0].city}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center gap-1.5 text-white/60 text-xs mb-2">
                    <MapPin className="w-3.5 h-3.5" />
                    {DESTINATIONS[0].iata}
                  </div>
                  <h3 className="text-white font-bold text-2xl leading-tight mb-1">{DESTINATIONS[0].city}</h3>
                  <p className="text-white/70 text-sm mb-3">{DESTINATIONS[0].desc}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/50 text-xs">A partir de</p>
                      <p className="text-amber-400 font-bold text-xl">{DESTINATIONS[0].from}</p>
                    </div>
                    <span className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-gray-900 font-semibold text-sm px-4 py-2 rounded-xl transition-colors">
                      Ver voos <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </RevealOnScroll>

            {/* Side grid */}
            <RevealOnScroll direction="right" delay={100} className="flex-1 flex flex-col gap-4 min-w-0">
              {DESTINATIONS.slice(1).map((dest) => (
                <Link
                  key={dest.iata}
                  to={`/buscar?destination=${dest.iata}`}
                  className="group relative flex-1 rounded-2xl overflow-hidden block"
                >
                  <img
                    src={dest.img}
                    alt={dest.city}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center gap-1 text-white/50 text-xs mb-0.5">
                      <MapPin className="w-3 h-3" />
                      {dest.iata}
                    </div>
                    <p className="text-white font-bold text-base leading-tight">{dest.city}</p>
                  </div>
                </Link>
              ))}
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* LOYALTY PROGRAM */}
      <section className="py-20 bg-gray-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <RevealOnScroll direction="left">
              <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest mb-3">Programa de Fidelidade</p>
              <h2 className="text-4xl font-extrabold leading-tight mb-2">
                GreenMiles.
              </h2>
              <h3 className="text-4xl font-extrabold text-primary-400 leading-tight mb-5">
                Cada voo vale mais.
              </h3>
              <p className="text-gray-400 leading-relaxed mb-8 max-w-md">
                Acumule pontos, suba de categoria e desbloqueie experiências exclusivas em cada jornada.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-8">
                {[
                  { tier: 'GreenMiles', pts: '0 pts/ano',    desc: 'Acumule pontos em cada voo',               color: 'border-gray-700' },
                  { tier: 'Prata',      pts: '7.500 pts/ano', desc: 'Embarque prioritário + 1 bagagem extra',   color: 'border-gray-500' },
                  { tier: 'Ouro',       pts: '25.000 pts/ano',desc: 'Acesso à Sala VIP + upgrade de cabine',   color: 'border-amber-500' },
                  { tier: 'Diamante',   pts: '50.000 pts/ano',desc: 'Todos benefícios + acompanhante na VIP',  color: 'border-primary-500' },
                ].map(({ tier, pts, desc, color }) => (
                  <div key={tier} className={`border ${color} rounded-xl p-4 bg-gray-900/60`}>
                    <Award className="w-4 h-4 text-amber-400 mb-2" />
                    <p className="font-semibold text-sm text-white">{tier}</p>
                    <p className="text-xs text-gray-500 mt-0.5 mb-1">{pts}</p>
                    <p className="text-xs text-gray-400 leading-snug">{desc}</p>
                  </div>
                ))}
              </div>

              <Link to="/cadastrar" className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold px-6 py-3 rounded-xl transition-colors">
                Participar do GreenMiles <ArrowRight className="w-4 h-4" />
              </Link>
            </RevealOnScroll>

            <RevealOnScroll direction="right" delay={150}>
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3]">
                <img
                  src="https://images.unsplash.com/photo-1540339832862-474599807836?w=800&h=600&fit=crop"
                  alt="Sala VIP GreenLine"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-5 left-5 bg-gray-950/90 backdrop-blur-sm rounded-2xl px-5 py-3">
                  <p className="text-amber-400 font-bold text-2xl">15M+</p>
                  <p className="text-gray-400 text-sm">membros GreenMiles</p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* AMENITIES */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="text-center mb-12">
            <p className="text-xs font-semibold text-primary-600 uppercase tracking-widest mb-2">Experiência a bordo</p>
            <h2 className="text-3xl font-bold text-gray-900">Por que voar com a GreenLine?</h2>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {AMENITIES.map(({ Icon, label, desc }, i) => (
              <RevealOnScroll key={label} delay={i * 80} direction="up">
                <div className="p-6 rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-md transition-all group">
                  <div className="w-12 h-12 bg-primary-50 group-hover:bg-primary-100 rounded-2xl flex items-center justify-center mb-4 transition-colors">
                    <Icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{label}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* SAFETY / TRUST */}
      <section className="py-20 bg-gray-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <RevealOnScroll direction="left">
              <div className="relative rounded-3xl overflow-hidden aspect-video">
                <img
                  src="https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800&h=500&fit=crop"
                  alt="Frota GreenLine"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-gray-950/40 to-transparent" />
              </div>
            </RevealOnScroll>

            <RevealOnScroll direction="right" delay={100}>
              <p className="text-xs font-semibold text-primary-400 uppercase tracking-widest mb-3">Segurança em primeiro lugar</p>
              <h2 className="text-4xl font-extrabold leading-tight mb-5">
                Frota moderna.<br />
                <span className="text-primary-400">Voos seguros.</span>
              </h2>
              <p className="text-gray-400 leading-relaxed mb-8">
                Nossa frota é composta integralmente por aeronaves de última geração,
                com manutenção rigorosa certificada pela ANAC e auditada por padrões internacionais.
              </p>
              <ul className="space-y-3">
                {[
                  'Frota média de 4 anos de operação',
                  'Certificação ANAC e IOSA da IATA',
                  'Histórico de segurança premiado',
                  'Tripulação com formação de excelência',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-gray-300">
                    <CheckCircle className="w-4 h-4 text-primary-400 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-primary-800">
        <RevealOnScroll className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">
            Pronto para decolar?
          </h2>
          <p className="text-primary-200 text-lg mb-8">
            Crie sua conta GreenLine gratuitamente e comece a acumular milhas na primeira passagem.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/cadastrar"
              className="bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
            >
              Criar conta grátis
            </Link>
            <Link
              to="/buscar"
              className="border-2 border-white/40 text-white font-bold px-8 py-4 rounded-xl hover:bg-white/10 transition-colors"
            >
              Buscar voos
            </Link>
          </div>
        </RevealOnScroll>
      </section>

    </div>
  );
}
