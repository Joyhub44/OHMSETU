export interface ContactDetails {
  /** Full number with country code, digits only, for example 91XXXXXXXXXX */
  whatsapp?: string;
  email?: string;
}

/** Shown publicly in the footer and on the services and workshops pages. While empty, the site says enquiries open soon. */
export const CONTACT: ContactDetails = { email: "ohmsetu.in@gmail.com" };

/** Link that starts an enquiry about a topic, or null while no contact details are set. */
export function enquiryLink(topic: string, contact: ContactDetails = CONTACT): string | null {
  const text = `Hi OHMSETU, I would like to know more about: ${topic}`;
  if (contact.whatsapp) return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
  if (contact.email) return `mailto:${contact.email}?subject=${encodeURIComponent(`OHMSETU enquiry: ${topic}`)}&body=${encodeURIComponent(text)}`;
  return null;
}
