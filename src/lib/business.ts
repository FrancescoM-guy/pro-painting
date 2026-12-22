export const businessContact = {
  phone: "734-709-2902",
  phoneHref: "tel:7347092902",
  email: "a2acclaimedpainting85@gmail.com",
  emailHref: "mailto:a2acclaimedpainting85@gmail.com",
};

export const serviceLinks = [
  { title: "Interior Painting", link: "/interior-painting" },
  { title: "Exterior Painting", link: "/exterior-painting" },
  { title: "Power Washing", link: "/power-washing" },
  { title: "Gutter Cleaning", link: "/gutter-cleaning" },
  { title: "Carpentry Repairs", link: "/carpentry" },
];

export function createQuoteEmail(details: { name: string; email: string; phone: string; message: string }) {
  const subject = `Free quote request from ${details.name.trim()}`;
  const body = `Name: ${details.name.trim()}\nEmail: ${details.email.trim()}\nPhone: ${details.phone.trim()}\n\nProject details:\n${details.message.trim()}`;
  return `${businessContact.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}