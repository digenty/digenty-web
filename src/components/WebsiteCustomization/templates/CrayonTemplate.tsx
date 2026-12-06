"use client";

/* eslint-disable @next/next/no-img-element */
import { Check, ChevronDown, Clock, ImageIcon, Mail, MapPin, Phone } from "lucide-react";
import { Nunito, Patrick_Hand } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const patrick = Patrick_Hand({ subsets: ["latin"], weight: "400", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], display: "swap" });

const INK = "#2b2a33";
const MUTED = "#55525e";
const PAPER = "#fff8e8";
const CRAYONS = ["#ffe27a", "#ffc9d6", "#bfe6ff", "#c8efc0", "#ffd7a8"];
const WRAP = "mx-auto w-full max-w-6xl";
const PAD = "px-5 @3xl:px-10";
const WOBBLE_A = "rounded-[255px_15px_225px_15px/15px_225px_15px_255px]";
const WOBBLE_B = "rounded-[15px_225px_15px_255px/255px_15px_225px_15px]";
const WOBBLE_C = "rounded-[25px_235px_30px_245px/235px_30px_245px_25px]";
const WOBBLES = [WOBBLE_A, WOBBLE_B, WOBBLE_C];
const TILTS = ["-rotate-1", "rotate-1", "rotate-0", "-rotate-2", "rotate-2"];
const HEAD = `${patrick.className} tracking-wide`;

const crayon = (i: number) => CRAYONS[i % CRAYONS.length];
const wobble = (i: number) => WOBBLES[i % WOBBLES.length];
const tilt = (i: number) => TILTS[i % TILTS.length];

// Doodles are decorative only, so they are hidden from assistive tech.
const Star = ({ className = "", color = INK }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 48 48" aria-hidden className={className} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 4l5.5 14 14.5 1-11.5 9.5 4 15L24 35l-12.5 8.5 4-15L4 19l14.5-1z" />
  </svg>
);

const Sun = ({ className = "", color = INK }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 64 64" aria-hidden className={className} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
    <circle cx="32" cy="32" r="11" />
    <path d="M32 6v9M32 49v9M6 32h9M49 32h9M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6" />
  </svg>
);

const Cloud = ({ className = "", color = INK }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 72 44" aria-hidden className={className} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 38C8 38 4 33 4 28s4-9 10-9c1-8 7-14 15-14 7 0 12 4 14 10 7-1 13 4 13 10s-4 13-11 13z" />
  </svg>
);

const Pencil = ({ className = "", color = INK }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 48 48" aria-hidden className={className} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 41l3-11L33 7l8 8L18 38zM10 30l8 8M28 12l8 8" />
  </svg>
);

const Squiggle = ({ className = "", color = INK }: { className?: string; color?: string }) => (
  <svg
    viewBox="0 0 104 12"
    aria-hidden
    preserveAspectRatio="none"
    className={className}
    fill="none"
    stroke={color}
    strokeWidth="3"
    strokeLinecap="round"
  >
    <path d="M3 6q6-8 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0" />
  </svg>
);

// Marker-pen stripe behind the lower half of the words.
const Marker = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <span
    className="box-decoration-clone px-1.5"
    style={{ backgroundImage: `linear-gradient(to bottom, transparent 52%, ${color} 52%, ${color} 92%, transparent 92%)` }}
  >
    {children}
  </span>
);

const Pic = ({ src, alt, color, className = "" }: { src?: string; alt: string; color: string; className?: string }) =>
  src ? (
    <img src={src} alt={alt} className={`object-cover ${className}`} />
  ) : (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ backgroundImage: `linear-gradient(135deg, ${tint(color, 14)}, ${tint(color, 32)})` }}
    >
      <ImageIcon className="size-8" style={{ color: shade(color, 55) }} strokeWidth={1.5} aria-hidden />
    </div>
  );

// A strip of washi tape holding a card to the page.
const Tape = ({ color, className = "" }: { color: string; className?: string }) => (
  <span
    aria-hidden
    className={`absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 -rotate-3 opacity-80 ${className}`}
    style={{ backgroundColor: tint(color, 45) }}
  />
);

