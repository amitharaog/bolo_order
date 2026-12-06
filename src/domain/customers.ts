// Regular customers of the sample store. "The usual" orders resolve from history.

export interface PastOrder {
  date: string; // YYYY-MM-DD
  lines: { sku: string; qty: number }[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  language: 'Kannada' | 'Hindi' | 'English' | 'Hinglish' | 'Tamil';
  address: string;
  notes?: string;
  history: PastOrder[];
}

export const CUSTOMERS: Customer[] = [
  {
    id: 'C001',
    name: 'Lakshmamma',
    phone: '+91 98861 22334',
    language: 'Kannada',
    address: '22, 5th Main, Jayanagar 4th Block',
    notes: 'Prefers loose toor dal. Pays by UPI.',
    history: [
      { date: '2026-11-29', lines: [{ sku: 'RICE-SONA-1', qty: 5 }, { sku: 'DAL-TOOR-1', qty: 1 }, { sku: 'MILK-NAND-500', qty: 4 }, { sku: 'OIL-SUN-1', qty: 2 }] },
      { date: '2026-11-15', lines: [{ sku: 'RICE-SONA-1', qty: 5 }, { sku: 'SUGAR-1', qty: 1 }, { sku: 'COFFEE-FILTER-500', qty: 1 }] },
    ],
  },
  {
    id: 'C002',
    name: 'Rahul Sharma',
    phone: '+91 99000 45678',
    language: 'Hinglish',
    address: 'Flat 304, Shanthi Residency, 9th Cross, Jayanagar',
    notes: 'Always the 5 kg atta bag.',
    history: [
      { date: '2026-12-01', lines: [{ sku: 'ATTA-AASH-5', qty: 1 }, { sku: 'MAGGI-4', qty: 2 }, { sku: 'EGG-12', qty: 1 }, { sku: 'BREAD-MOD', qty: 1 }] },
      { date: '2026-11-20', lines: [{ sku: 'ATTA-AASH-5', qty: 1 }, { sku: 'TEA-TATA-250', qty: 1 }, { sku: 'SUGAR-1', qty: 2 }] },
    ],
  },
  {
    id: 'C003',
    name: 'Meenakshi Iyer',
    phone: '+91 97411 98765',
    language: 'English',
    address: '7, 2nd Cross, Tilak Nagar',
    history: [
      { date: '2026-11-30', lines: [{ sku: 'CURD-NAND-500', qty: 2 }, { sku: 'MILK-NAND-500', qty: 6 }, { sku: 'GHEE-NAND-500', qty: 1 }] },
    ],
  },
  {
    id: 'C004',
    name: 'Imran Khan',
    phone: '+91 90080 11223',
    language: 'Hindi',
    address: 'Shop 3, BTM 2nd Stage Main Road (tea stall)',
    notes: 'Tea stall. Bulk milk, sugar and tea.',
    history: [
      { date: '2026-12-04', lines: [{ sku: 'MILK-NAND-500', qty: 20 }, { sku: 'SUGAR-1', qty: 5 }, { sku: 'TEA-TATA-250', qty: 4 }, { sku: 'BISC-PARLEG', qty: 12 }] },
      { date: '2026-11-27', lines: [{ sku: 'MILK-NAND-500', qty: 20 }, { sku: 'SUGAR-1', qty: 5 }, { sku: 'TEA-TATA-250', qty: 4 }] },
    ],
  },
];

export function findCustomer(query: string): Customer | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  const digits = q.replace(/\D/g, '');
  return CUSTOMERS.find(
    (c) =>
      c.id.toLowerCase() === q ||
      (digits.length >= 6 && c.phone.replace(/\D/g, '').endsWith(digits.slice(-10))) ||
      c.name.toLowerCase().includes(q),
  );
}
