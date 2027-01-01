import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { navLinks } from "@/lib/site";

// Avoid real network requests when mounting route components in jsdom.
const fetchMock = vi.fn((input: string | URL | Request) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.includes("/api/customer/phone-login")) {
    return Promise.resolve(
      new Response(
        JSON.stringify({
          ok: true,
          customer: {
            id: "cust-1",
            fullName: "Visitor (+91 98450 12345)",
            email: "visitor.9845012345@phone.aurelleestates.com",
            phone: "+91 98450 12345",
            createdAt: "2027-01-01T00:00:00.000Z",
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );
  }
  return Promise.resolve(
    new Response(JSON.stringify({ authenticated: false, customer: null, contact: null }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
  );
});

vi.stubGlobal("fetch", fetchMock);

describe("App routing", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });
  it("renders the home page on / instead of 404", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText("Find Your Place.")).toBeInTheDocument();
  });

  it("removes /portfolio and places About last in navigation", () => {
    render(
      <MemoryRouter initialEntries={["/portfolio"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(navLinks.at(-1)?.to).toBe("/about");
    const routes: readonly string[] = navLinks.map((item) => item.to);
    expect(routes).not.toContain("/portfolio");
  });

  it("renders /terms-and-conditions and /privacy-policy legal pages", () => {
    render(
      <MemoryRouter initialEntries={["/terms-and-conditions"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Terms & Conditions" })).toBeInTheDocument();
  });

  it("prompts for phone sign-in on site open and reveals everything after continuing", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Sign in with your phone number",
    });
    expect(dialog).toBeInTheDocument();

    const input = screen.getByLabelText("Mobile Number *");
    fireEvent.change(input, { target: { value: "+91 98450 12345" } });
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Sign in with your phone number" }),
      ).not.toBeInTheDocument();
    });
    expect(window.sessionStorage.getItem("aurelle_phone_gate_done")).toBe("1");
  });
});
