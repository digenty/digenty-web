"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, Clock, ImageIcon, MapPin, Minus, Plus, Quote } from "lucide-react";
import { Bricolage_Grotesque } from "next/font/google";
import { CSSProperties, ReactNode } from "react";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

// The earth palette. The school's primary colour is layered on top of it as the main accent.
const SAND = "#fbf3e6";
const SAND_DEEP = "#f3e4cb";
const BROWN = "#2b1a12";
const BROWN_SOFT = "#5a4235";
const OCHRE = "#e3a02e";
const INDIGO = "#2c3a7a";
const CLAY = "#8a3a1c"; // dark terracotta, readable as text on sand

const WRAP = "mx-auto w-full max-w-360";
const PAD = "px-5 @3xl:px-12";

// Woven borders, built from gradients only. Each returns the inline style for a thin decorative strip.
const zigzag = (fg: string, bg: string): CSSProperties => ({
  backgroundColor: bg,
  backgroundImage: `linear-gradient(135deg, ${fg} 25%, transparent 25%), linear-gradient(225deg, ${fg} 25%, transparent 25%)`,
  backgroundSize: "22px 22px",
});

const woven = (a: string, b: string, c: string): CSSProperties => ({
  backgroundImage: `repeating-linear-gradient(90deg, ${a} 0 18px, ${BROWN} 18px 22px, ${b} 22px 40px, ${BROWN} 40px 44px, ${c} 44px 52px, ${BROWN} 52px 56px)`,
});

const Band = ({ primary, variant = "woven" }: { primary: string; variant?: "woven" | "zigzag" }) =>
  variant === "woven" ? (
    <div aria-hidden className="h-2.5 w-full" style={woven(primary, OCHRE, INDIGO)} />
  ) : (
    <div aria-hidden className="h-3 w-full" style={zigzag(primary, SAND)} />
  );

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `linear-gradient(160deg, ${tint(color, 22)}, ${tint(OCHRE, 40)})` }}
  >
    <ImageIcon className="size-7" style={{ color: shade(color, 60) }} strokeWidth={1.5} />
  </div>
);

// Solid button on light backgrounds, ochre on dark ones. A real link only on the public site.
const Cta = ({
  interactive,
  primary,
  children,
  onDark = false,
}: {
  interactive: boolean;
  primary: string;
  children: ReactNode;
  onDark?: boolean;
}) => {
  const classes = "inline-flex max-w-full items-center gap-2.5 rounded-full px-6 py-3 text-sm font-bold wrap-break-word @2xl:px-8 @2xl:py-3.5";
  const style: CSSProperties = onDark
    ? { backgroundColor: OCHRE, color: BROWN, boxShadow: `4px 4px 0 ${primary}` }
    : { backgroundColor: shade(primary, 75), color: "#fff", boxShadow: `4px 4px 0 ${OCHRE}` };
  const content = (
    <>
      <span className="min-w-0">{children}</span>
      <ArrowRight className="size-4 shrink-0" />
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

// A sun disc: concentric rings of ochre and primary, used behind the hero and in section headers.
const Sun = ({ primary, className = "" }: { primary: string; className?: string }) => (
  <div
    aria-hidden
    className={`rounded-full ${className}`}
    style={{
      backgroundImage: `radial-gradient(circle, ${OCHRE} 0 38%, transparent 38% 44%, ${tint(OCHRE, 70)} 44% 62%, transparent 62% 68%, ${tint(primary, 35)} 68% 100%)`,
    }}
  />
);

const SectionHead = ({
  label,
  title,
  subtitle,
  primary,
  light = false,
}: {
  label: string;
  title: string;
  subtitle?: string;
  primary: string;
  light?: boolean;
}) => (
  <div className="mb-10 max-w-3xl @2xl:mb-14">
    <div className="flex items-center gap-3">
      <span aria-hidden className="size-3 shrink-0 rotate-45" style={{ backgroundColor: light ? OCHRE : primary }} />
      <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: light ? OCHRE : CLAY }}>
        {label}
      </span>
    </div>
    <h2 className="mt-4 text-3xl leading-[1.05] font-extrabold tracking-tight wrap-break-word @2xl:text-5xl" style={{ color: light ? SAND : BROWN }}>
      {title}
    </h2>
    {subtitle && (
      <p className="mt-4 text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: light ? tint(OCHRE, 30) : BROWN_SOFT }}>
        {subtitle}
      </p>
    )}
  </div>
);

