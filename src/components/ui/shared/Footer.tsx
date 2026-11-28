import Link from "next/link";
import { Mail, MapPin, Phone, Wrench } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

// Static footer content — no API calls needed here.

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
];

const popularCategories = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];

const contactDetails = [
  {
    label: "support@fixmate.com",
    href: "mailto:support@fixmate.com",
    icon: Mail,
  },
  {
    label: "+880 1712-345678",
    href: "tel:+8801712345678",
    icon: Phone,
  },
  {
    label: "Mirpur, Dhaka, Bangladesh",
    href: null,
    icon: MapPin,
  },
];

const socialLinks = [
  { label: "X (Twitter)", href: "https://x.com", icon: FaXTwitter },
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
];

const Footer = () => {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand + tagline */}
          <div>
            <Link
              href="/"
              className="flex items-center gap-2"
              aria-label="FixMate home"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Wrench className="size-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight text-foreground">
                FixMate
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
              Trusted technicians for your devices and home appliances. Book a
              repair, track the job, and pay only after the work is done.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Quick Links
            </h2>
            <ul className="mt-4 flex flex-col gap-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular categories */}
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Popular Categories
            </h2>
            <ul className="mt-4 flex flex-col gap-2">
              {popularCategories.map((category) => (
                <li key={category}>
                  <Link
                    href={`/services?category=${encodeURIComponent(category)}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + social links */}
          <div>
            <h2 className="text-sm font-semibold text-foreground">Contact</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {contactDetails.map((detail) => {
                const Icon = detail.icon;
                const content = (
                  <>
                    <Icon
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{detail.label}</span>
                  </>
                );

                return (
                  <li key={detail.label}>
                    {detail.href ? (
                      <a
                        href={detail.href}
                        className="flex items-start gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {content}
                      </a>
                    ) : (
                      <span className="flex items-start gap-2 text-sm text-muted-foreground">
                        {content}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="flex size-9 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-muted-foreground">
            © 2026 FixMate. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Verified technicians · Pay after service
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
