export type Customer = {
  phone: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type Booking = {
  id: number;
  mode: string;
  pickupType: string;
  dropoffType: string;
  date: string;
  time: string;
  pickup: string;
  dropoff: string;
  phone: string;
  firstName: string;
  lastName: string;
  email: string;
  passengers: number;
  createdAt: string;
};

export type BookingWithDistance = Booking & {
  distance: string;
  duration: string;
  distanceError: string;
};
