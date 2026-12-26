const PHONE = /^#tel=(\d{2})(\d{2})(\d{4,5})(\d{4})$/;

export function phoneFrom(hash) {
  const parts = PHONE.exec(hash)?.slice(1);
  if (!parts) return null;
  const [country, area, prefix, line] = parts;
  return { href: `tel:+${parts.join("")}`, text: `+${country} ${area} ${prefix}-${line}` };
}
