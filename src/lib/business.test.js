import { describe, expect, test } from "bun:test";
import { businessContact, createQuoteEmail, serviceLinks } from "./business";

describe("website-wide customer contact", () => {
  test("uses the requested business phone for tap-to-call", () => {
    expect(businessContact.phone).toBe("734-709-2902");
    expect(businessContact.phoneHref).toBe("tel:7347092902");
  });
  test("uses the requested business email for email links", () => {
    expect(businessContact.email).toBe("a2acclaimedpainting85@gmail.com");
    expect(businessContact.emailHref).toBe("mailto:a2acclaimedpainting85@gmail.com");
  });
  test("includes every existing service without adding services", () => {
    expect(serviceLinks.map((service) => service.link)).toEqual([
      "/interior-painting", "/exterior-painting", "/power-washing", "/gutter-cleaning", "/carpentry",
    ]);
  });
  test("addresses quote requests correctly and preserves all customer details", () => {
    const link = createQuoteEmail({ name: "Jordan Lee", email: "jordan@example.com", phone: "734-555-0123", message: "Paint bedroom & trim\nTwo rooms" });
    expect(link.split("?")[0]).toBe("mailto:a2acclaimedpainting85@gmail.com");
    const params = new URLSearchParams(link.split("?")[1]);
    expect(params.get("subject")).toBe("Free quote request from Jordan Lee");
    expect(params.get("body")).toBe("Name: Jordan Lee\nEmail: jordan@example.com\nPhone: 734-555-0123\n\nProject details:\nPaint bedroom & trim\nTwo rooms");
  });
});