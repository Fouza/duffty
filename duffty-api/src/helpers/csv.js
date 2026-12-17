// rows: array of objects, columns: [[header, (row) => value]]
const BOM = String.fromCharCode(0xfeff);
const cell = (v) => { const s = v == null ? '' : String(v); return /[";\n,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export default function toCsv(rows, columns) {
  const head = columns.map(([h]) => cell(h)).join(';');
  const body = rows.map((r) => columns.map(([, f]) => cell(f(r))).join(';')).join('\n');
  return `${BOM}${head}\n${body}`; // BOM + ";" so Excel (DE) opens it correctly
}
