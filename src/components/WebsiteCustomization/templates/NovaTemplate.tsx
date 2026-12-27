"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, ChevronDown, Clock, ImageIcon, Mail, MapPin, Phone, Quote } from "lucide-react";
import { Sora } from "next/font/google";
import { CSSProperties, ReactNode } from "react";
import {
  FALLBACK_YEAR,
  PARENT_LOGIN_HREF,
  eventDate,
  eventItems,
  faqItems,
  initials,
  mixHex,
  onColor,
  shade,
  teamMembers,
  testimonialItems,
  tint,
} from "./shared";
import { TemplateProps } from "./types";

const sora = Sora({ subsets: ["latin"], display: "swap" });

const NIGHT = "#080b22";
const DEEP = "#0d1233";
const DAY = "#f4f5ff";
const DAY_INK = "#0b1030";
const WRAP = "mx-auto w-full max-w-360";
const PAD = "px-5 @3xl:px-12";

// A colour at a given opacity (0-255), valid for any CSS colour, not just 6-digit hex.
const alpha = (color: string, byte: number) => `color-mix(in srgb, ${color} ${Math.round((byte / 255) * 100)}%, transparent)`;

// A fixed scatter of tiny stars made only of radial gradients, so there are no images to load.
const STARS: CSSProperties = {
  backgroundImage: [
    "radial-gradient(1.5px 1.5px at 8% 14%, rgba(255,255,255,0.9), transparent)",
    "radial-gradient(1px 1px at 22% 62%, rgba(255,255,255,0.7), transparent)",
    "radial-gradient(1.5px 1.5px at 35% 28%, rgba(255,255,255,0.8), transparent)",
    "radial-gradient(1px 1px at 47% 80%, rgba(255,255,255,0.6), transparent)",
    "radial-gradient(2px 2px at 58% 18%, rgba(255,255,255,0.9), transparent)",
    "radial-gradient(1px 1px at 69% 52%, rgba(255,255,255,0.7), transparent)",
    "radial-gradient(1.5px 1.5px at 78% 86%, rgba(255,255,255,0.8), transparent)",
    "radial-gradient(1px 1px at 91% 34%, rgba(255,255,255,0.7), transparent)",
    "radial-gradient(1.5px 1.5px at 15% 90%, rgba(255,255,255,0.6), transparent)",
    "radial-gradient(1px 1px at 96% 70%, rgba(255,255,255,0.8), transparent)",
  ].join(","),
  backgroundSize: "340px 340px",
};

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `linear-gradient(145deg, ${shade(color, 55)}, #1b1f5e)` }}
  >
    <ImageIcon className="size-7 text-white/60" strokeWidth={1.25} />
  </div>
);

const CtaButton = ({
  interactive,
  color,
  children,
  className = "",
}: {
  interactive: boolean;
  color: string;
  children: ReactNode;
  className?: string;
}) => {
  const classes = `inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-shadow ${className}`;
  const style: CSSProperties = {
    backgroundColor: tint(color, 80),
    color: onColor(mixHex(color, "#ffffff", 80), NIGHT),
    boxShadow: `0 0 28px ${color}`,
  };
  const content = (
    <>
      {children}
      <ArrowRight className="size-4" />
    </>
  );
  return interactive ? (
    <a href={PARENT_LOGIN_HREF} className={classes} style={style}>
      {content}
    </a>
  ) : (
    <button type="button" className={classes} style={style}>
      {content}
    </button>
  );
};

const Section = ({ id, dark, children }: { id: string; dark: boolean; children: ReactNode }) => (
  <section
    id={id}
    className="relative overflow-hidden"
    style={dark ? { backgroundColor: DEEP, color: "#fff", ...STARS } : { backgroundColor: DAY, color: DAY_INK }}
  >
    <div className={`${WRAP} ${PAD} relative py-16 @3xl:py-24`}>{children}</div>
  </section>
);