const Cta = ({
  interactive,
  color,
  children,
  className = "",
}: {
  interactive: boolean;
  color: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const classes = `${HEAD} inline-flex items-center justify-center border-[3px] border-dashed px-7 py-2.5 text-xl text-white shadow-[4px_4px_0_0_#2b2a33] ${WOBBLE_A} ${className}`;
  const style = { backgroundColor: shade(color, 45), borderColor: INK };
  return interactive ? (
    <a href={PARENT_LOGIN_HREF} className={classes} style={style}>
      {children}
    </a>
  ) : (
    <button type="button" className={classes} style={style}>
      {children}
    </button>
  );
};

const Section = ({
  id,
  title,
  subtitle,
  primary,
  index,
  className = "",
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  primary: string;
  index: number;
  className?: string;
  children?: React.ReactNode;
}) => (
  <section id={id} className={`relative overflow-hidden ${className}`}>
    <div className={`${WRAP} ${PAD} py-14 @3xl:py-20`}>
      <div className="mb-10 text-center @2xl:mb-14">
        <h2 className={`${HEAD} text-4xl leading-tight wrap-break-word @2xl:text-5xl`}>
          <Marker color={tint(primary, 45)}>{title}</Marker>
        </h2>
        <Squiggle className="mx-auto mt-3 h-3 w-28" color={primary} />
        {subtitle && (
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: MUTED }}>
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
    {index % 2 === 0 ? (
      <Star className="absolute top-6 left-4 size-8 -rotate-12 opacity-60 @3xl:left-10" color={primary} />
    ) : (
      <Pencil className="absolute top-6 right-4 size-9 rotate-12 opacity-50 @3xl:right-10" color={INK} />
    )}
  </section>
);

export const CrayonTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const name = schoolIdentity.name || "Your School";

  const images = gallery.images;
  const newsItems = news.items;
  const requirements = admissions.requirements
    .split(",")
    .map(part => part.trim())
    .filter(Boolean);
  const classRows = admissions.classes.filter(c => c.name || c.ageRange || c.spots);
  const phones = contact.phones.filter(p => p.value);
  const hours = contact.officeHours.filter(h => h.value);

  const showAbout = about.visible;
  const showGallery = gallery.visible && images.length > 0;
  const showNews = news.visible && newsItems.length > 0;
  const showAdmissions =
    admissions.visible && (!!admissions.description || requirements.length > 0 || classRows.length > 0 || !!admissions.buttonText);

  const contactItems = [
    contact.address && { key: "address", label: "Find us", icon: MapPin, body: <>{contact.address}</> },
    phones.length > 0 && { key: "phone", label: "Call us", icon: Phone, body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { key: "email", label: "Write to us", icon: Mail, body: <>{contact.email}</> },
    hours.length > 0 && { key: "hours", label: "Office hours", icon: Clock, body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { key: string; label: string; icon: typeof MapPin; body: React.ReactNode }[];
  const showContact = contact.visible && contactItems.length > 0;

  const navLinks = [
    showAbout && { label: "About", href: "#about" },
    members.length > 0 && { label: "Teachers", href: "#team" },
    showGallery && { label: "Gallery", href: "#gallery" },
    showNews && { label: "News", href: "#news" },
    eventList.length > 0 && { label: "Events", href: "#events" },
    showAdmissions && { label: "Admissions", href: "#admissions" },
    faqList.length > 0 && { label: "FAQ", href: "#faq" },
    showContact && { label: "Contact", href: "#contact" },
  ].filter(Boolean) as { label: string; href: string }[];

  const heroImage = (className: string) => (
    <div className="relative">
      <Tape color={primary} />
      <div
        className={`overflow-hidden border-[3px] border-dashed bg-white p-2 ${WOBBLE_B} -rotate-1 shadow-[6px_6px_0_0_rgba(43,42,51,0.18)]`}
        style={{ borderColor: INK }}
      >
        <Pic src={hero.backgroundImageUrl} alt="hero" color={primary} className={`w-full ${WOBBLE_C} ${className}`} />
      </div>
    </div>
  );

  const heroText = (centered: boolean) => (
    <div className={centered ? "mx-auto max-w-3xl text-center" : ""}>
      <div
        className={`${HEAD} inline-block border-2 border-dashed px-4 py-1 text-base ${WOBBLE_A}`}
        style={{ borderColor: primary, backgroundColor: tint(primary, 12) }}
      >
        {schoolIdentity.motto || "Where little minds bloom"}
      </div>
      <h1 className={`${HEAD} mt-5 text-5xl leading-[1.05] wrap-break-word @2xl:text-6xl @4xl:text-7xl`}>
        <Marker color={tint(primary, 40)}>{hero.headline || "Welcome to our school"}</Marker>
      </h1>
      {hero.subtitle && (
        <p className={`mt-6 max-w-xl text-lg leading-relaxed wrap-break-word @2xl:text-xl ${centered ? "mx-auto" : ""}`} style={{ color: MUTED }}>
          {hero.subtitle}
        </p>
      )}
      {hero.buttonText && (
        <div className="mt-8">
          <Cta interactive={interactive} color={primary}>
            {hero.buttonText}
          </Cta>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`${nunito.className} w-full antialiased`}
      style={{
        color: INK,
        backgroundColor: PAPER,
        backgroundImage: "radial-gradient(rgba(43,42,51,0.07) 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    >
      {/* Navbar */}
      <header className="border-b-[3px] border-dashed" style={{ borderColor: INK }}>
        <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-4`}>
          <div className="flex min-w-0 items-center gap-3">
            {schoolIdentity.logoUrl ? (
              <img
                src={schoolIdentity.logoUrl}
                alt="logo"
                className={`size-11 shrink-0 border-2 border-dashed bg-white object-cover ${WOBBLE_A}`}
                style={{ borderColor: INK }}
              />
            ) : (
              <span
                className={`${HEAD} flex size-11 shrink-0 items-center justify-center border-2 border-dashed text-2xl ${WOBBLE_A}`}
                style={{ borderColor: INK, backgroundColor: tint(primary, 30) }}
              >
                {name.charAt(0)}
              </span>
            )}
            <span className={`${HEAD} truncate text-2xl`}>{name}</span>
          </div>
          <nav className="hidden items-center gap-4 text-lg @4xl:flex">
            {navLinks.map(link =>
              interactive ? (
                <a
                  key={link.href}
                  href={link.href}
                  className={`${HEAD} underline decoration-wavy decoration-2 underline-offset-4`}
                  style={{ textDecorationColor: primary }}
                >
                  {link.label}
                </a>
              ) : (
                <span key={link.href} className={HEAD}>
                  {link.label}
                </span>
              ),
            )}
          </nav>
          <div className="hidden shrink-0 @xl:block">
            <Cta interactive={interactive} color={primary} className="py-1.5! text-lg!">
              {hero.buttonText || "Parent login"}
            </Cta>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible && (
        <section className="relative overflow-hidden">
          <Sun className="absolute top-5 right-4 size-14 opacity-70 @3xl:right-12 @3xl:size-20" color="#f5a623" />
          <Cloud className="absolute top-24 left-3 hidden w-20 opacity-50 @2xl:block" color={primary} />
          <Star className="absolute bottom-6 left-6 size-8 rotate-12 opacity-60" color={primary} />
          {hero.layout === "full-image" ? (
            <div className={`${WRAP} ${PAD} relative py-14 @3xl:py-20`}>
              {heroText(true)}
              <div className="mx-auto mt-12 max-w-4xl">{heroImage("h-64 @2xl:h-112")}</div>
            </div>
          ) : (
            <div
              className={`${WRAP} ${PAD} relative grid grid-cols-1 items-center gap-x-12 gap-y-12 py-14 @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @3xl:py-20`}
            >
              <div className="min-w-0">{heroText(false)}</div>
              <div className="min-w-0">{heroImage("aspect-4/5 w-full")}</div>
            </div>
          )}
        </section>
      )}

      {/* About */}
      {showAbout && (
        <Section id="about" title={about.title || "About Us"} primary={primary} index={0}>
          {about.text && (
            <div className={`relative mx-auto max-w-3xl border-[3px] border-dashed bg-white p-6 @2xl:p-10 ${WOBBLE_C}`} style={{ borderColor: INK }}>
              <p className="text-base leading-relaxed wrap-break-word whitespace-pre-line @2xl:text-lg">{about.text}</p>
            </div>
          )}
          {about.stats.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 gap-5 @3xl:grid-cols-4">
              {about.stats.map((stat, i) => (
                <div
                  key={stat.id}
                  className={`min-w-0 border-[3px] border-dashed px-3 py-6 text-center ${wobble(i)} ${tilt(i)}`}
                  style={{ borderColor: INK, backgroundColor: i % 2 === 0 ? tint(primary, 22) : crayon(i) }}
                >
                  <dd className={`${HEAD} text-4xl wrap-break-word @2xl:text-5xl`}>{stat.value || "0"}</dd>
                  <dt className="mt-1 text-sm font-semibold wrap-break-word @2xl:text-base">{stat.label || "Label"}</dt>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section id="team" title={team.title || "Meet Our Teachers"} subtitle={team.subtitle} primary={primary} index={1} className="bg-white/60">
          <div className="grid grid-cols-1 gap-8 @xl:grid-cols-2 @3xl:grid-cols-3">
            {members.map((member, i) => (
              <article
                key={member.id}
                className={`relative min-w-0 border-[3px] border-dashed bg-white p-6 text-center ${wobble(i + 1)} ${tilt(i)}`}
                style={{ borderColor: INK }}
              >
                <div
                  className="mx-auto size-28 overflow-hidden border-[3px] border-dashed"
                  style={{ borderColor: primary, borderRadius: "58% 42% 55% 45% / 46% 56% 44% 54%" }}
                >
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="size-full object-cover" />
                  ) : (
                    <div className={`${HEAD} flex size-full items-center justify-center text-4xl`} style={{ backgroundColor: crayon(i) }}>
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <h3 className={`${HEAD} mt-4 text-2xl wrap-break-word`}>{member.name || "Team Member"}</h3>
                {member.role && (
                  <div className="mt-1 text-sm font-bold wrap-break-word" style={{ color: shade(primary, 50) }}>
                    {member.role}
                  </div>
                )}
                {member.bio && (
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                    {member.bio}
                  </p>
                )}
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Gallery */}
      {showGallery && (
        <Section id="gallery" title={gallery.title || "Our Gallery"} subtitle={gallery.subtitle} primary={primary} index={2}>
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 @md:grid-cols-2 @3xl:grid-cols-3">
            {images.map((image, i) => (
              <figure
                key={image.id}
                className={`relative min-w-0 border-[3px] border-dashed bg-white p-3 pb-4 ${wobble(i)} ${tilt(i + 1)}`}
                style={{ borderColor: INK }}
              >
                <Tape color={crayon(i)} />
                <Pic src={image.url} alt={image.title || "gallery"} color={primary} className={`aspect-4/3 w-full ${WOBBLE_C}`} />
                {image.title && <figcaption className={`${HEAD} mt-3 text-center text-xl wrap-break-word`}>{image.title}</figcaption>}
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <Section
          id="testimonials"
          title={testimonials.title || "What Parents Say"}
          subtitle={testimonials.subtitle}
          primary={primary}
          index={3}
          className="bg-white/60"
        >
          <div className="grid grid-cols-1 gap-8 @3xl:grid-cols-2">
            {quotes.map((item, i) => (
              <figure key={item.id} className={`min-w-0 ${tilt(i + 2)}`}>
                <blockquote
                  className={`${HEAD} relative border-[3px] border-dashed p-6 text-xl leading-snug wrap-break-word @2xl:text-2xl ${wobble(i)}`}
                  style={{ borderColor: INK, backgroundColor: i % 2 === 0 ? tint(primary, 16) : crayon(i) }}
                >
                  <span aria-hidden className="absolute -top-5 left-6 text-6xl leading-none" style={{ color: shade(primary, 50) }}>
                    “
                  </span>
                  {item.quote}
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 pl-4">
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.author}
                      className="size-12 shrink-0 rounded-full border-2 border-dashed object-cover"
                      style={{ borderColor: INK }}
                    />
                  ) : (
                    <span
                      className={`${HEAD} flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-dashed text-lg`}
                      style={{ borderColor: INK, backgroundColor: crayon(i + 2) }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block font-bold wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && (
                      <span className="block text-sm wrap-break-word" style={{ color: MUTED }}>
                        {item.role}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* News */}
      {showNews && (
        <Section id="news" title={news.title || "News & Updates"} subtitle={news.subtitle} primary={primary} index={4}>
          <div className="grid grid-cols-1 gap-8 @3xl:grid-cols-2">
            {newsItems.map((item, i) => (
              <article
                key={item.id}
                className={`min-w-0 overflow-hidden border-[3px] border-dashed bg-white ${wobble(i + 2)} ${tilt(i)}`}
                style={{ borderColor: INK }}
              >
                <Pic src={item.imageUrl} alt={item.title} color={primary} className="aspect-16/9 w-full" />
                <div className="p-5 @2xl:p-6">
                  {item.date && (
                    <span
                      className="inline-block px-3 py-0.5 text-xs font-bold"
                      style={{ backgroundColor: crayon(i), borderRadius: "14px 4px 12px 5px" }}
                    >
                      {item.date}
                    </span>
                  )}
                  <h3 className={`${HEAD} mt-2 text-2xl leading-tight wrap-break-word`}>{item.title || "News Item"}</h3>
                  {item.body && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word @2xl:text-base" style={{ color: MUTED }}>
                      {item.body}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <Section id="events" title={events.title || "Upcoming Events"} subtitle={events.subtitle} primary={primary} index={5} className="bg-white/60">
          <ul className="grid grid-cols-1 gap-6 @2xl:grid-cols-2">
            {eventList.map((item, i) => {
              const date = eventDate(item.date);
              return (
                <li
                  key={item.id}
                  className={`flex min-w-0 items-start gap-4 border-[3px] border-dashed bg-white p-5 ${wobble(i)} ${tilt(i)} ${
                    eventList.length % 2 === 1 && i === eventList.length - 1 ? "@2xl:col-span-2 @2xl:mx-auto @2xl:w-full @2xl:max-w-xl" : ""
                  }`}
                  style={{ borderColor: INK }}
                >
                  {date.day ? (
                    <div
                      className="flex w-16 shrink-0 flex-col items-center border-2 border-dashed py-2"
                      style={{ borderColor: INK, backgroundColor: crayon(i), borderRadius: "14px 4px 12px 5px" }}
                    >
                      <span className={`${HEAD} text-3xl leading-none`}>{date.day}</span>
                      <span className="mt-1 text-xs font-bold tracking-wide uppercase">{date.month}</span>
                    </div>
                  ) : (
                    date.long && (
                      <span
                        className="max-w-28 shrink-0 border-2 border-dashed px-2.5 py-1.5 text-xs font-bold wrap-break-word"
                        style={{ borderColor: INK, backgroundColor: crayon(i), borderRadius: "14px 4px 12px 5px" }}
                      >
                        {date.long}
                      </span>
                    )
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className={`${HEAD} text-2xl leading-tight wrap-break-word`}>{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold" style={{ color: MUTED }}>
                        {item.time && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Clock className="size-4 shrink-0" aria-hidden />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-4 shrink-0" aria-hidden />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed wrap-break-word whitespace-pre-line @2xl:text-base" style={{ color: MUTED }}>
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {/* Admissions */}
      {showAdmissions && (
        <Section id="admissions" title={admissions.title || "Admissions"} subtitle={admissions.description} primary={primary} index={5} className="">
          <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @3xl:items-start">
            {requirements.length > 0 && (
              <div className={`min-w-0 -rotate-1 border-[3px] border-dashed bg-white p-6 @2xl:p-8 ${WOBBLE_B}`} style={{ borderColor: INK }}>
                <h3 className={`${HEAD} text-2xl`}>What to bring</h3>
                <ul className="mt-4 space-y-3">
                  {requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-dashed"
                        style={{ borderColor: INK, backgroundColor: crayon(i) }}
                      >
                        <Check className="size-4" strokeWidth={3} aria-hidden />
                      </span>
                      <span className="min-w-0 wrap-break-word">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {classRows.length > 0 && (
              <ul className="grid min-w-0 grid-cols-1 gap-4">
                {classRows.map((row, i) => (
                  <li
                    key={row.id}
                    className={`flex min-w-0 items-center justify-between gap-4 border-[3px] border-dashed px-5 py-4 ${wobble(i)} ${tilt(i + 1)}`}
                    style={{ borderColor: INK, backgroundColor: i % 2 === 0 ? tint(primary, 20) : crayon(i) }}
                  >
                    <div className="min-w-0">
                      <div className={`${HEAD} text-2xl wrap-break-word`}>{row.name || "Class"}</div>
                      {row.ageRange && <div className="text-sm font-semibold wrap-break-word">Ages {row.ageRange}</div>}
                    </div>
                    {row.spots && (
                      <div
                        className={`${HEAD} shrink-0 border-2 border-dashed bg-white px-3 py-1 text-center text-lg ${WOBBLE_A}`}
                        style={{ borderColor: INK }}
                      >
                        {row.spots} places
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {admissions.buttonText && (
            <div className="mt-12 text-center">
              <Cta interactive={interactive} color={primary}>
                {admissions.buttonText}
              </Cta>
            </div>
          )}
        </Section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <Section id="faq" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} primary={primary} index={6}>
          <div className="mx-auto max-w-3xl space-y-5">
            {faqList.map((item, i) => (
              <details
                key={item.id}
                open={i === 0}
                className={`group min-w-0 border-[3px] border-dashed bg-white ${wobble(i)}`}
                style={{ borderColor: INK }}
              >
                <summary
                  className={`${HEAD} flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-xl wrap-break-word focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-dashed @2xl:text-2xl [&::-webkit-details-marker]:hidden`}
                  style={{ outlineColor: INK }}
                >
                  <span className="min-w-0">{item.question}</span>
                  <span
                    aria-hidden
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-dashed"
                    style={{ borderColor: INK, backgroundColor: crayon(i) }}
                  >
                    <ChevronDown className="size-5 transition-transform group-open:rotate-180" strokeWidth={3} />
                  </span>
                </summary>
                {item.answer && (
                  <p className="px-5 pb-5 text-base leading-relaxed wrap-break-word whitespace-pre-line" style={{ color: MUTED }}>
                    {item.answer}
                  </p>
                )}
              </details>
            ))}
          </div>
        </Section>
      )}

      {/* Contact */}
      {showContact && (
        <Section id="contact" title={contact.title || "Say Hello"} primary={primary} index={6} className="bg-white/60">
          <div className="grid grid-cols-1 gap-6 @xl:grid-cols-2">
            {contactItems.map((item, i) => (
              <div
                key={item.key}
                className={`flex min-w-0 items-start gap-4 border-[3px] border-dashed bg-white p-5 ${wobble(i)} ${tilt(i)}`}
                style={{ borderColor: INK }}
              >
                <span
                  className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-dashed"
                  style={{ borderColor: INK, backgroundColor: crayon(i) }}
                >
                  <item.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <div className={`${HEAD} text-xl`}>{item.label}</div>
                  <div className="mt-1 leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                    {item.body}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="relative overflow-hidden" style={{ backgroundColor: INK, color: PAPER }}>
          <Squiggle className="absolute top-0 left-0 h-2 w-full" color={primary} />
          <div className={`${WRAP} ${PAD} flex flex-col items-center gap-3 py-10 text-center @2xl:flex-row @2xl:justify-between @2xl:text-left`}>
            <div className="flex min-w-0 items-center gap-3">
              <Star className="size-6 shrink-0" color={crayon(0)} />
              <span className={`${HEAD} text-2xl wrap-break-word`}>{name}</span>
            </div>
            <div className="min-w-0 text-sm wrap-break-word">
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
