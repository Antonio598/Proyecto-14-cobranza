import type { Invoice } from "./types";

const DAY = 24 * 60 * 60 * 1000;

// Fechas relativas a hoy para que los días de atraso tengan sentido siempre.
// [cliente, contacto, email, monto, días desde vencimiento (+ = vencida), estado]
const seed: [string, string, string, number, number, "pendiente" | "pagada"][] = [
  ["Distribuidora del Norte", "Laura Méndez", "laura.mendez@example.com", 12500, 12, "pendiente"],
  ["Ferretería La Esperanza", "Jorge Salinas", "jorge@example.com", 4890.5, 45, "pendiente"],
  ["Café Origen", "Mariana Ruiz", "mariana@example.com", 2300, 3, "pendiente"],
  ["Constructora Alfa", "Ricardo Torres", "rtorres@example.com", 58750, 78, "pendiente"],
  ["Papelería Central", "Sofía Herrera", "sofia@example.com", 1780, -5, "pendiente"],
  ["Taller Mecánico Ruiz", "Andrés Ruiz", "andres@example.com", 9600, 33, "pendiente"],
  ["Clínica Dental Sonríe", "Paola Jiménez", "paola@example.com", 15400, 95, "pendiente"],
  ["Agencia Pixel", "Diego Navarro", "diego@example.com", 22000, 20, "pagada"],
  ["Restaurante El Fogón", "Carmen López", "carmen@example.com", 7350, 52, "pendiente"],
  ["Gimnasio Fuerza", "Luis Ortega", "luis@example.com", 3200, -12, "pendiente"],
  ["Librería Letras", "Elena Castro", "elena@example.com", 5100, 8, "pagada"],
  ["Transportes Rápidos", "Hugo Vargas", "hugo@example.com", 31200, 65, "pendiente"],
];

export function seedInvoices(now = Date.now()): Invoice[] {
  return seed.map(([client, contact, email, amount, overdue, status], i) => {
    const due = now - overdue * DAY;
    const issued = due - 30 * DAY;
    return {
      id: `inv_${i + 1}`,
      folio: `F-${1020 + i}`,
      client,
      contact,
      email,
      amount,
      issuedAt: new Date(issued).toISOString(),
      dueAt: new Date(due).toISOString(),
      status,
      paidAt: status === "pagada" ? new Date(due - 2 * DAY).toISOString() : undefined,
      remindersSent: 0,
    };
  });
}
