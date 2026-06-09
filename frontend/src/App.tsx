import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import SeatSelection from './pages/SeatSelection';
import PassengerDetails from './pages/PassengerDetails';
import Payment from './pages/Payment';
import Confirmation from './pages/Confirmation';
import MyBookings from './pages/MyBookings';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import CheckIn from './pages/CheckIn';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/buscar" element={<SearchResults />} />
            <Route path="/selecionar-assento" element={<SeatSelection />} />
            <Route path="/passageiros" element={<PassengerDetails />} />
            <Route path="/pagamento" element={<Payment />} />
            <Route path="/confirmacao" element={<Confirmation />} />
            <Route path="/minhas-viagens" element={<MyBookings />} />
            <Route path="/perfil" element={<Profile />} />
            <Route path="/checkin" element={<CheckIn />} />
            <Route path="/entrar" element={<Auth />} />
            <Route path="/cadastrar" element={<Auth mode="register" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