export const SavannaTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#c2562d";
  const name = schoolIdentity.name || "Your School";

  const navLinks = [
    about.visible && { label: "About", href: "#about" },
    members.length > 0 && { label: "Team", href: "#team" },
    gallery.visible && { label: "Gallery", href: "#gallery" },
    news.visible && { label: "News", href: "#news" },
    eventList.length > 0 && { label: "Events", href: "#events" },
    admissions.visible && { label: "Admissions", href: "#admissions" },
    faqList.length > 0 && { label: "FAQ", href: "#faq" },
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
    contact.address && { label: "Find us", body: <>{contact.address}</> },
    phones.length > 0 && { label: "Call us", body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { label: "Write to us", body: <>{contact.email}</> },
    hours.length > 0 && { label: "Office hours", body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { label: string; body: ReactNode }[];

  const heroTitle = hero.headline || "Welcome to our school";
  const eyebrow = schoolIdentity.motto || "Rooted in learning";

  return (
    <div className={`${bricolage.className} w-full antialiased`} style={{ backgroundColor: SAND, color: BROWN }}>
      {/* Navbar */}
      <header style={{ backgroundColor: SAND }}>
        <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-4`}>
          <div className="flex min-w-0 items-center gap-3">
            {schoolIdentity.logoUrl ? (
              <img
                src={schoolIdentity.logoUrl}
                alt="logo"
                className="size-10 shrink-0 rounded-full object-cover ring-2"
                style={{ "--tw-ring-color": OCHRE } as CSSProperties}
              />
            ) : (
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white"
                style={{ backgroundColor: shade(primary, 75), boxShadow: `0 0 0 3px ${OCHRE}` }}
              >
                {name.charAt(0)}
              </span>
            )}
            <span className="truncate text-base font-extrabold tracking-tight @2xl:text-lg">{name}</span>
          </div>
          <nav className="hidden items-center gap-5 text-sm font-semibold @4xl:flex" style={{ color: BROWN_SOFT }}>
            {navLinks.map(link =>
              interactive ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:underline hover:decoration-2 hover:underline-offset-8"
                  style={{ textDecorationColor: primary }}
                >
                  {link.label}
                </a>
              ) : (
                <span key={link.href}>{link.label}</span>
              ),
            )}
          </nav>
          <div className="hidden shrink-0 @xl:block">
            <Cta interactive={interactive} primary={primary}>
              {hero.buttonText || "Parent login"}
            </Cta>
          </div>
        </div>
        <Band primary={primary} />
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative isolate overflow-hidden" style={{ backgroundColor: BROWN }}>
            {hero.backgroundImageUrl ? (
              <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 -z-20 size-full object-cover" />
            ) : (
              <div className="absolute inset-0 -z-20" style={{ backgroundImage: `linear-gradient(135deg, ${shade(primary, 70)}, ${INDIGO})` }} />
            )}
            <div className="absolute inset-0 -z-10" style={{ backgroundColor: "rgba(43, 26, 18, 0.84)" }} />
            <Sun primary={primary} className="absolute -top-24 -right-24 -z-10 size-72 opacity-40 @2xl:-top-32 @2xl:right-12 @2xl:size-120" />
            <div className={`${WRAP} ${PAD} py-20 @2xl:py-32 @3xl:py-40`}>
              <span
                className="inline-block max-w-full rounded-full px-4 py-1.5 text-xs font-bold tracking-[0.16em] wrap-break-word uppercase"
                style={{ backgroundColor: OCHRE, color: BROWN }}
              >
                {eyebrow}
              </span>
              <h1
                className="mt-6 max-w-4xl text-5xl leading-[0.98] font-extrabold tracking-tight wrap-break-word @2xl:text-7xl @4xl:text-8xl"
                style={{ color: SAND }}
              >
                {heroTitle}
              </h1>
              {hero.subtitle && (
                <p className="mt-6 max-w-xl text-base leading-relaxed wrap-break-word @2xl:text-xl" style={{ color: SAND_DEEP }}>
                  {hero.subtitle}
                </p>
              )}
              {hero.buttonText && (
                <div className="mt-9">
                  <Cta interactive={interactive} primary={primary} onDark>
                    {hero.buttonText}
                  </Cta>
                </div>
              )}
            </div>
            <Band primary={primary} variant="zigzag" />
          </section>
        ) : (
          <section className="relative isolate overflow-hidden" style={{ backgroundColor: SAND }}>
            <div
              className={`${WRAP} ${PAD} grid grid-cols-1 items-center gap-x-12 gap-y-12 py-14 @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @3xl:py-24`}
            >
              <div className="min-w-0">
                <span
                  className="inline-block max-w-full rounded-full px-4 py-1.5 text-xs font-bold tracking-[0.16em] wrap-break-word uppercase"
                  style={{ backgroundColor: OCHRE, color: BROWN }}
                >
                  {eyebrow}
                </span>
                <h1 className="mt-6 text-5xl leading-[0.98] font-extrabold tracking-tight wrap-break-word @2xl:text-6xl @4xl:text-7xl">
                  {heroTitle}
                </h1>
                {hero.subtitle && (
                  <p className="mt-6 max-w-lg text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: BROWN_SOFT }}>
                    {hero.subtitle}
                  </p>
                )}
                {hero.buttonText && (
                  <div className="mt-9">
                    <Cta interactive={interactive} primary={primary}>
                      {hero.buttonText}
                    </Cta>
                  </div>
                )}
              </div>
              <div className="relative mx-auto w-full max-w-md min-w-0 @2xl:max-w-none">
                <Sun primary={primary} className="absolute -top-8 -right-8 -z-10 size-56 @2xl:size-80" />
                <div className="rounded-t-full p-2.5" style={{ backgroundColor: BROWN }}>
                  {hero.backgroundImageUrl ? (
                    <img src={hero.backgroundImageUrl} alt="hero" className="aspect-4/5 w-full rounded-t-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="aspect-4/5 w-full rounded-t-full" />
                  )}
                </div>
              </div>
            </div>
            <Band primary={primary} variant="zigzag" />
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about" style={{ backgroundColor: SAND }}>
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Our story" title={about.title || "About Us"} primary={primary} />
            {about.text && (
              <p className="max-w-3xl text-base leading-relaxed wrap-break-word @2xl:text-xl @2xl:leading-relaxed" style={{ color: BROWN_SOFT }}>
                {about.text}
              </p>
            )}
            {about.stats.length > 0 && (
              <dl className="mt-12 grid grid-cols-2 gap-4 @3xl:grid-cols-4 @3xl:gap-6">
                {about.stats.map((stat, i) => (
                  <div
                    key={stat.id}
                    className="min-w-0 rounded-3xl border-2 p-5 @2xl:p-7"
                    style={{
                      borderColor: BROWN,
                      backgroundColor: i % 2 === 0 ? tint(primary, 14) : tint(OCHRE, 28),
                      boxShadow: `5px 5px 0 ${BROWN}`,
                    }}
                  >
                    <dd className="text-4xl font-extrabold tracking-tight wrap-break-word tabular-nums @2xl:text-5xl">{stat.value || "0"}</dd>
                    <dt className="mt-2 text-sm font-semibold wrap-break-word" style={{ color: BROWN_SOFT }}>
                      {stat.label || "Label"}
                    </dt>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" style={{ backgroundColor: SAND_DEEP }}>
          <Band primary={primary} />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="The people" title={team.title || "Meet Our Team"} subtitle={team.subtitle} primary={primary} />
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 @3xl:grid-cols-3 @3xl:gap-x-8 @4xl:grid-cols-4">
              {members.map(member => (
                <li key={member.id} className="min-w-0">
                  <div className="rounded-t-full p-1.5" style={{ backgroundColor: primary }}>
                    {member.photoUrl ? (
                      <img src={member.photoUrl} alt={member.name} className="aspect-3/4 w-full rounded-t-full object-cover" />
                    ) : (
                      <div
                        className="flex aspect-3/4 w-full items-center justify-center rounded-t-full text-4xl font-extrabold"
                        style={{ backgroundColor: tint(OCHRE, 45), color: BROWN }}
                      >
                        {initials(member.name)}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 text-lg leading-tight font-extrabold wrap-break-word">{member.name || "Team Member"}</div>
                  {member.role && (
                    <div className="mt-1 text-xs font-bold tracking-[0.12em] wrap-break-word uppercase" style={{ color: CLAY }}>
                      {member.role}
                    </div>
                  )}
                  {member.bio && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word" style={{ color: BROWN_SOFT }}>
                      {member.bio}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <section id="gallery" style={{ backgroundColor: SAND }}>
          <Band primary={primary} variant="zigzag" />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Moments" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} primary={primary} />
            <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-3 @3xl:gap-6">
              {gallery.images.map((image, i) => (
                <figure key={image.id} className={`min-w-0 ${i % 2 === 1 ? "@2xl:mt-6" : ""}`}>
                  <div
                    className={`overflow-hidden border-2 ${i % 3 === 0 ? "rounded-t-full rounded-b-2xl" : "rounded-2xl"}`}
                    style={{ borderColor: BROWN }}
                  >
                    {image.url ? (
                      <img src={image.url} alt={image.title || "gallery"} className="aspect-4/5 w-full object-cover" />
                    ) : (
                      <Placeholder color={primary} className="aspect-4/5 w-full" />
                    )}
                  </div>
                  {image.title && <figcaption className="mt-2 text-sm font-semibold wrap-break-word">{image.title}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" style={{ backgroundColor: SAND_DEEP }}>
          <Band primary={primary} />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Voices" title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} primary={primary} />
            <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
              {quotes.map(item => (
                <figure
                  key={item.id}
                  className="relative min-w-0 rounded-3xl border-2 bg-white p-6 @2xl:p-8"
                  style={{ borderColor: BROWN, boxShadow: `6px 6px 0 ${primary}` }}
                >
                  <Quote className="size-8" style={{ color: OCHRE }} fill={OCHRE} strokeWidth={0} />
                  <blockquote className="mt-3 text-lg leading-snug font-semibold wrap-break-word @2xl:text-xl">{item.quote}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span
                        className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                        style={{ backgroundColor: tint(primary, 25), color: BROWN }}
                      >
                        {initials(item.author)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold wrap-break-word">{item.author || "Parent"}</span>
                      {item.role && (
                        <span className="block text-xs wrap-break-word" style={{ color: BROWN_SOFT }}>
                          {item.role}
                        </span>
                      )}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && (
        <section id="news" style={{ backgroundColor: SAND }}>
          <Band primary={primary} variant="zigzag" />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Notice board" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} primary={primary} />
            <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-2 @4xl:grid-cols-3">
              {news.items.map(item => (
                <article key={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-3xl border-2 bg-white" style={{ borderColor: BROWN }}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="aspect-16/10 w-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="aspect-16/10 w-full" />
                  )}
                  <div className="min-w-0 p-5 @2xl:p-6">
                    {item.date && (
                      <span
                        className="inline-block max-w-full rounded-full px-3 py-1 text-xs font-bold wrap-break-word"
                        style={{ backgroundColor: tint(OCHRE, 40), color: BROWN }}
                      >
                        {item.date}
                      </span>
                    )}
                    <h3 className="mt-3 text-xl leading-snug font-extrabold wrap-break-word">{item.title || "News Item"}</h3>
                    {item.body && (
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word @2xl:text-base" style={{ color: BROWN_SOFT }}>
                        {item.body}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <section id="events" style={{ backgroundColor: SAND_DEEP }}>
          <Band primary={primary} />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Save the date" title={events.title || "Upcoming Events"} subtitle={events.subtitle} primary={primary} />
            <ul className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @2xl:gap-6">
              {eventList.map((item, i) => {
                const date = eventDate(item.date);
                return (
                  <li
                    key={item.id}
                    className={`flex min-w-0 items-start gap-4 rounded-3xl border-2 bg-white p-4 @2xl:gap-5 @2xl:p-6 ${
                      eventList.length % 2 === 1 && i === eventList.length - 1 ? "@2xl:col-span-2" : ""
                    }`}
                    style={{ borderColor: BROWN, boxShadow: `5px 5px 0 ${i % 2 === 0 ? primary : OCHRE}` }}
                  >
                    {date.day ? (
                      <div
                        className="flex w-16 shrink-0 flex-col items-center rounded-2xl border-2 py-2 @2xl:w-20 @2xl:py-3"
                        style={{ borderColor: BROWN, backgroundColor: tint(OCHRE, 45), color: BROWN }}
                      >
                        <span className="text-3xl leading-none font-extrabold tabular-nums @2xl:text-4xl">{date.day}</span>
                        <span className="mt-1 text-xs font-bold tracking-[0.16em] uppercase">{date.month}</span>
                      </div>
                    ) : (
                      date.long && (
                        <span
                          className="max-w-32 shrink-0 rounded-2xl border-2 px-3 py-2 text-xs font-bold wrap-break-word"
                          style={{ borderColor: BROWN, backgroundColor: tint(OCHRE, 45), color: BROWN }}
                        >
                          {date.long}
                        </span>
                      )
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg leading-snug font-extrabold wrap-break-word @2xl:text-xl">{item.title}</h3>
                      {(item.time || item.location) && (
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold" style={{ color: CLAY }}>
                          {item.time && (
                            <span className="flex min-w-0 items-center gap-1.5">
                              <Clock className="size-4 shrink-0" />
                              <span className="min-w-0 wrap-break-word">{item.time}</span>
                            </span>
                          )}
                          {item.location && (
                            <span className="flex min-w-0 items-center gap-1.5">
                              <MapPin className="size-4 shrink-0" />
                              <span className="min-w-0 wrap-break-word">{item.location}</span>
                            </span>
                          )}
                        </div>
                      )}
                      {item.description && (
                        <p className="mt-2 text-sm leading-relaxed wrap-break-word whitespace-pre-line @2xl:text-base" style={{ color: BROWN_SOFT }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" style={{ backgroundColor: BROWN, color: SAND }}>
          <Band primary={primary} />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Join us" title={admissions.title || "Admissions"} subtitle={admissions.description} primary={primary} light />
            <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] @3xl:gap-14">
              {requirements.length > 0 && (
                <div className="min-w-0">
                  <h3 className="text-sm font-bold tracking-[0.16em] uppercase" style={{ color: OCHRE }}>
                    Requirements
                  </h3>
                  <ol className="mt-5 space-y-3">
                    {requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-4">
                        <span
                          className="flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                          style={{ backgroundColor: OCHRE, color: BROWN }}
                        >
                          {i + 1}
                        </span>
                        <span className="min-w-0 pt-1 text-base wrap-break-word">{req}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {classRows.length > 0 && (
                <div className="min-w-0 rounded-3xl p-5 @2xl:p-7" style={{ backgroundColor: SAND, color: BROWN }}>
                  <table className="w-full table-fixed text-left text-sm @2xl:text-base">
                    <thead>
                      <tr className="border-b-2" style={{ borderColor: BROWN }}>
                        <th className="w-[44%] pb-3 text-xs font-bold tracking-[0.12em] uppercase">Class</th>
                        <th className="pb-3 text-xs font-bold tracking-[0.12em] uppercase">Ages</th>
                        <th className="w-[26%] pb-3 text-right text-xs font-bold tracking-[0.12em] uppercase">Places</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classRows.map(row => (
                        <tr key={row.id} className="border-b" style={{ borderColor: tint(BROWN, 20) }}>
                          <td className="py-3.5 pr-3 align-top font-extrabold wrap-break-word">{row.name || "Class"}</td>
                          <td className="py-3.5 pr-3 align-top wrap-break-word" style={{ color: BROWN_SOFT }}>
                            {row.ageRange || "-"}
                          </td>
                          <td className="py-3.5 text-right align-top font-bold tabular-nums">{row.spots || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            {admissions.buttonText && (
              <div className="mt-10">
                <Cta interactive={interactive} primary={primary} onDark>
                  {admissions.buttonText}
                </Cta>
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <section id="faq" style={{ backgroundColor: SAND_DEEP }}>
          <Band primary={primary} />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Good to know" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} primary={primary} />
            <div className="max-w-4xl space-y-4">
              {faqList.map((item, i) => (
                <details
                  key={item.id}
                  open={i === 0}
                  className="group min-w-0 rounded-3xl border-2 bg-white"
                  style={{ borderColor: BROWN, boxShadow: `4px 4px 0 ${OCHRE}` }}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl p-5 text-base font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-solid @2xl:p-6 @2xl:text-lg [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 wrap-break-word">{item.question}</span>
                    <span
                      aria-hidden
                      className="flex size-8 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: OCHRE, color: BROWN }}
                    >
                      <Plus className="size-4 group-open:hidden" />
                      <Minus className="hidden size-4 group-open:block" />
                    </span>
                  </summary>
                  {item.answer && (
                    <p
                      className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line @2xl:px-6 @2xl:pb-6 @2xl:text-base"
                      style={{ color: BROWN_SOFT }}
                    >
                      {item.answer}
                    </p>
                  )}
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" style={{ backgroundColor: SAND }}>
          <Band primary={primary} variant="zigzag" />
          <div className={`${WRAP} ${PAD} py-16 @3xl:py-24`}>
            <SectionHead label="Say hello" title={contact.title || "Contact Us"} primary={primary} />
            {contactItems.length > 0 && (
              <dl className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @2xl:gap-6 @4xl:grid-cols-4">
                {contactItems.map((item, i) => (
                  <div
                    key={item.label}
                    className="min-w-0 rounded-3xl border-2 p-5 @2xl:p-6"
                    style={{ borderColor: BROWN, backgroundColor: [tint(primary, 14), tint(OCHRE, 28), "#fff", tint(INDIGO, 12)][i % 4] }}
                  >
                    <dt className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: CLAY }}>
                      {item.label}
                    </dt>
                    <dd className="mt-3 text-base leading-snug font-semibold wrap-break-word @2xl:text-lg">{item.body}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer style={{ backgroundColor: INDIGO, color: "#fff" }}>
          <Band primary={primary} />
          <div className={`${WRAP} ${PAD} flex flex-col gap-2 py-8 @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:py-10`}>
            <div className="text-lg font-extrabold tracking-tight wrap-break-word">{name}</div>
            <div className="text-xs wrap-break-word @2xl:text-sm" style={{ color: tint(INDIGO, 80) }}>
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
