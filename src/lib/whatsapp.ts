/** Builds a wa.me link from a number in any format; null when no usable number is set. */
export function whatsappLink(number?: string | null, message?: string) {
  const digits = number?.replace(/[^\d]/g, '')
  if (!digits || digits.length < 8) return null
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}

export const whatsappGreeting = 'Hello Ibrahim, I found your portfolio website and would like to get in touch.'
