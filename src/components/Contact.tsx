import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { businessContact } from "@/lib/business";
import { emptyQuoteForm, quoteFormSchema, type QuoteFormData } from "@/lib/quote";

export const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<QuoteFormData>(emptyQuoteForm);
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const requestId = useRef(crypto.randomUUID());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const parsed = quoteFormSchema.safeParse(formData);
    if (!parsed.success) {
      toast({
        title: "Please check your details",
        description: parsed.error.issues[0]?.message ?? "Please complete every field.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-quote", {
        body: {
          requestId: requestId.current,
          ...parsed.data,
          website,
          sourcePage: window.location.pathname,
        },
      });

      let result = data;
      if (error) {
        if (error instanceof FunctionsHttpError) {
          result = await error.context.json().catch(() => null);
        }
        if (!result) {
          result = { success: false, saved: false, error: error.message };
        }
      }

      if (result?.success) {
        toast({
          title: "Quote request sent",
          description: "Thank you. Your request has been sent to Acclaimed Painting.",
        });
        setFormData(emptyQuoteForm);
        setWebsite("");
        requestId.current = crypto.randomUUID();
        return;
      }

      if (result?.saved) {
        toast({
          title: "Quote request saved",
          description: result.error ?? "Your details were saved, but the email notification could not be sent. Please try again.",
        });
        return;
      }

      toast({
        title: "Could not submit quote",
        description: result?.error ?? "Please try again or call us.",
        variant: "destructive",
      });
    } catch {
      toast({
        title: "Could not submit quote",
        description: "Your details are still here. Please try again or call us.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-secondary scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            Get Your Free Quote
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ready to transform your space? Contact us today for a free, no-obligation estimate
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          <Card className="border-none shadow-lg">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="quote-website">Website</label>
                  <input
                    id="quote-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                <Input
                  placeholder="Your Name"
                  aria-label="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  maxLength={100}
                  className="h-12"
                />
                <Input
                  type="email"
                  placeholder="Email Address"
                  aria-label="Email address"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  maxLength={255}
                  className="h-12"
                />
                <Input
                  type="tel"
                  placeholder="Phone Number"
                  aria-label="Phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  maxLength={30}
                  className="h-12"
                />
                <Textarea
                  placeholder="Tell us about your project..."
                  aria-label="Project details"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                  maxLength={2000}
                  className="min-h-[150px] resize-none"
                />
                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Sending..." : "Request Free Quote"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-lg">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-card-foreground mb-1">Phone</h3>
                  <a href={businessContact.phoneHref} className="text-muted-foreground hover:text-primary">{businessContact.phone}</a>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-card-foreground mb-1">Email</h3>
                  <a href={businessContact.emailHref} className="text-muted-foreground hover:text-primary break-all">{businessContact.email}</a>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-card-foreground mb-1">Service Area</h3>
                  <p className="text-muted-foreground">Serving Washtenaw County, Michigan</p>
                  <p className="text-muted-foreground text-sm">Ann Arbor, Ypsilanti, Saline, Milan, Canton, Northville, Belleville, Chelsea, Dexter &amp; surrounding areas</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};