const Heading = ({
  eyebrow,
  title,
  subtitle,
  dark,
  primary,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark: boolean;
  primary: string;
}) => (
  <div className="mx-auto mb-10 max-w-2xl text-center @2xl:mb-14">
    <div
      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase"
      style={{ color: dark ? tint(primary, 55) : shade(primary, 45) }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: dark ? tint(primary, 55) : primary, boxShadow: `0 0 10px ${primary}` }} />
      {eyebrow}
    </div>
    <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight wrap-break-word @2xl:text-5xl">{title}</h2>
    {subtitle && (
      <p className={`mt-4 text-base leading-relaxed wrap-break-word @2xl:text-lg ${dark ? "text-slate-300" : "text-slate-600"}`}>{subtitle}</p>
    )}
  </div>
);

// Concentric rings around a round "planet" photo, with two small moons riding the rings.
const Orbit = ({ src, alt, primary }: { src: string; alt: string; primary: string }) => (
  <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden">
    <div className="absolute inset-0 rounded-full border border-white/15" />
    <div className="absolute inset-[7%] rounded-full border border-dashed border-white/20" />
    <div className="absolute inset-[14%] rounded-full border" style={{ borderColor: alpha(primary, 0x88) }} />
    <span
      className="absolute top-[14.5%] left-[85%] size-3 rounded-full"
      style={{ backgroundColor: tint(primary, 60), boxShadow: `0 0 16px 4px ${primary}` }}
    />
    <span className="absolute top-[78%] left-[8%] size-2 rounded-full bg-white/80" />
    <div
      className="absolute inset-[22%] overflow-hidden rounded-full border-4 border-white/20"
      style={{ boxShadow: `0 0 70px 6px ${alpha(primary, 0x77)}` }}
    >
      {src ? <img src={src} alt={alt} className="size-full object-cover" /> : <Placeholder color={primary} className="size-full" />}
    </div>
  </div>
);

