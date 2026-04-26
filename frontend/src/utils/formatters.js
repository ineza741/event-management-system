export const currency = (value) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(value || 0);

export const shortDate = (date) =>
  new Intl.DateTimeFormat('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date));

export const makeId = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const statusTone = (status) => {
  const value = String(status).toLowerCase();
  if (['active', 'confirmed', 'ongoing'].includes(value)) return 'success';
  if (['pending', 'upcoming'].includes(value)) return 'warning';
  if (['cancelled', 'inactive', 'rejected'].includes(value)) return 'danger';
  if (['ended'].includes(value)) return 'neutral';
  return 'neutral';
};

export const lowestSeatPrice = (event) => {
  const prices = event?.seatTypes?.map((seat) => Number(seat.price)).filter((price) => Number.isFinite(price)) || [];
  return prices.length ? Math.min(...prices) : Number(event?.ticketPrice || 0);
};

export const priceLabel = (event) => {
  const price = lowestSeatPrice(event);
  return price === 0 ? 'Free' : `From ${currency(price)}`;
};
