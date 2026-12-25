import { describe, expect, test } from "bun:test";
import { businessContact, serviceLinks } from "./business";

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
});
