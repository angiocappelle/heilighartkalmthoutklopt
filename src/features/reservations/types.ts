export type Bookable = {
  id: string;
  kind: "lokaal" | "kar" | "materiaal";
  name: string;
  detail: string;
};

export type Booking = {
  id: string;
  itemId: string;
  itemName: string;
  who: string;
  date: string;
  slot: string;
  note: string;
  mine: boolean;
};

export type TicketDesk = "ict" | "werkman" | "secretariaat";

export type IctTicket = {
  id: string;
  who: string;
  desk: TicketDesk;
  device: string;
  place: string;
  problem: string;
  status: "open" | "bezig" | "opgelost";
  at: string;
  mine: boolean;
};

export type RoomLesson = {
  itemId: string;
  day: number;
  period: number;
  subject: string;
  className: string;
  teacher: string;
};

export type ReservationDesk = {
  canBook: boolean;
  canManage: boolean;
  items: Bookable[];
  bookings: Booking[];
  lessons: RoomLesson[];
  tickets: IctTicket[];
};
