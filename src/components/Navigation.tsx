import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Menu, X, PaintBucket, ChevronDown } from "lucide-react";
import { useState } from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { serviceLinks } from "@/lib/business";

const ServicesMenu = ({ onNavigate }: { onNavigate?: () => void }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" className="text-muted-foreground px-0 hover:bg-transparent hover:text-primary">
        Services <ChevronDown className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="w-56">
      {serviceLinks.map((service) => (
        <DropdownMenuItem key={service.link} asChild className="min-h-11 cursor-pointer">
          <Link to={service.link} onClick={onNavigate}>{service.title}</Link>
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const goToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setIsOpen(false);
  };

  return (
    <nav className="bg-background border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <PaintBucket className="h-6 w-6" />
            <span>Acclaimed Painting</span>
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              Home
            </Link>
            <ServicesMenu />
            <Button onClick={goToContact}>Get Quote</Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-6 w-6 text-foreground" /> : <Menu className="h-6 w-6 text-foreground" />}
          </Button>
        </div>

        {isOpen && (
          <div className="lg:hidden py-4 space-y-3 border-t border-border">
            <Link to="/" onClick={() => setIsOpen(false)} className="block py-2 text-sm font-medium text-muted-foreground">
              Home
            </Link>
            <div><ServicesMenu onNavigate={() => setIsOpen(false)} /></div>
            <Button onClick={goToContact} className="w-full">Get Quote</Button>
          </div>
        )}
      </div>
    </nav>
  );
};
