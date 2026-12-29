import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buySellLinks, navLinks } from "@/lib/site";
import { Logo } from "./Logo";

const desktopNavLinkCls =
  "group relative py-2 text-[0.72rem] font-semibold tracking-[0.2em] uppercase text-ink-foreground/80 transition-colors hover:text-ink-foreground data-[status=active]:text-gold";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mobileBuySellOpen, setMobileBuySellOpen] = useState(false);
  const mobileSubmenuId = useId();
  const { pathname } = useLocation();
  const isBuyOrSellActive = pathname === "/buy" || pathname === "/sell";
  const isNavActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled || open;
  const primaryLinks = navLinks.slice(0, 2);
  const trailingLinks = navLinks.slice(2);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-ink-foreground transition-[background-color,border-color,padding,box-shadow] duration-500 ${
        solid
          ? "border-b border-ink-foreground/10 bg-ink/92 py-3 shadow-elegant backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link to="/" aria-label="Aurelle Estates home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {primaryLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              data-status={isNavActive(item.to) ? "active" : undefined}
              className={desktopNavLinkCls}
            >
              {item.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 group-data-[status=active]:scale-x-100" />
            </Link>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={`${desktopNavLinkCls} inline-flex cursor-pointer items-center gap-1.5 ${
                  isBuyOrSellActive ? "text-gold" : ""
                }`}
              >
                Buy &amp; Sell
                <ChevronDown className="size-3.5 transition-transform duration-300 in-data-[state=open]:rotate-180" />
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-100 ${
                    isBuyOrSellActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={12}
              className="w-64 rounded-none border-ink-foreground/15 bg-ink p-2 text-ink-foreground shadow-elegant"
            >
              {buySellLinks.map((item) => (
                <DropdownMenuItem
                  key={item.to}
                  asChild
                  className="cursor-pointer rounded-none px-4 py-3 focus:bg-ink-soft focus:text-ink-foreground"
                >
                  <Link to={item.to} className="flex flex-col items-start gap-1">
                    <span className="eyebrow text-[0.68rem] text-gold">{item.label}</span>
                    <span className="text-xs text-ink-muted">{item.description}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {trailingLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              data-status={isNavActive(item.to) ? "active" : undefined}
              className={desktopNavLinkCls}
            >
              {item.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 group-data-[status=active]:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="gold"
            className="hidden h-11 px-6 text-[0.72rem] font-semibold tracking-[0.2em] uppercase sm:inline-flex"
          >
            <Link to="/customer">Customer Login</Link>
          </Button>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center border border-ink-foreground/30 lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden lg:hidden"
          >
            <ul className="mx-auto flex max-w-7xl flex-col px-5 pt-6 pb-8 sm:px-8">
              {primaryLinks.map((item, i) => (
                <motion.li
                  key={item.to}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i + 0.08 }}
                  className="border-b border-ink-foreground/10"
                >
                  <Link
                    to={item.to}
                    data-status={isNavActive(item.to) ? "active" : undefined}
                    onClick={() => setOpen(false)}
                    className="block py-4 font-display text-3xl data-[status=active]:text-gold"
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}

              <motion.li
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.18 }}
                className="border-b border-ink-foreground/10"
              >
                <button
                  type="button"
                  aria-expanded={mobileBuySellOpen}
                  aria-controls={mobileSubmenuId}
                  onClick={() => setMobileBuySellOpen((v) => !v)}
                  className={`flex w-full items-center justify-between py-4 text-left font-display text-3xl ${
                    isBuyOrSellActive ? "text-gold" : ""
                  }`}
                >
                  <span>Buy &amp; Sell</span>
                  <ChevronDown
                    className={`size-5 transition-transform duration-300 ${
                      mobileBuySellOpen ? "rotate-180 text-gold" : ""
                    }`}
                  />
                </button>
                <ul id={mobileSubmenuId} hidden={!mobileBuySellOpen} className="space-y-2 pb-4 pl-4">
                  {buySellLinks.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className="block py-2 text-base text-ink-muted transition-colors hover:text-gold data-[status=active]:text-gold"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.li>

              {trailingLinks.map((item, i) => (
                <motion.li
                  key={item.to}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * (i + 3) + 0.08 }}
                  className="border-b border-ink-foreground/10"
                >
                  <Link
                    to={item.to}
                    data-status={isNavActive(item.to) ? "active" : undefined}
                    onClick={() => setOpen(false)}
                    className="block py-4 font-display text-3xl data-[status=active]:text-gold"
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}

              <li className="pt-6">
                <Button asChild variant="gold" size="xl" className="w-full">
                  <Link to="/customer" onClick={() => setOpen(false)}>
                    Customer Login
                  </Link>
                </Button>
              </li>
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
