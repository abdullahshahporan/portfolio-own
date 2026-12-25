// The KUET portal's routine builder blocks double-booked rooms (from the repository README).
// This is the same rule in miniature, for the homepage's sample-data concept screen.

export type Booking = 'none' | 'clash' | 'placed';

/** `booked` holds "roomId@time" keys. A room that already has a class at `time` cannot take another. */
export function checkBooking(booked: readonly string[], roomId: string | null, time: string): Booking {
  if (!roomId) return 'none';
  return booked.includes(`${roomId}@${time}`) ? 'clash' : 'placed';
}
