import { Link } from 'react-router-dom';
import { Plane, Instagram, Twitter, Facebook, Youtube, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
                <Plane className="w-5 h-5 text-white -rotate-45" />
              </div>
              <span className="text-xl font-bold text-white">
                Green<span className="text-primary-400">Line</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed mb-6 max-w-xs">
              Voando por todo o Brasil desde 2018. Conforto, pontualidade e o melhor custo-benefício do mercado.
            </p>
            <div className="flex items-center gap-4">
              {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Voos</h4>
            <ul className="space-y-3 text-sm">
              {['Ofertas', 'Check-in Online', 'Status do Voo', 'Destinos', 'Mapa de Voos'].map(item => (
                <li key={item}><a href="#" className="hover:text-primary-400 transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">GreenMiles</h4>
            <ul className="space-y-3 text-sm">
              {['O Programa', 'Acumular Milhas', 'Resgatar Milhas', 'Cartão de Crédito', 'Parceiros'].map(item => (
                <li key={item}><a href="#" className="hover:text-primary-400 transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Suporte</h4>
            <ul className="space-y-3 text-sm">
              {['Central de Ajuda', 'Política de Bagagem', 'Cancelamentos', 'Fale Conosco', 'SAC'].map(item => (
                <li key={item}><a href="#" className="hover:text-primary-400 transition-colors">{item}</a></li>
              ))}
            </ul>
            <div className="mt-6 space-y-2 text-sm">
              <a href="tel:08009999999" className="flex items-center gap-2 hover:text-primary-400 transition-colors">
                <Phone className="w-4 h-4" /> 0800 999-9999
              </a>
              <a href="mailto:fale@greenline.com.br" className="flex items-center gap-2 hover:text-primary-400 transition-colors">
                <Mail className="w-4 h-4" /> fale@greenline.com.br
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>© 2026 GreenLine Airlines. Todos os direitos reservados.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-primary-400 transition-colors">Privacidade</a>
            <a href="#" className="hover:text-primary-400 transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-primary-400 transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
