import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Contact } from "./Contact";

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(),
  toast: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: mocks.invoke } },
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mocks.toast }),
}));

function fillForm() {
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Jordan Lee" } });
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "jordan@example.com" } });
  fireEvent.change(screen.getByLabelText("Phone number"), { target: { value: "734-555-0123" } });
  fireEvent.change(screen.getByLabelText("Project details"), { target: { value: "Paint two bedrooms and the trim." } });
}

describe("quote request form", () => {
  beforeEach(() => {
    mocks.invoke.mockReset();
    mocks.toast.mockReset();
  });

  test("submits all customer details to the secure function and clears after success", async () => {
    mocks.invoke.mockResolvedValue({ data: { success: true }, error: null });
    render(<Contact />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Request Free Quote" }));

    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledTimes(1));
    expect(mocks.invoke.mock.calls[0][0]).toBe("submit-quote");
    expect(mocks.invoke.mock.calls[0][1].body).toMatchObject({
      name: "Jordan Lee",
      email: "jordan@example.com",
      phone: "734-555-0123",
      message: "Paint two bedrooms and the trim.",
      website: "",
    });
    expect(mocks.invoke.mock.calls[0][1].body.requestId).toMatch(/^[0-9a-f-]{36}$/);
    await waitFor(() => expect(screen.getByLabelText("Your name")).toHaveValue(""));
    expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Quote request sent" }));
  });

  test("keeps customer details when the request is saved but email delivery fails", async () => {
    mocks.invoke.mockResolvedValue({
      data: { success: false, saved: true, error: "Your request was saved, but the email notification could not be sent. Please try again." },
      error: null,
    });
    render(<Contact />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Request Free Quote" }));

    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Quote request saved" })));
    expect(screen.getByLabelText("Your name")).toHaveValue("Jordan Lee");
    expect(screen.getByLabelText("Project details")).toHaveValue("Paint two bedrooms and the trim.");
  });

  test("disables repeat submissions while the first request is pending", async () => {
    let resolveSubmission: (value: { data: { success: boolean }; error: null }) => void = () => {};
    mocks.invoke.mockReturnValue(new Promise((resolve) => { resolveSubmission = resolve; }));
    render(<Contact />);
    fillForm();
    const button = screen.getByRole("button", { name: "Request Free Quote" });
    fireEvent.click(button);

    await waitFor(() => expect(screen.getByRole("button", { name: "Sending..." })).toBeDisabled());
    fireEvent.click(screen.getByRole("button", { name: "Sending..." }));
    expect(mocks.invoke).toHaveBeenCalledTimes(1);

    resolveSubmission({ data: { success: true }, error: null });
    await waitFor(() => expect(screen.getByRole("button", { name: "Request Free Quote" })).toBeEnabled());
  });
});
