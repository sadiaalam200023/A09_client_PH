
import Link from "next/link";
import {
  FaWrench,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "About", href: "/about" },
];

const popularCategories = [
  "Home Appliance Repair",
  "Electrical Repair",
  "Plumbing",
  "AC & Cooling",
  "Electronics Repair",
];

export default function Footer() {
  return (
    <footer className="bg-[#302820] text-[#FFF8EC]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14">

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3 mb-5">
              <span className="flex items-center justify-center w-11 h-11 rounded-lg bg-[#FFC928] text-[#302820] text-xl">
                <FaWrench />
              </span>
              <span className="text-2xl font-bold">FixMate</span>
            </Link>

            <p className="text-[#D6C7B5] leading-relaxed text-sm max-w-xs">
              Your trusted repair partner. Making home and appliance repairs
              easier, faster, and more reliable.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3 mt-6">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#40372E] text-[#FFF8EC] hover:bg-[#FFC928] hover:text-[#302820] transition-colors"
              >
                <FaFacebookF />
              </a>

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#40372E] text-[#FFF8EC] hover:bg-[#FFC928] hover:text-[#302820] transition-colors"
              >
                <FaInstagram />
              </a>

              <a
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#40372E] text-[#FFF8EC] hover:bg-[#FFC928] hover:text-[#302820] transition-colors"
              >
                <FaXTwitter />
              </a>

              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#40372E] text-[#FFF8EC] hover:bg-[#FFC928] hover:text-[#302820] transition-colors"
              >
                <FaLinkedinIn />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-[#FFC928] mb-5">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm text-[#D6C7B5]">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#FFC928] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Categories */}
          <div>
            <h3 className="text-lg font-semibold text-[#FFC928] mb-5">
              Popular Categories
            </h3>

            <ul className="space-y-3 text-sm text-[#D6C7B5]">
              {popularCategories.map((category) => (
                <li key={category}>
                  <Link
                    href="/services"
                    className="hover:text-[#FFC928] transition-colors"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold text-[#FFC928] mb-5">
              Get in Touch
            </h3>

            <ul className="space-y-4 text-sm text-[#D6C7B5]">
              <li className="flex items-start gap-3">
                <FaEnvelope className="text-[#FFC928] mt-1 shrink-0" />
                <a
                  href="mailto:support@fixmate.com"
                  className="hover:text-[#FFC928] transition-colors"
                >
                  support@fixmate.com
                </a>
              </li>

              <li className="flex items-start gap-3">
                <FaPhone className="text-[#FFC928] mt-1 shrink-0" />
                <a
                  href="tel:+8801700000000"
                  className="hover:text-[#FFC928] transition-colors"
                >
                  +880 1700-000000
                </a>
              </li>

              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="text-[#FFC928] mt-1 shrink-0" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-[#51463A] mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#BBAE9F]">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} FixMate. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
