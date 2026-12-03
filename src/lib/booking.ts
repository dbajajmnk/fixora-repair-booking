export type BookingInput = { serviceId: 'phone' | 'laptop'; slotId: number; name: string; email: string };
export type BookingReceipt = { id: string; serviceId: string; slotId: number; status: 'CONFIRMED' | 'CANCELLED'; pricePaise: number; durationMinutes: number; startsAt: string; endsAt: string; privateToken: string };

export type PrivateBooking = Omit<BookingReceipt,'privateToken'> & { serviceName: string; name: string; email: string; cancelledAt: string | null; canCancel: boolean };
