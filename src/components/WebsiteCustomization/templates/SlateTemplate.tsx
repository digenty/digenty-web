"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Clock, ImageIcon, MapPin, Minus, Plus } from "lucide-react";
import { Archivo, Manrope } from "next/font/google";
import { CSSProperties, ReactNode } from "react";
import {
  FALLBACK_YEAR,
  PARENT_LOGIN_HREF,
  eventDate,
  eventItems,
  faqItems,
  initials,
  mixHex,
  readableAccent,
  shade,
  teamMembers,
  testimonialItems,
  tint,
} from "./shared";
import { TemplateProps } from "./types";

const manrope = Manrope({ subsets: ["latin"], display: "swap" });
const archivo = Archivo({ subsets: ["latin"], display: "swap", weight: ["500", "700", "800", "900"] });

const DISPLAY: CSSProperties = { fontFamily: archivo.style.fontFamily };
const INK = "#1c1917";
const WRAP = "mx-auto w-full max-w-360";
const PAD = "px-5 @3xl:px-12";
const LABEL = "text-[0.6875rem] font-bold tracking-[0.22em] uppercase";

const outline = (color: string): CSSProperties => ({ ...DISPLAY, color: "transparent", WebkitTextStroke: `1.5px ${color}` });

const pad2 = (n: number) => String(n).padStart(2, "0");

// A photo that is always grayscale, then pulled toward the school's colour by a tinted overlay.
const Photo = ({ src, alt, color, className = "" }: { src: string; alt: string; color: string; className?: string }) =>
  src ? (
    <div className={`relative overflow-hidden bg-neutral-800 ${className}`}>
      <img src={src} alt={alt} className="absolute inset-0 size-full object-cover contrast-110 grayscale" />
      <div className="absolute inset-0 mix-blend-multiply" style={{ backgroundColor: tint(color, 55) }} />
    </div>
  ) : (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ backgroundImage: `linear-gradient(135deg, #2a2a2a, ${shade(color, 45)})` }}
    >
      <ImageIcon className="size-7 text-white/50" strokeWidth={1.25} />
    </div>
  );

// Square call-to-action. A real link only on the public site, a static button in previews.
const Cta = ({ interactive, children, light = false }: { interactive: boolean; children: ReactNode; light?: boolean }) => {
  const classes = `group inline-flex max-w-full items-stretch text-sm font-bold tracking-[0.12em] uppercase ${
    light ? "bg-white text-[#171717]" : "bg-[#171717] text-white"
  }`;
  const content = (
    <>
      <span className="min-w-0 px-5 py-3.5 text-left wrap-break-word @2xl:px-7">{children}</span>
      <span className="flex w-12 shrink-0 items-center justify-center bg-neutral-300 text-[#171717]">
        <ArrowUpRight className="size-5" />
      </span>
    </>
  );
  return interactive ? (
    <a href={PARENT_LOGIN_HREF} className={classes}>
      {content}
    </a>
  ) : (
    <button type="button" className={classes}>
      {content}
    </button>
  );
};

const Section = ({ id, dark = false, tone = "", children }: { id: string; dark?: boolean; tone?: string; children: ReactNode }) => (
  <section id={id} className={dark ? "bg-[#171717] text-white" : tone || "bg-[#f2f2ef]"}>
    <div className={`${WRAP} ${PAD} py-16 @3xl:py-28`}>{children}</div>
  </section>
);

