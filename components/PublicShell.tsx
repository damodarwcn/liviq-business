"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, LayoutDashboard, LogOut, Mail, MapPin, User } from "lucide-react";
import { apiRequest, getAuthToken, setAuthToken } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { FloatingPlatformReview } from "@/components/FloatingPlatformReview";
import { PlatformChatbot } from "@/components/PlatformChatbot";
import { DynamicIcon } from "@/components/shared/IconPicker";

let cachedPublicData: {
  navMenus: any[];
  footerMenus: any[];
  settings: Record<string, string>;
  categories: any[];
  districts: any[];
} | null = null;

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  const [navMenus, setNavMenus] = useState<any[]>(cachedPublicData?.navMenus || []);
  const [footerMenus, setFooterMenus] = useState<any[]>(cachedPublicData?.footerMenus || []);
  const [settings, setSettings] = useState<Record<string, string>>(cachedPublicData?.settings || {});
  const [categories, setCategories] = useState<any[]>(cachedPublicData?.categories || []);
  const [districts, setDistricts] = useState<any[]>(cachedPublicData?.districts || []);
  const [openMegaId, setOpenMegaId] = useState<number | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [authUser, setAuthUser] = useState<{ name: string; role: string } | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMegaId(null);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    apiRequest<{ data: { user: { name: string; role: string } } }>("/auth/me")
      .then((res) => setAuthUser(res.data.user))
      .catch(() => setAuthUser(null));
  }, []);

  const handleLogout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setAuthToken(null);
    setAuthUser(null);
    setUserMenuOpen(false);
    notify.success("Logged out successfully");
  };

  useEffect(() => {
    if (cachedPublicData) return;
    Promise.all([
      apiRequest<{ data: any[] }>("/shared/menus?module=business&location=navbar"),
      apiRequest<{ data: any[] }>("/shared/menus?module=business&location=footer"),
      apiRequest<{ data: Record<string, string> }>("/shared/settings?module=business"),
      apiRequest<{ data: any[] }>("/shared/categories?module=business"),
      apiRequest<{ data: any[] }>("/shared/addresses/districts"),
    ])
      .then(([nav, foot, set, cats, dist]) => {
        cachedPublicData = {
          navMenus: nav.data || [],
          footerMenus: foot.data || [],
          settings: set.data || {},
          categories: cats.data || [],
          districts: dist.data || [],
        };
        setNavMenus(cachedPublicData.navMenus);
        setFooterMenus(cachedPublicData.footerMenus);
        setSettings(cachedPublicData.settings);
        setCategories(cachedPublicData.categories);
        setDistricts(cachedPublicData.districts);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!settings.site_favicon) return;
    const href = settings.site_favicon.startsWith("http")
      ? settings.site_favicon
      : `http://localhost:8000${settings.site_favicon}`;
    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = href;
  }, [settings.site_favicon]);

  const logoSrc = settings.site_logo
    ? settings.site_logo.startsWith("http")
      ? settings.site_logo
      : `http://localhost:8000${settings.site_logo}`
    : "/logo.png";

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) {
      notify.error("Please enter your email address");
      return;
    }
    if (!agreeTerms) {
      notify.error("Please agree to the terms & conditions");
      return;
    }
    notify.success("Subscribed to Liviq newsletter!");
    setNewsletterEmail("");
  };

  const companyLinks =
    footerMenus.length > 0
      ? footerMenus
      : [
          { title: "About Us", url: "/pages/about-liviq" },
          { title: "Contact Us", url: "/contact" },
          { title: "FAQ", url: "/faqs" },
          { title: "Terms & Conditions", url: "/pages/terms" },
        ];

  const transparentNav = isHome && !scrolled;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Persistent Linkedhill-themed Navbar (Transparent over Home Hero, #5C3B85 on scroll & subpages) */}
      <header
        style={{ backgroundColor: transparentNav ? "transparent" : "#5C3B85" }}
        className={`text-white z-30 border-b border-white/15 transition-colors duration-200 ${
          isHome ? "fixed top-0 left-0 right-0" : "sticky top-0"
        } ${scrolled ? "shadow-md" : ""}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src={logoSrc}
              alt={settings.site_name || "Liviq"}
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </Link>

          <nav ref={navRef} className="hidden md:flex items-center gap-6 text-sm font-medium text-white/90">
            {navMenus.map((m) => {
              const isMega = m.menu_type === "mega_categories" || m.menu_type === "mega_locations";
              if (!isMega) {
                return (
                  <Link
                    key={m.id}
                    href={m.url}
                    className="hover:text-[#E9D5FF] transition"
                  >
                    {m.title}
                  </Link>
                );
              }

              const ids: number[] = Array.isArray(m.mega_item_ids) ? m.mega_item_ids.map(Number) : [];
              const megaItems =
                m.menu_type === "mega_categories"
                  ? ids.length > 0
                    ? categories.filter((c) => ids.includes(Number(c.id)))
                    : categories
                  : ids.length > 0
                  ? districts.filter((d) => ids.includes(Number(d.id)))
                  : districts.slice(0, 16);

              return (
                <div
                  key={m.id}
                  className="relative"
                  onMouseEnter={() => setOpenMegaId(m.id)}
                  onMouseLeave={() => setOpenMegaId(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMegaId(openMegaId === m.id ? null : m.id)}
                    className="inline-flex items-center gap-1 hover:text-[#E9D5FF] transition py-2"
                  >
                    {m.title}
                    <ChevronDown size={14} />
                  </button>

                  {openMegaId === m.id && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-full w-[860px] max-w-[92vw] bg-white text-slate-800 border border-slate-200 rounded-2xl shadow-2xl p-7 z-50">
                      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#5C3B85]">
                          {m.menu_type === "mega_categories" ? "Browse Business Categories" : "Browse Locations"}
                        </p>
                        <Link
                          href={m.menu_type === "mega_categories" ? "/categories" : "/#businesses"}
                          onClick={() => setOpenMegaId(null)}
                          className="text-xs font-semibold text-[#7A3A74] hover:underline"
                        >
                          View All →
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
                        {megaItems.map((item: any) =>
                          m.menu_type === "mega_categories" ? (
                            <Link
                              key={item.id}
                              href={`/categories/${item.slug}`}
                              onClick={() => setOpenMegaId(null)}
                              className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-[#5C3B85]/10 text-sm font-medium text-slate-700 hover:text-[#5C3B85] transition"
                            >
                              <span className="w-8 h-8 rounded-lg bg-[#5C3B85]/10 text-[#5C3B85] flex items-center justify-center shrink-0">
                                <DynamicIcon name={item.icon} size={16} />
                              </span>
                              <span className="truncate">{item.name}</span>
                            </Link>
                          ) : (
                            <Link
                              key={item.id}
                              href={`/?district_id=${item.id}#businesses`}
                              onClick={() => setOpenMegaId(null)}
                              className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-[#5C3B85]/10 text-sm font-medium text-slate-700 hover:text-[#5C3B85] transition"
                            >
                              <span className="w-8 h-8 rounded-lg bg-[#5C3B85]/10 text-[#5C3B85] flex items-center justify-center shrink-0">
                                <MapPin size={15} />
                              </span>
                              <span className="truncate">{item.name}</span>
                            </Link>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div ref={userMenuRef} className="flex items-center gap-2.5 relative">
            {authUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-lg transition"
                >
                  <User size={14} />
                  <span>{authUser.name}</span>
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-slate-800 border border-slate-200 rounded-xl shadow-xl py-1.5 z-50">
                    {authUser.role === "business" && (
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 text-slate-800"
                      >
                        <LayoutDashboard size={14} className="text-[#5C3B85]" /> Dashboard
                      </Link>
                    )}
                    {["superadmin", "staff"].includes(authUser.role) && (
                      <a
                        href="http://localhost:3001"
                        className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 text-slate-800"
                      >
                        <LayoutDashboard size={14} className="text-red-600" /> Superadmin Panel
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 text-left"
                    >
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/dashboard"
                  className="px-3.5 py-2 text-xs font-semibold text-white border border-white/25 rounded-lg hover:bg-white/10 transition"
                >
                  Business Panel
                </Link>
                <Link
                  href="/auth"
                  style={{ backgroundColor: "#7A3A74" }}
                  className="px-3.5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition"
                >
                  Sign In / Join
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      {/* Rich Dark-Purple Overlay Footer */}
      <footer
        style={{
          backgroundColor: "#2C183D",
          backgroundImage:
            "linear-gradient(rgba(38, 20, 56, 0.92), rgba(32, 16, 48, 0.96)), url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=60')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        className="mt-auto text-white pt-12 pb-8 px-4 sm:px-6"
      >
        <div className="max-w-7xl mx-auto">
          {/* Top Row: Logo + Live Help */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/10">
            <Link href="/" className="inline-flex items-center">
              <img
                src={logoSrc}
                alt={settings.site_name || "Liviq"}
                className="h-9 w-auto object-contain brightness-0 invert"
              />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#E9D5FF]">
                <Mail size={18} />
              </div>
              <div className="text-xs">
                <p className="text-[10px] uppercase tracking-wider text-white/60 font-semibold">
                  Need Live Help
                </p>
                <p className="font-semibold text-white">
                  {settings.email || "info@liviq.com"}
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Links & Newsletter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10">
            <div>
              <h4 className="text-base font-bold text-white mb-4">Company</h4>
              <ul className="space-y-3 text-sm text-white/85">
                {companyLinks.map((m: any, i: number) => (
                  <li key={m.id || i}>
                    <Link href={m.url} className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF] transition">
                      <ChevronRight size={14} className="text-white/50" />
                      {m.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-base font-bold text-white mb-4">Explore</h4>
              <ul className="space-y-3 text-sm text-white/85">
                <li>
                  <Link href="/#categories" className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF]">
                    <ChevronRight size={14} className="text-white/50" /> Browse Categories
                  </Link>
                </li>
                <li>
                  <Link href="/#businesses" className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF]">
                    <ChevronRight size={14} className="text-white/50" /> Browse by Location
                  </Link>
                </li>
                <li>
                  <Link href="/#blogs" className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF]">
                    <ChevronRight size={14} className="text-white/50" /> Blogs & Insights
                  </Link>
                </li>
                <li>
                  <Link href="/#stories" className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF]">
                    <ChevronRight size={14} className="text-white/50" /> Business Stories
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-base font-bold text-white mb-4">For Businesses</h4>
              <ul className="space-y-3 text-sm text-white/85">
                <li>
                  <Link href="/auth" className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF]">
                    <ChevronRight size={14} className="text-white/50" /> Claim Your Business
                  </Link>
                </li>
                <li>
                  <Link href="/auth" className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF]">
                    <ChevronRight size={14} className="text-white/50" /> Business Login
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="inline-flex items-center gap-1.5 hover:text-[#E9D5FF]">
                    <ChevronRight size={14} className="text-white/50" /> Business Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-base font-bold text-white mb-3">Newsletter</h4>
              <p className="text-sm text-white/80 mb-3">Sign up to receive the latest articles</p>
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-white/50 focus:outline-none focus:border-[#E9D5FF]"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: "#7A3A74" }}
                  className="w-full py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition"
                >
                  Subscribe
                </button>
                <label className="flex items-start gap-2 text-xs text-white/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 accent-[#7A3A74]"
                  />
                  <span>I have read and agree to the terms & conditions</span>
                </label>
              </form>
            </div>
          </div>

          {/* Bottom Copyright & Socials */}
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/75">
            <p>© 2026 {settings.site_name || "LIVIQ"}. All rights reserved.</p>
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 mr-1">
                Follow Us
              </span>
              {[
                {
                  key: "fb",
                  url: settings.facebook_url,
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                      <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.5l.5-3H13V9.5c0-.28.22-.5.5-.5z" />
                    </svg>
                  ),
                },
                {
                  key: "ig",
                  url: settings.instagram_url,
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                  ),
                },
                {
                  key: "x",
                  url: settings.twitter_url,
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                      <path d="M18.244 2H21l-6.56 7.498L22.2 22h-6.08l-4.76-6.22L5.92 22H3.16l7.02-8.02L1.8 2h6.24l4.3 5.68L18.244 2zm-1.06 18h1.52L7.02 3.9H5.38L17.184 20z" />
                    </svg>
                  ),
                },
                {
                  key: "in",
                  url: settings.linkedin_url,
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                    </svg>
                  ),
                },
              ]
                .filter((s) => s.url)
                .map((s) => (
                  <a
                    key={s.key}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
                  >
                    {s.icon}
                  </a>
                ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Platform Review (Dismissible for 10 minutes) */}
      <FloatingPlatformReview />

      {/* Floating Platform-Only AI Chatbot */}
      <PlatformChatbot />
    </div>
  );
}
