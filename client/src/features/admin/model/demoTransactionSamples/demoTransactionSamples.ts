// Synthetic descriptions and amounts in PLN. The pool contains 20 variants per entry.
const SAMPLE_VARIANTS = 20;
const descriptions = [
  { title: 'Zakupy spożywcze', amount: -82.40, variation: -1.76 },
  { title: 'Bilet komunikacji miejskiej', amount: -4.40, variation: -0.20 },
  { title: 'Kawa i ciasto', amount: -24.00, variation: -0.90 },
  { title: 'Zwrot za zakupy', amount: 36.50, variation: 2.30 },
  { title: 'Obiad', amount: -34.90, variation: -1.60 },
  { title: 'Rachunek za prąd', amount: -128.70, variation: -4.50 },
  { title: 'Książki', amount: -45.90, variation: -1.50 },
  { title: 'Bilet do kina', amount: -28.00, variation: -0.80 },
  { title: 'Wynagrodzenie', amount: 4800.00, variation: 32.00 },
  { title: 'Paliwo', amount: -156.90, variation: -3.70 },
  { title: 'Artykuły do domu', amount: -38.20, variation: -1.90 },
  { title: 'Opłata za internet', amount: -59.00, variation: -1.00 },
  { title: 'Karnet sportowy', amount: -89.00, variation: -2.50 },
  { title: 'Zakupy w aptece', amount: -21.40, variation: -2.30 },
  { title: 'Bilet kolejowy', amount: -30.00, variation: -1.10 },
];

export const demoTransactionSamples = Array.from(
  { length: SAMPLE_VARIANTS },
  (_, variant) => descriptions.map(({ title, amount, variation }) => ({
    title: `[DEMO] ${title}`,
    amount: (amount + variation * variant).toFixed(2),
  })),
).flat();