const Head = ({
  num,
  label,
  title,
  subtitle,
  primary,
  dark = false,
}: {
  num: string;
  label: string;
  title: string;
  subtitle?: string;
  primary: string;
  dark?: boolean;
}) => (
  <div className="mb-10 grid grid-cols-1 gap-x-10 gap-y-4 @2xl:mb-16 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
    <div className="flex items-end gap-4 @2xl:block">
      <div aria-hidden="true" className="text-7xl leading-[0.85] font-black tabular-nums @2xl:text-9xl" style={outline(dark ? "#737373" : "#a8a29e")}>
        {num}
      </div>
      <div className="mb-1 flex items-center gap-3 @2xl:mt-5">
        <span className="h-1 w-8 shrink-0" style={{ backgroundColor: primary }} />
        <span className={`${LABEL} ${dark ? "text-neutral-300" : "text-stone-600"}`}>{label}</span>
      </div>
    </div>
    <div className={`min-w-0 @2xl:border-l @2xl:pl-10 ${dark ? "border-neutral-700" : "border-stone-300"}`}>
      <h2 className="text-4xl leading-[0.95] font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-6xl" style={DISPLAY}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-5 max-w-xl text-base leading-relaxed wrap-break-word ${dark ? "text-neutral-300" : "text-stone-600"}`}>{subtitle}</p>
      )}
    </div>
  </div>
);

export const SlateTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const events = eventItems(config);
  const faqs = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const accentText = readableAccent(mixHex(primary, "#ffffff", 60), "dark-bg", 7);
  const name = schoolIdentity.name || "Your School";

  const order = [
    about.visible && "about",
    members.length > 0 && "team",
    gallery.visible && gallery.images.length > 0 && "gallery",
    quotes.length > 0 && "testimonials",
    news.visible && news.items.length > 0 && "news",
    events.length > 0 && "events",
    admissions.visible && "admissions",
    faqs.length > 0 && "faq",
    contact.visible && "contact",
  ].filter(Boolean) as string[];
  const num = (key: string) => pad2(order.indexOf(key) + 1);

  const navLinks = [
    about.visible && { label: "About", href: "#about" },
    members.length > 0 && { label: "Team", href: "#team" },
    order.includes("gallery") && { label: "Gallery", href: "#gallery" },
    order.includes("news") && { label: "News", href: "#news" },
    events.length > 0 && { label: "Events", href: "#events" },
    admissions.visible && { label: "Admissions", href: "#admissions" },
    faqs.length > 0 && { label: "FAQ", href: "#faq" },
    contact.visible && { label: "Contact", href: "#contact" },
  ].filter(Boolean) as { label: string; href: string }[];

  const requirements = admissions.requirements
    .split(",")
    .map(part => part.trim())
    .filter(Boolean);
  const classRows = admissions.classes.filter(c => c.name || c.ageRange || c.spots);
  const phones = contact.phones.filter(p => p.value);
  const hours = contact.officeHours.filter(h => h.value);
  const contactItems = [
    contact.address && { label: "Address", body: <>{contact.address}</> },
    phones.length > 0 && { label: "Telephone", body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { label: "Email", body: <>{contact.email}</> },
    hours.length > 0 && { label: "Office hours", body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { label: string; body: ReactNode }[];

  const headline = (
    <h1 className="text-5xl leading-[0.9] font-black tracking-tight wrap-break-word text-white uppercase @2xl:text-7xl @4xl:text-8xl" style={DISPLAY}>
      {hero.headline || "Welcome to our school"}
    </h1>
  );
  const motto = (
    <div className="flex items-center gap-3">
      <span className="h-1 w-10 shrink-0" style={{ backgroundColor: primary }} />
      <span className={`${LABEL} min-w-0 wrap-break-word`} style={{ color: accentText }}>
        {schoolIdentity.motto || "Established in learning"}
      </span>
    </div>
  );

  return (
    <div className={`${manrope.className} w-full bg-[#f2f2ef] antialiased`} style={{ color: INK }}>
      {/* Navbar */}
      <header className="border-b border-neutral-800 bg-[#171717] text-white">
        <div className={`${WRAP} ${PAD} flex items-stretch justify-between gap-4`}>
          <div className="flex min-w-0 items-center gap-3 py-4">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-8 shrink-0 object-cover" />
            ) : (
              <span className="flex size-8 shrink-0 items-center justify-center bg-white text-base font-black text-[#171717]" style={DISPLAY}>
                {name.charAt(0)}
              </span>
            )}
            <span className="truncate text-sm font-extrabold tracking-[0.14em] uppercase" style={DISPLAY}>
              {name}
            </span>
          </div>
          <nav className="hidden items-center gap-7 text-xs font-bold tracking-[0.16em] text-neutral-300 uppercase @4xl:flex">
            {navLinks.map(link =>
              interactive ? (
                <a key={link.href} href={link.href} className="hover:text-white">
                  {link.label}
                </a>
              ) : (
                <span key={link.href}>{link.label}</span>
              ),
            )}
          </nav>
          <div className="hidden shrink-0 items-center @xl:flex">
            <Cta interactive={interactive} light>
              {hero.buttonText || "Parent login"}
            </Cta>
          </div>
        </div>
        <div className="h-1" style={{ backgroundColor: primary }} />
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative flex min-h-120 items-end overflow-hidden bg-[#171717] @2xl:min-h-160">
            <Photo src={hero.backgroundImageUrl} alt="hero" color={primary} className="absolute inset-0" />
            <div className="absolute inset-0 bg-linear-to-t from-[#111] via-[#111]/70 to-[#111]/30" />
            <div
              className={`${WRAP} ${PAD} relative grid grid-cols-1 gap-x-12 gap-y-8 pt-32 pb-12 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @3xl:pb-20`}
            >
              <div className="min-w-0 space-y-6">
                {motto}
                {headline}
              </div>
              <div className="flex min-w-0 flex-col justify-end gap-8 @2xl:border-l @2xl:border-white/30 @2xl:pl-8">
                {hero.subtitle && <p className="text-base leading-relaxed wrap-break-word text-neutral-200">{hero.subtitle}</p>}
                {hero.buttonText && (
                  <div>
                    <Cta interactive={interactive} light>
                      {hero.buttonText}
                    </Cta>
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-[#171717]">
            <div className={`${WRAP} ${PAD} grid grid-cols-1 gap-x-12 gap-y-10 py-14 @2xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @3xl:py-24`}>
              <div className="flex min-w-0 flex-col justify-between gap-10 @2xl:min-h-128">
                {motto}
                <div className="space-y-6">
                  {headline}
                  {hero.subtitle && <p className="max-w-md text-base leading-relaxed wrap-break-word text-neutral-300">{hero.subtitle}</p>}
                  {hero.buttonText && (
                    <div className="pt-2">
                      <Cta interactive={interactive} light>
                        {hero.buttonText}
                      </Cta>
                    </div>
                  )}
                </div>
              </div>
              <div className="relative min-w-0 pr-3 pb-3">
                <div className="absolute right-0 bottom-0 size-2/3" style={{ backgroundColor: primary }} />
                <Photo
                  src={hero.backgroundImageUrl}
                  alt="hero"
                  color={primary}
                  className="relative aspect-4/5 w-full @2xl:aspect-auto @2xl:h-full @2xl:min-h-112"
                />
              </div>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <Section id="about">
          <Head num={num("about")} label="About" title={about.title || "About Us"} primary={primary} />
          {about.text && (
            <p
              className="max-w-3xl border-l-4 pl-5 text-lg leading-relaxed wrap-break-word text-stone-700 @2xl:text-2xl @2xl:leading-relaxed"
              style={{ borderColor: primary }}
            >
              {about.text}
            </p>
          )}
          {about.stats.length > 0 && (
            <dl className="mt-14 grid grid-cols-2 border-t border-stone-300 @3xl:grid-cols-4">
              {about.stats.map((stat, i) => (
                <div
                  key={stat.id}
                  className={`min-w-0 border-b border-stone-300 py-6 pr-4 @3xl:border-b-0 ${i > 0 ? "pl-5" : ""} ${i % 2 === 1 ? "border-l" : ""} @3xl:border-l`}
                >
                  <dd
                    className="text-5xl leading-none font-black tracking-tight wrap-break-word tabular-nums @2xl:text-7xl"
                    style={i % 2 ? outline(INK) : DISPLAY}
                  >
                    {stat.value || "0"}
                  </dd>
                  <dt className="mt-4 text-[0.6875rem] font-bold tracking-[0.18em] wrap-break-word text-stone-600 uppercase">
                    {stat.label || "Label"}
                  </dt>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section id="team" tone="bg-[#e7e5e0]">
          <Head num={num("team")} label="Team" title={team.title || "Meet Our Team"} subtitle={team.subtitle} primary={primary} />
          <ul className="grid grid-cols-1 gap-x-6 gap-y-10 @xl:grid-cols-2 @3xl:grid-cols-3">
            {members.map(member => (
              <li key={member.id} className="min-w-0">
                {member.photoUrl ? (
                  <Photo src={member.photoUrl} alt={member.name} color={primary} className="aspect-4/5 w-full" />
                ) : (
                  <div className="flex aspect-4/5 w-full items-center justify-center bg-[#171717]">
                    <span className="text-7xl font-black" style={outline(accentText)}>
                      {initials(member.name)}
                    </span>
                  </div>
                )}
                <div className="mt-4 border-t-4 pt-4" style={{ borderColor: primary }}>
                  <div className="text-xl font-extrabold tracking-tight wrap-break-word uppercase" style={DISPLAY}>
                    {member.name || "Team Member"}
                  </div>
                  {member.role && <div className={`${LABEL} mt-2 wrap-break-word text-stone-600`}>{member.role}</div>}
                  {member.bio && <p className="mt-3 line-clamp-4 text-sm leading-relaxed wrap-break-word text-stone-700">{member.bio}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Gallery */}
      {order.includes("gallery") && (
        <Section id="gallery">
          <Head num={num("gallery")} label="Gallery" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} primary={primary} />
          <div className="grid grid-cols-2 gap-2 @3xl:grid-cols-3 @3xl:gap-3">
            {gallery.images.map((image, i) => (
              <figure key={image.id} className={`relative min-w-0 ${i === 0 ? "col-span-2" : ""}`}>
                <Photo src={image.url} alt={image.title || "gallery"} color={primary} className="h-44 w-full @2xl:h-72" />
                <figcaption className="absolute bottom-0 left-0 flex max-w-full items-stretch bg-[#171717] text-white">
                  <span className="px-2.5 py-1.5 text-xs font-black tabular-nums" style={{ ...DISPLAY, color: accentText }}>
                    {pad2(i + 1)}
                  </span>
                  {image.title && <span className="min-w-0 truncate py-1.5 pr-3 text-xs font-bold tracking-wider uppercase">{image.title}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <Section id="testimonials" dark>
          <Head
            num={num("testimonials")}
            label="Voices"
            title={testimonials.title || "What Parents Say"}
            subtitle={testimonials.subtitle}
            primary={primary}
            dark
          />
          <div className="grid grid-cols-1 border-t border-neutral-700 @3xl:grid-cols-2">
            {quotes.map((item, i) => (
              <figure
                key={item.id}
                className={`flex min-w-0 flex-col justify-between gap-8 border-b border-neutral-700 py-8 @3xl:px-8 ${i % 2 === 0 ? "@3xl:pl-0" : "@3xl:border-l @3xl:pr-0"}`}
              >
                <blockquote>
                  <span aria-hidden="true" className="block text-7xl leading-[0.6] font-black" style={{ ...DISPLAY, color: primary }}>
                    &ldquo;
                  </span>
                  <p className="mt-4 text-lg leading-relaxed wrap-break-word text-neutral-100 @2xl:text-xl">{item.quote}</p>
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  {item.photoUrl ? (
                    <Photo src={item.photoUrl} alt={item.author} color={primary} className="size-12 shrink-0" />
                  ) : (
                    <span
                      className="flex size-12 shrink-0 items-center justify-center bg-neutral-800 text-sm font-black"
                      style={{ ...DISPLAY, color: accentText }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold tracking-wider wrap-break-word uppercase">{item.author || "Parent"}</span>
                    {item.role && <span className="mt-1 block text-xs wrap-break-word text-neutral-400">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* News */}
      {order.includes("news") && (
        <Section id="news">
          <Head num={num("news")} label="News" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} primary={primary} />
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 @2xl:grid-cols-2">
            {news.items.map((item, i) => (
              <article key={item.id} className="min-w-0">
                <div className="relative">
                  <Photo src={item.imageUrl} alt={item.title} color={primary} className="aspect-16/10 w-full" />
                  <span
                    className="absolute top-0 left-0 bg-[#171717] px-3 py-2 text-xl font-black tabular-nums"
                    style={{ ...DISPLAY, color: accentText }}
                  >
                    {pad2(i + 1)}
                  </span>
                </div>
                {item.date && <div className={`${LABEL} mt-5 text-stone-600 tabular-nums`}>{item.date}</div>}
                <h3 className="mt-2 text-2xl leading-tight font-extrabold tracking-tight wrap-break-word uppercase" style={DISPLAY}>
                  {item.title || "News Item"}
                </h3>
                {item.body && <p className="mt-3 line-clamp-3 text-sm leading-relaxed wrap-break-word text-stone-700 @2xl:text-base">{item.body}</p>}
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Events */}
      {events.length > 0 && (
        <Section id="events" dark>
          <Head
            num={num("events")}
            label="Events"
            title={config.events.title || "Upcoming Events"}
            subtitle={config.events.subtitle}
            primary={primary}
            dark
          />
          <ul className="border-t border-neutral-700">
            {events.map(item => {
              const date = eventDate(item.date);
              return (
                <li
                  key={item.id}
                  className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 border-b border-neutral-700 py-6 @2xl:grid-cols-[8rem_minmax(0,1fr)] @2xl:gap-x-8"
                >
                  <div className="min-w-0">
                    {date.day ? (
                      <>
                        <div className="text-5xl leading-none font-black tabular-nums @2xl:text-7xl" style={{ ...DISPLAY, color: accentText }}>
                          {date.day}
                        </div>
                        <div className={`${LABEL} mt-2 text-neutral-300`}>
                          {date.month} {date.year}
                        </div>
                      </>
                    ) : (
                      date.long && <div className={`${LABEL} wrap-break-word text-neutral-300`}>{date.long}</div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl leading-tight font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-3xl" style={DISPLAY}>
                      {item.title}
                    </h3>
                    {(item.time || item.location) && (
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm font-bold text-neutral-200">
                        {item.time && (
                          <span className="flex min-w-0 items-center gap-2">
                            <Clock className="size-4 shrink-0" style={{ color: accentText }} aria-hidden="true" />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-center gap-2">
                            <MapPin className="size-4 shrink-0" style={{ color: accentText }} aria-hidden="true" />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-3 max-w-2xl text-base leading-relaxed wrap-break-word text-neutral-300">{item.description}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <Section id="admissions" tone="bg-[#e7e5e0]">
          <Head
            num={num("admissions")}
            label="Admissions"
            title={admissions.title || "Admissions"}
            subtitle={admissions.description}
            primary={primary}
          />
          {(requirements.length > 0 || classRows.length > 0) && (
            <div className="grid grid-cols-1 gap-x-12 gap-y-12 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
              {requirements.length > 0 && (
                <div className="min-w-0">
                  <div className={`${LABEL} text-stone-600`}>Requirements</div>
                  <ol className="mt-4 border-t-4 border-[#171717]">
                    {requirements.map((req, i) => (
                      <li key={i} className="flex gap-4 border-b border-stone-400 py-4 text-base">
                        <span className="w-8 shrink-0 text-lg font-black tabular-nums" style={DISPLAY}>
                          {pad2(i + 1)}
                        </span>
                        <span className="min-w-0 wrap-break-word">{req}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {classRows.length > 0 && (
                <div className="min-w-0">
                  <div className={`${LABEL} text-stone-600`}>Classes and places</div>
                  <ul className="mt-4 border-t-4" style={{ borderColor: primary }}>
                    {classRows.map(row => (
                      <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-stone-400 py-4">
                        <div className="min-w-0">
                          <div className="text-lg font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-xl" style={DISPLAY}>
                            {row.name || "Class"}
                          </div>
                          {row.ageRange && <div className="mt-1 text-sm wrap-break-word text-stone-600">Ages {row.ageRange}</div>}
                        </div>
                        {row.spots && (
                          <div className="border-l border-stone-400 pl-4 text-right">
                            <div className="text-4xl leading-none font-black tabular-nums" style={DISPLAY}>
                              {row.spots}
                            </div>
                            <div className="mt-1 text-[0.625rem] font-bold tracking-[0.2em] text-stone-600 uppercase">Places</div>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          {admissions.buttonText && (
            <div className="mt-12">
              <Cta interactive={interactive}>{admissions.buttonText}</Cta>
            </div>
          )}
        </Section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <Section id="faq">
          <Head
            num={num("faq")}
            label="FAQ"
            title={config.faq.title || "Frequently Asked Questions"}
            subtitle={config.faq.subtitle}
            primary={primary}
          />
          <div className="border-t-4 border-[#171717]">
            {faqs.map((item, i) => (
              <details key={item.id} open={i === 0} className="group border-b border-stone-400">
                <summary className="flex cursor-pointer list-none items-start gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] @2xl:gap-6 [&::-webkit-details-marker]:hidden">
                  <span className="w-8 shrink-0 text-lg font-black tabular-nums" style={DISPLAY}>
                    {pad2(i + 1)}
                  </span>
                  <span
                    className="min-w-0 flex-1 text-lg leading-snug font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-xl"
                    style={DISPLAY}
                  >
                    {item.question}
                  </span>
                  <span className="flex size-8 shrink-0 items-center justify-center bg-[#171717] text-white group-open:bg-white group-open:text-[#171717] group-open:ring-1 group-open:ring-[#171717]">
                    <Plus className="size-4 group-open:hidden" aria-hidden="true" />
                    <Minus className="hidden size-4 group-open:block" aria-hidden="true" />
                  </span>
                </summary>
                {item.answer && (
                  <p className="pr-12 pb-6 pl-12 text-base leading-relaxed wrap-break-word whitespace-pre-line text-stone-700 @2xl:pl-14">
                    {item.answer}
                  </p>
                )}
              </details>
            ))}
          </div>
        </Section>
      )}

      {/* Contact */}
      {contact.visible && (
        <Section id="contact" dark>
          <Head num={num("contact")} label="Contact" title={contact.title || "Contact Us"} primary={primary} dark />
          {contactItems.length > 0 && (
            <dl className="grid grid-cols-1 border-t border-neutral-700 @xl:grid-cols-2">
              {contactItems.map((item, i) => (
                <div key={item.label} className={`min-w-0 border-b border-neutral-700 py-6 @xl:px-6 ${i % 2 === 0 ? "@xl:pl-0" : "@xl:border-l"}`}>
                  <dt className={LABEL} style={{ color: accentText }}>
                    {item.label}
                  </dt>
                  <dd className="mt-3 text-lg leading-snug wrap-break-word text-neutral-100 @2xl:text-xl">{item.body}</dd>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="border-t-4 bg-[#0f0f0f] text-neutral-300" style={{ borderColor: primary }}>
          <div className={`${WRAP} ${PAD} flex flex-col gap-2 py-8 @2xl:flex-row @2xl:items-center @2xl:justify-between`}>
            <div className="min-w-0 text-sm font-extrabold tracking-[0.14em] wrap-break-word text-white uppercase" style={DISPLAY}>
              {name}
            </div>
            <div className="min-w-0 text-xs wrap-break-word">
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
