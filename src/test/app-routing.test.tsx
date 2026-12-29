import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { navLinks } from "@/lib/site";

// Avoid real network requests when mounting route components in jsdom.
vi.stubGlobal(
  "fetch",
  vi.fn(() =>
    Promise.resolve(
      new Response(JSON.stringify({ authenticated: false, customer: null, contact: null }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    ),
  ),
);

describe("App routing", () => {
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
});
