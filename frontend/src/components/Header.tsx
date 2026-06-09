import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Plane, Menu, X, ChevronDown, User, LogOut, Ticket, Star } from 'lucide-react';
import { useBookingStore } from '../store/bookingStore';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useBookingStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  function handleLogout() {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  }

  const tierColors = {
    standard: 'text-gray-500',
    silver:   'text-gray-400',
    gold:     'text-amber-500',
    platinum: 'text-blue-400',
  };

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${isHome ? 'bg-gray-900/95' : 'bg-white border-b border-gray-100'} backdrop-blur-sm`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center group-hover:bg-primary-700 transition-colors">
              <Plane className="w-5 h-5 text-white -rotate-45" />
            </div>
            <span className={`text-xl font-bold ${isHome ? 'text-white' : 'text-gray-900'}`}>
              Green<span className="text-primary-500">Line</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { label: 'Voos', href: '/buscar' },
              { label: 'Check-in', href: '/checkin' },
              { label: 'Minhas Viagens', href: '/minhas-viagens' },
              { label: 'GreenMiles', href: '/perfil' },
            ].map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isHome
                    ? 'text-gray-300 hover:text-white hover:bg-white/10'
                    : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-colors ${
                    isHome
                      ? 'text-white hover:bg-white/10 border border-white/20'
                      : 'text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {user.firstName[0]}{user.lastName[0]}
                    </span>
                  </div>
                  <span>{user.firstName}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-fade-in">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-gray-900">{user.firstName} {user.lastName}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <Star className={`w-3.5 h-3.5 ${tierColors[user.tierLevel]}`} />
                        <span className={`text-xs font-medium capitalize ${tierColors[user.tierLevel]}`}>
                          {user.tierLevel}
                        </span>
                        <span className="text-xs text-gray-400">·</span>
                        <span className="text-xs text-primary-600 font-semibold">
                          {user.milesBalance.toLocaleString('pt-BR')} milhas
                        </span>
                      </div>
                    </div>
                    <Link
                      to="/minhas-viagens"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 text-sm"
                    >
                      <Ticket className="w-4 h-4 text-gray-400" />
                      Minhas Viagens
                    </Link>
                    <Link
                      to="/perfil"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 text-sm"
                    >
                      <User className="w-4 h-4 text-gray-400" />
                      Meu Perfil
                    </Link>
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 text-sm w-full"
                    >
                      <LogOut className="w-4 h-4" />
                      Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/entrar"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isHome
                      ? 'text-white hover:bg-white/10'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Entrar
                </Link>
                <Link to="/cadastrar" className="btn-primary text-sm py-2 px-5">
                  Cadastrar
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`md:hidden p-2 rounded-lg ${isHome ? 'text-white' : 'text-gray-600'}`}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 animate-fade-in">
            <nav className="flex flex-col gap-1">
              {[
                { label: 'Voos', href: '/buscar' },
                { label: 'Check-in', href: '/checkin' },
                { label: 'Minhas Viagens', href: '/minhas-viagens' },
                { label: 'GreenMiles', href: '/perfil' },
              ].map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium ${
                    isHome ? 'text-gray-300 hover:bg-white/10' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <hr className={`my-1 ${isHome ? 'border-white/10' : 'border-gray-200'}`} />
              {user ? (
                <button onClick={handleLogout} className="px-4 py-3 text-red-500 text-sm font-medium text-left">
                  Sair
                </button>
              ) : (
                <div className="flex gap-2 px-4 pt-2">
                  <Link to="/entrar" onClick={() => setMenuOpen(false)} className="btn-secondary flex-1 text-center text-sm py-2">
                    Entrar
                  </Link>
                  <Link to="/cadastrar" onClick={() => setMenuOpen(false)} className="btn-primary flex-1 text-center text-sm py-2">
                    Cadastrar
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