export const NovaTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const events = eventItems(config);
  const faqs = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const name = schoolIdentity.name || "Your School";
  const glow = tint(primary, 55);

  const navLinks = [
    about.visible && { label: "About", href: "#about" },
    members.length > 0 && { label: "Team", href: "#team" },
    gallery.visible && { label: "Gallery", href: "#gallery" },
    news.visible && { label: "News", href: "#news" },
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
    contact.address && { label: "Address", icon: MapPin, body: <>{contact.address}</> },
    phones.length > 0 && { label: "Phone", icon: Phone, body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { label: "Email", icon: Mail, body: <>{contact.email}</> },
    hours.length > 0 && { label: "Office hours", icon: Clock, body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { label: string; icon: typeof MapPin; body: ReactNode }[];

  const heroText = (centered: boolean) => (
    <div className={`min-w-0 ${centered ? "mx-auto max-w-3xl text-center" : ""}`}>
      <span
        className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide"
        style={{ color: glow }}
      >
        <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: glow, boxShadow: `0 0 8px ${primary}` }} />
        <span className="truncate">{schoolIdentity.motto || "Explore. Discover. Grow."}</span>
      </span>
      <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight wrap-break-word @2xl:text-6xl @4xl:text-7xl">
        {hero.headline || "Welcome to our school"}
      </h1>
      {hero.subtitle && (
        <p className={`mt-5 text-base leading-relaxed wrap-break-word text-slate-300 @2xl:text-lg ${centered ? "mx-auto max-w-xl" : "max-w-lg"}`}>
          {hero.subtitle}
        </p>
      )}
      {hero.buttonText && (
        <div className="mt-8">
          <CtaButton interactive={interactive} color={primary}>
            {hero.buttonText}
          </CtaButton>
        </div>
      )}
    </div>
  );

  return (
    <div className={`${sora.className} w-full antialiased`} style={{ backgroundColor: NIGHT, color: "#fff" }}>
      {/* Navbar */}
      <header className="relative border-b border-white/10" style={{ backgroundColor: NIGHT }}>
        <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-4`}>
          <div className="flex min-w-0 items-center gap-3">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-9 shrink-0 rounded-full border border-white/20 object-cover" />
            ) : (
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                style={{
                  backgroundColor: tint(primary, 80),
                  color: onColor(mixHex(primary, "#ffffff", 80), NIGHT),
                  boxShadow: `0 0 18px ${primary}`,
                }}
              >
                {name.charAt(0)}
              </span>
            )}
            <span className="truncate text-sm font-semibold tracking-tight @2xl:text-base">{name}</span>
          </div>
          <nav className="hidden items-center gap-7 text-sm text-slate-300 @4xl:flex">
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
          <div className="hidden shrink-0 @xl:block">
            <CtaButton interactive={interactive} color={primary} className="py-2.5">
              {hero.buttonText || "Parent login"}
            </CtaButton>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative overflow-hidden" style={{ backgroundColor: NIGHT, ...STARS }}>
            {hero.backgroundImageUrl && (
              <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover opacity-40" />
            )}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(ellipse at 50% 100%, ${alpha(primary, 0x55)}, transparent 60%), linear-gradient(${NIGHT}cc, ${NIGHT}ee)`,
              }}
            />
            <div className="absolute top-1/2 left-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
            <div className="absolute top-1/2 left-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/15" />
            <div className={`${WRAP} ${PAD} relative py-20 @3xl:py-32`}>{heroText(true)}</div>
          </section>
        ) : (
          <section className="relative overflow-hidden" style={{ backgroundColor: NIGHT, ...STARS }}>
            <div
              className="absolute inset-0"
              style={{ backgroundImage: `radial-gradient(circle at 75% 45%, ${alpha(primary, 0x44)}, transparent 55%)` }}
            />
            <div
              className={`${WRAP} ${PAD} relative grid grid-cols-1 items-center gap-12 py-14 @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @3xl:py-24`}
            >
              {heroText(false)}
              <Orbit src={hero.backgroundImageUrl} alt="hero" primary={primary} />
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <Section id="about" dark={false}>
          <Heading eyebrow="About us" title={about.title || "About Us"} dark={false} primary={primary} />
          {about.text && (
            <p className="mx-auto max-w-3xl text-center text-base leading-relaxed wrap-break-word text-slate-700 @2xl:text-lg">{about.text}</p>
          )}
          {about.stats.length > 0 && (
            <dl
              className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 rounded-3xl px-5 py-10 text-white @3xl:grid-cols-4 @3xl:px-10"
              style={{
                backgroundImage: `radial-gradient(circle at 50% 0%, ${alpha(primary, 0x66)}, transparent 70%), linear-gradient(${NIGHT}, ${DEEP})`,
              }}
            >
              {about.stats.map(stat => (
                <div key={stat.id} className="flex min-w-0 flex-col items-center text-center">
                  <dd
                    className="flex size-24 items-center justify-center rounded-full border border-white/20 px-2 text-xl font-semibold wrap-anywhere @2xl:size-28 @2xl:text-2xl"
                    style={{ boxShadow: `0 0 28px ${alpha(primary, 0x66)} inset` }}
                  >
                    {stat.value || "0"}
                  </dd>
                  <dt className="mt-3 text-sm wrap-break-word text-slate-300">{stat.label || "Label"}</dt>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section id="team" dark>
          <Heading eyebrow="Our crew" title={team.title || "Meet Our Team"} subtitle={team.subtitle} dark primary={primary} />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 @3xl:grid-cols-3 @4xl:grid-cols-4">
            {members.map(member => (
              <li key={member.id} className="flex min-w-0 flex-col items-center text-center">
                <div className="rounded-full border border-white/20 p-1.5" style={{ boxShadow: `0 0 30px ${alpha(primary, 0x55)}` }}>
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="size-24 rounded-full object-cover @2xl:size-32" />
                  ) : (
                    <div
                      className="flex size-24 items-center justify-center rounded-full text-2xl font-semibold text-white @2xl:size-32"
                      style={{ backgroundImage: `linear-gradient(145deg, ${shade(primary, 60)}, #1b1f5e)` }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <div className="mt-4 text-base font-semibold wrap-break-word @2xl:text-lg">{member.name || "Team Member"}</div>
                {member.role && (
                  <div className="mt-1 text-xs font-medium tracking-wide wrap-break-word uppercase" style={{ color: glow }}>
                    {member.role}
                  </div>
                )}
                {member.bio && <p className="mt-2 line-clamp-4 text-sm leading-relaxed wrap-break-word text-slate-300">{member.bio}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <Section id="gallery" dark={false}>
          <Heading eyebrow="Gallery" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} dark={false} primary={primary} />
          <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-3 @3xl:gap-6">
            {gallery.images.map(image => (
              <figure key={image.id} className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="aspect-4/3 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full" />
                )}
                {image.title && <figcaption className="px-4 py-3 text-sm font-medium wrap-break-word">{image.title}</figcaption>}
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <Section id="testimonials" dark>
          <Heading eyebrow="Transmissions" title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} dark primary={primary} />
          <div className="grid grid-cols-1 gap-5 @3xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
            {quotes.map(item => (
              <figure key={item.id} className="flex min-w-0 flex-col rounded-3xl border border-white/10 bg-white/5 p-6 @2xl:p-8">
                <Quote className="size-7" style={{ color: glow }} />
                <blockquote className="mt-4 flex-1 text-base leading-relaxed wrap-break-word text-slate-100">{item.quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full border border-white/20 object-cover" />
                  ) : (
                    <span
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                      style={{ backgroundColor: tint(primary, 80), color: onColor(mixHex(primary, "#ffffff", 80), NIGHT) }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && <span className="block text-xs wrap-break-word text-slate-300">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* News */}
      {news.visible && (
        <Section id="news" dark={false}>
          <Heading eyebrow="Mission log" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} dark={false} primary={primary} />
          <div className="grid grid-cols-1 gap-5 @3xl:grid-cols-2 @4xl:grid-cols-3">
            {news.items.map(item => (
              <article key={item.id} className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="aspect-16/10 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-16/10 w-full" />
                )}
                <div className="p-5 @2xl:p-6">
                  {item.date && (
                    <span
                      className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                      style={{ backgroundColor: tint(primary, 14), color: shade(primary, 45) }}
                    >
                      {item.date}
                    </span>
                  )}
                  <h3 className="mt-3 text-lg leading-snug font-semibold wrap-break-word">{item.title || "News Item"}</h3>
                  {item.body && <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word text-slate-600">{item.body}</p>}
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Events */}
      {events.length > 0 && (
        <Section id="events" dark>
          <Heading
            eyebrow="Flight schedule"
            title={config.events.title || "Upcoming Events"}
            subtitle={config.events.subtitle}
            dark
            primary={primary}
          />
          <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-5 @3xl:grid-cols-2">
            {events.map((item, i) => {
              const date = eventDate(item.date);
              return (
                <li
                  key={item.id}
                  className={`flex min-w-0 items-start gap-4 rounded-3xl border border-white/10 bg-white/5 p-5 @2xl:p-6 ${events.length % 2 === 1 && i === events.length - 1 ? "@3xl:col-span-2" : ""}`}
                >
                  {date.day ? (
                    <div
                      className="flex size-16 shrink-0 flex-col items-center justify-center rounded-full border border-white/20 @2xl:size-20"
                      style={{ boxShadow: `0 0 28px ${alpha(primary, 0x66)} inset` }}
                    >
                      <span className="text-xl leading-none font-semibold @2xl:text-2xl">{date.day}</span>
                      <span className="mt-1 text-xs font-medium tracking-wide uppercase" style={{ color: glow }}>
                        {date.month}
                      </span>
                    </div>
                  ) : (
                    date.long && (
                      <span
                        className="max-w-32 shrink-0 rounded-full border border-white/20 px-3 py-1 text-xs font-medium wrap-break-word"
                        style={{ color: glow }}
                      >
                        {date.long}
                      </span>
                    )
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg leading-snug font-semibold wrap-break-word">{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-200">
                        {item.time && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Clock className="size-4 shrink-0" style={{ color: glow }} aria-hidden="true" />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-4 shrink-0" style={{ color: glow }} aria-hidden="true" />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && <p className="mt-2 text-sm leading-relaxed wrap-break-word text-slate-300">{item.description}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <Section id="admissions" dark>
          <Heading eyebrow="Join the mission" title={admissions.title || "Admissions"} subtitle={admissions.description} dark primary={primary} />
          {requirements.length > 0 && (
            <ul className="mx-auto grid max-w-3xl grid-cols-1 gap-3 @2xl:grid-cols-2">
              {requirements.map((req, i) => (
                <li key={i} className="flex min-w-0 items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: glow, boxShadow: `0 0 10px ${primary}` }} />
                  <span className="min-w-0 wrap-break-word">{req}</span>
                </li>
              ))}
            </ul>
          )}
          {classRows.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
              {classRows.map(row => (
                <div
                  key={row.id}
                  className="min-w-0 rounded-3xl border border-white/10 p-5"
                  style={{ backgroundImage: `linear-gradient(160deg, ${alpha(primary, 0x33)}, transparent 70%)` }}
                >
                  <div className="text-lg font-semibold wrap-break-word">{row.name || "Class"}</div>
                  <div className="mt-1 text-sm wrap-break-word text-slate-300">{row.ageRange ? `Ages ${row.ageRange}` : "-"}</div>
                  <div className="mt-4 inline-flex rounded-full border border-white/20 px-3 py-1 text-xs font-medium" style={{ color: glow }}>
                    {row.spots ? `${row.spots} places` : "Places TBC"}
                  </div>
                </div>
              ))}
            </div>
          )}
          {admissions.buttonText && (
            <div className="mt-10 text-center">
              <CtaButton interactive={interactive} color={primary}>
                {admissions.buttonText}
              </CtaButton>
            </div>
          )}
        </Section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <Section id="faq" dark={false}>
          <Heading
            eyebrow="Mission briefing"
            title={config.faq.title || "Frequently Asked Questions"}
            subtitle={config.faq.subtitle}
            dark={false}
            primary={primary}
          />
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            {faqs.map((item, i) => (
              <details key={item.id} open={i === 0} className="group min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 @2xl:px-6 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: tint(primary, 14), color: shade(primary, 45) }}
                  >
                    <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </span>
                </summary>
                {item.answer && (
                  <p className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-slate-700 @2xl:px-6 @2xl:text-base">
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
        <Section id="contact" dark={false}>
          <Heading eyebrow="Get in touch" title={contact.title || "Contact Us"} dark={false} primary={primary} />
          {contactItems.length > 0 && (
            <dl className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-4">
              {contactItems.map(item => (
                <div key={item.label} className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                  <span
                    className="mx-auto flex size-12 items-center justify-center rounded-full"
                    style={{ backgroundColor: shade(primary, 70), boxShadow: `0 0 20px ${alpha(primary, 0x66)}` }}
                  >
                    <item.icon className="size-5 text-white" />
                  </span>
                  <dt className="mt-4 text-xs font-semibold tracking-[0.15em] text-slate-600 uppercase">{item.label}</dt>
                  <dd className="mt-2 text-sm leading-relaxed wrap-break-word @2xl:text-base">{item.body}</dd>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="relative overflow-hidden border-t border-white/10" style={{ backgroundColor: NIGHT, ...STARS }}>
          <div className={`${WRAP} ${PAD} relative flex flex-col items-center gap-2 py-10 text-center`}>
            <div className="text-lg font-semibold wrap-break-word">{name}</div>
            <div className="text-xs wrap-break-word text-slate-300 @2xl:text-sm">
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
