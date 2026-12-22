import { businessContact } from "@/lib/business";

export const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <a href={businessContact.phoneHref} className="hover:underline">{businessContact.phone}</a>
            <a href={businessContact.emailHref} className="hover:underline break-all">{businessContact.email}</a>
          </div>
          <p className="text-sm text-primary-foreground/80">
            © {new Date().getFullYear()} Professional Painting Services. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
