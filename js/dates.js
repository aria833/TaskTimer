// Local calendar days, including across DST transitions.
export function localDay(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function validDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return localDay(new Date(value + "T12:00:00")) === value;
}

export function recordDay(record) {
  return record.day ?? (/^rec-\d{13}$/.test(record.id)
    ? localDay(new Date(Number(record.id.slice(4)))) : null);
}
