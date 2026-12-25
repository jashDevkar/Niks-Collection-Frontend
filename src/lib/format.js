// "₹1,299"
export const formatPrice = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

// "1 day", "3 days"
export const formatDays = (n) => `${n} ${n === 1 ? "day" : "days"}`;

// Percent off, from the price paid and the price before the discount (mrp).
export const discountPct = (p) => (p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0);
