export interface Airport {
  iata: string;
  name: string;
  city: string;
  state: string;
}

export interface Flight {
  id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departure: string;
  arrival: string;
  durationMinutes: number;
  status: string;
  priceEconomy: number;
  priceBusiness: number;
  availableEconomy: number;
  availableBusiness: number;
  aircraft: string;
  baggageKg: number;
  stops: number;
  seats?: Seat[];
}

export interface Seat {
  id: string;
  seatNumber: string;
  row: number;
  column: string;
  class: 'economy' | 'business';
  isWindow: boolean;
  isAisle: boolean;
  isMiddle: boolean;
  isExtraLegroom: boolean;
  isOccupied: boolean;
  extraPrice: number;
}

export interface Passenger {
  firstName: string;
  lastName: string;
  cpf: string;
  dateOfBirth: string;
  type: 'adult' | 'child' | 'infant';
  meal: string;
  seat?: string;
}

export interface SearchParams {
  origin: string;
  destination: string;
  date: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  cabin: 'economy' | 'business';
}

export interface BookingState {
  searchParams: SearchParams | null;
  selectedOutbound: Flight | null;
  selectedReturn: Flight | null;
  passengers: Passenger[];
  step: number;
}

export interface Address {
  cep?: string;
  street?: string;
  streetNumber?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  motherName?: string;
  fatherName?: string;
  cpf?: string;
  rg?: string;
  rgExpeditor?: string;
  rgDate?: string;
  phone?: string;
  phoneAlt?: string;
  address?: Address;
  milesBalance: number;
  tierLevel: 'standard' | 'silver' | 'gold' | 'platinum';
  createdAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  userId: string;
  flightId: string;
  returnFlightId?: string;
  cabin: string;
  passengers: Passenger[];
  totalPrice: number;
  paymentMethod: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  paymentStatus: string;
  flight: {
    flightNumber: string;
    origin: string;
    destination: string;
    departure: string;
    arrival: string;
  };
  milesEarned: number;
  createdAt: string;
}
