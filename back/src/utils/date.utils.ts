// suma un mes a una fecha
export function addOneMonth(date: Date): Date {
  const result = new Date(date.getTime());
  const originalDay = result.getUTCDate();

  result.setUTCMonth(result.getUTCMonth() + 1);

  // si el dia cambio es porque desbordo (ej:-> 31 ene -> 3 mar).
  // retrocedemos al ultimo dia del mes correcto
  if (result.getUTCDate() !== originalDay) {
    result.setUTCDate(0);
  }

  return result;
}