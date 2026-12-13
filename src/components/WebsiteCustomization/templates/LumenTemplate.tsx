"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, ChevronDown, Clock, ImageIcon, Mail, MapPin, Phone } from "lucide-react";
import { Space_Grotesk } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const VOID = "#07080d";
const CARD = "rounded-2xl border border-white/10 bg-white/5";
const MASONRY = ["aspect-[4/5]", "aspect-square", "aspect-[4/3]", "aspect-[3/4]", "aspect-[5/4]"];

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ background: `radial-gradient(circle at 30% 20%, color-mix(in srgb, ${color} 35%, transparent), transparent 70%), #0e1018` }}
  >
    <ImageIcon className="size-7 text-white/40" />
  </div>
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
  const classes = `inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold @2xl:px-6 @2xl:py-3 @2xl:text-base ${className}`;
  const style = { backgroundColor: tint(color, 62), color: VOID, boxShadow: `0 0 32px -4px ${color}` };
  const content = (
    <>
      {children}
      <ArrowUpRight className="size-4" />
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

const Section = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <section id={id} className="px-5 py-12 @3xl:px-12 @3xl:py-20">
    <div className="mx-auto w-full max-w-6xl">{children}</div>
  </section>
);

const Head = ({ num, label, title, subtitle, accent }: { num: string; label: string; title: string; subtitle?: string; accent: string }) => (
  <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
    <span className="font-mono text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>
      {num} / {label}
    </span>
    <h2
      className="bg-clip-text text-3xl leading-tight font-bold tracking-tight wrap-break-word text-transparent @2xl:text-5xl"
      style={{ backgroundImage: `linear-gradient(100deg, #fff 35%, ${accent})` }}
    >
      {title}
    </h2>
    {subtitle && <p className="max-w-2xl text-sm text-zinc-400 @2xl:text-lg">{subtitle}</p>}
  </div>
);

const ContactItem = ({ icon, label, accent, children }: { icon: React.ReactNode; label: string; accent: string; children: React.ReactNode }) => (
  <div className={`${CARD} flex gap-4 p-5 @2xl:p-6`}>
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5" style={{ color: accent }}>
      {icon}
    </span>
    <div className="min-w-0">
      <div className="font-mono text-xs tracking-[0.16em] text-zinc-400 uppercase">{label}</div>
      <div className="mt-1 text-sm font-medium wrap-break-word text-zinc-100 @2xl:text-base">{children}</div>
    </div>
  </div>
);

const EventCard = ({
  event,
  primary,
  accent,
  className = "",
}: {
  event: ReturnType<typeof eventItems>[number];
  primary: string;
  accent: string;
  className?: string;
}) => {
  const date = eventDate(event.date);
  return (
    <article className={`${CARD} flex min-w-0 items-start gap-4 p-5 @2xl:gap-5 @2xl:p-6 ${className}`}>
      {date.day && (
        <div
          className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl border border-white/15 bg-black/40 @2xl:size-20"
          style={{ boxShadow: `0 0 24px -8px ${primary}` }}
        >
          <span className="text-2xl leading-none font-bold tracking-tight @2xl:text-3xl" style={{ color: tint(primary, 75) }}>
            {date.day}
          </span>
          <span className="mt-1 font-mono text-xs tracking-widest uppercase" style={{ color: accent }}>
            {date.month}
          </span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        {!date.day && date.long && (
          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-xs wrap-break-word" style={{ color: accent }}>
            {date.long}
          </span>
        )}
        {date.day && date.year && <span className="font-mono text-xs tracking-widest text-zinc-400 uppercase">{date.year}</span>}
        <h3 className="text-lg font-bold tracking-tight wrap-break-word @2xl:text-xl">{event.title}</h3>
        {(event.time || event.location) && (
          <div className="flex flex-col gap-1 font-mono text-xs text-zinc-300">
            {event.time && (
              <span className="flex min-w-0 items-center gap-1.5">
                <Clock className="size-4 shrink-0" style={{ color: accent }} />
                <span className="min-w-0 wrap-break-word">{event.time}</span>
              </span>
            )}
            {event.location && (
              <span className="flex min-w-0 items-center gap-1.5">
                <MapPin className="size-4 shrink-0" style={{ color: accent }} />
                <span className="min-w-0 wrap-break-word">{event.location}</span>
              </span>
            )}
          </div>
        )}
        {event.description && <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-400">{event.description}</p>}
      </div>
    </article>
  );
};

const FaqRow = ({ item, open, accent }: { item: ReturnType<typeof faqItems>[number]; open: boolean; accent: string }) => (
  <details open={open} className={`${CARD} group`}>
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white @2xl:p-6 [&::-webkit-details-marker]:hidden">
      <span className="min-w-0 text-base font-bold tracking-tight wrap-break-word text-zinc-100 @2xl:text-lg">{item.question}</span>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5" style={{ color: accent }}>
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
      </span>
    </summary>
    {item.answer && (
      <p className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-300 @2xl:px-6 @2xl:pb-6 @2xl:text-base">
        {item.answer}
      </p>
    )}
  </details>
);

export const LumenTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, admissions, faq, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const accent = tint(primary, 45);
  const avatar = `linear-gradient(135deg, ${shade(primary, 75)}, ${shade(primary, 30)})`;
  const heroGradient = `radial-gradient(circle at 25% 20%, ${shade(primary, 80)}, transparent 65%), linear-gradient(135deg, ${shade(primary, 45)}, ${VOID})`;
  const logoName = schoolIdentity.name || "Your School";

  const navLinks = [
    about.visible && { key: "about", label: "About", href: "#about" },
    members.length > 0 && { key: "team", label: "Team", href: "#team" },
    gallery.visible && { key: "gallery", label: "Gallery", href: "#gallery" },
    news.visible && { key: "news", label: "News", href: "#news" },
    eventList.length > 0 && { key: "events", label: "Events", href: "#events" },
    admissions.visible && { key: "admissions", label: "Admissions", href: "#admissions" },
    faqList.length > 0 && { key: "faq", label: "FAQ", href: "#faq" },
    contact.visible && { key: "contact", label: "Contact", href: "#contact" },
  ].filter(Boolean) as { key: string; label: string; href: string }[];

  // "01 / ABOUT" numbering follows the sections that are actually on the page.
  const order = [
    about.visible && "about",
    members.length > 0 && "team",
    gallery.visible && "gallery",
    quotes.length > 0 && "testimonials",
    news.visible && "news",
    eventList.length > 0 && "events",
    admissions.visible && "admissions",
    faqList.length > 0 && "faq",
    contact.visible && "contact",
  ].filter(Boolean);
  const num = (key: string) => String(order.indexOf(key) + 1).padStart(2, "0");

  return (
    <div className={`${grotesk.className} relative w-full overflow-hidden`} style={{ backgroundColor: VOID, color: "#f4f4f5" }}>
      {/* Atmosphere: dot grid and brand glows */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "linear-gradient(to bottom, black, transparent 85%)",
          WebkitMaskImage: "linear-gradient(to bottom, black, transparent 85%)",
        }}
      />
      <div
        className="pointer-events-none absolute -top-40 -right-32 size-130 rounded-full opacity-40"
        style={{ background: `radial-gradient(circle, ${primary}, transparent 65%)` }}
      />
      <div
        className="pointer-events-none absolute top-[40rem] -left-48 size-120 rounded-full opacity-20"
        style={{ background: `radial-gradient(circle, ${primary}, transparent 65%)` }}
      />

      <div className="relative">
        {/* Navbar */}
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-4 @3xl:px-12 @3xl:py-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-9 shrink-0 rounded-lg border border-white/10 object-cover" />
            ) : (
              <div
                className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/15 text-base font-bold text-white"
                style={{ background: avatar, boxShadow: `0 0 20px -2px ${primary}` }}
              >
                {logoName.charAt(0)}
              </div>
            )}
            <span className="truncate text-sm font-bold tracking-tight @2xl:text-lg">{logoName}</span>
          </div>
          <nav className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1 font-mono text-xs text-zinc-300 @4xl:flex">
            {navLinks.map(link =>
              interactive ? (
                <a key={link.key} href={link.href} className="rounded-lg px-3.5 py-2 hover:bg-white/10">
                  {link.label}
                </a>
              ) : (
                <span key={link.key} className="rounded-lg px-3.5 py-2">
                  {link.label}
                </span>
              ),
            )}
          </nav>
          <div className="flex shrink-0 items-center gap-4">
            {interactive ? (
              <a href={PARENT_LOGIN_HREF} className="hidden font-mono text-xs text-zinc-300 @2xl:inline">
                Parent Login
              </a>
            ) : (
              <span className="hidden font-mono text-xs text-zinc-300 @2xl:inline">Parent Login</span>
            )}
            <div className="hidden @xl:block">
              <Cta interactive={interactive} color={primary} className="px-4! py-2! text-sm!">
                {hero.buttonText || "Apply Now"}
              </Cta>
            </div>
          </div>
        </header>

        {/* Hero */}
        {hero.visible &&
          (hero.layout === "full-image" ? (
            <section className="px-3 pt-2 @3xl:px-8">
              <div
                className="relative mx-auto flex min-h-88 w-full max-w-6xl items-end overflow-hidden rounded-3xl border border-white/10 @2xl:min-h-140"
                style={{ boxShadow: `0 0 80px -30px ${primary}` }}
              >
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
                ) : (
                  <div className="absolute inset-0" style={{ background: heroGradient }} />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/50 to-black/10" />
                <div className="relative flex w-full flex-col items-start gap-4 p-6 @2xl:max-w-3xl @2xl:gap-6 @2xl:p-12">
                  <span
                    className="rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-xs backdrop-blur-sm"
                    style={{ color: accent }}
                  >
                    {"> "}
                    {schoolIdentity.motto || "Curiosity, engineered"}
                  </span>
                  <h1 className="text-3xl leading-[1.05] font-bold tracking-tight wrap-break-word text-white @2xl:text-6xl @4xl:text-7xl">
                    {hero.headline || "Welcome to our school"}
                  </h1>
                  {hero.subtitle && <p className="max-w-xl text-sm leading-relaxed text-zinc-200 @2xl:text-lg">{hero.subtitle}</p>}
                  {hero.buttonText && (
                    <Cta interactive={interactive} color={primary}>
                      {hero.buttonText}
                    </Cta>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <section className="px-5 pt-6 @3xl:px-12 @3xl:pt-12">
              <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 @3xl:grid-cols-[1.1fr_1fr] @3xl:gap-12">
                <div className="flex min-w-0 flex-col items-start gap-5 @2xl:gap-6">
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs" style={{ color: accent }}>
                    {"> "}
                    {schoolIdentity.motto || "Curiosity, engineered"}
                  </span>
                  <h1
                    className="bg-clip-text text-4xl leading-[1.04] font-bold tracking-tight wrap-break-word text-transparent @2xl:text-5xl @4xl:text-7xl"
                    style={{ backgroundImage: `linear-gradient(100deg, #fff 45%, ${accent})` }}
                  >
                    {hero.headline || "Welcome to our school"}
                  </h1>
                  {hero.subtitle && <p className="max-w-xl text-base leading-relaxed text-zinc-300 @2xl:text-lg">{hero.subtitle}</p>}
                  {hero.buttonText && (
                    <Cta interactive={interactive} color={primary}>
                      {hero.buttonText}
                    </Cta>
                  )}
                </div>
                <div className="relative">
                  <div
                    className="absolute -inset-3 rounded-[2rem] opacity-50 blur-2xl"
                    style={{ background: `linear-gradient(135deg, ${primary}, transparent)` }}
                  />
                  <div
                    className="relative overflow-hidden rounded-3xl border border-white/15 p-2 backdrop-blur-sm"
                    style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                  >
                    {hero.backgroundImageUrl ? (
                      <img src={hero.backgroundImageUrl} alt="hero" className="aspect-4/3 w-full rounded-2xl object-cover @3xl:aspect-[5/6]" />
                    ) : (
                      <Placeholder color={primary} className="aspect-4/3 w-full rounded-2xl @3xl:aspect-[5/6]" />
                    )}
                  </div>
                </div>
              </div>
            </section>
          ))}

        {/* About */}
        {about.visible && (
          <Section id="about">
            <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-[1fr_1.4fr] @2xl:gap-14">
              <div className="flex flex-col items-start gap-3">
                <span className="font-mono text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>
                  {num("about")} / About
                </span>
                <h2
                  className="bg-clip-text text-3xl leading-tight font-bold tracking-tight wrap-break-word text-transparent @2xl:text-5xl"
                  style={{ backgroundImage: `linear-gradient(100deg, #fff 35%, ${accent})` }}
                >
                  {about.title || "About Us"}
                </h2>
              </div>
              {about.text && (
                <p className="text-base leading-relaxed wrap-break-word text-zinc-300 @2xl:text-xl @2xl:leading-relaxed">{about.text}</p>
              )}
            </div>
            {about.stats.length > 0 && (
              <div className="mt-10 grid grid-cols-2 gap-3 @2xl:mt-14 @2xl:grid-cols-4 @2xl:gap-4">
                {about.stats.map(stat => (
                  <div key={stat.id} className={`${CARD} p-5 @2xl:p-6`}>
                    <div
                      className="text-4xl font-bold tracking-tight wrap-break-word @2xl:text-6xl"
                      style={{ color: tint(primary, 75), textShadow: `0 0 36px ${primary}, 0 0 8px color-mix(in srgb, ${primary} 60%, transparent)` }}
                    >
                      {stat.value || "0"}
                    </div>
                    <div className="mt-2 font-mono text-xs tracking-wide text-zinc-400 uppercase">{stat.label || "Label"}</div>
                  </div>
                ))}
              </div>
            )}
          </Section>
        )}

        {/* Team */}
        {members.length > 0 && (
          <Section id="team">
            <Head num={num("team")} label="Team" title={team.title || "Meet Our Team"} subtitle={team.subtitle} accent={accent} />
            <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4 @2xl:gap-5">
              {members.map(member => (
                <div key={member.id} className={`${CARD} p-2.5 @2xl:p-3`}>
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="aspect-square w-full rounded-xl object-cover" />
                  ) : (
                    <div
                      className="flex aspect-square w-full items-center justify-center rounded-xl text-4xl font-bold text-white"
                      style={{ background: avatar }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                  <div className="px-1.5 pt-3 pb-1.5">
                    <div className="text-sm font-bold wrap-break-word @2xl:text-lg">{member.name || "Team Member"}</div>
                    {member.role && (
                      <div className="font-mono text-xs wrap-break-word" style={{ color: accent }}>
                        {member.role}
                      </div>
                    )}
                    {member.bio && <p className="mt-1.5 line-clamp-3 text-xs text-zinc-400 @2xl:text-sm">{member.bio}</p>}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Gallery: masonry */}
        {gallery.visible && gallery.images.length > 0 && (
          <Section id="gallery">
            <Head num={num("gallery")} label="Gallery" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} accent={accent} />
            <div className="columns-2 gap-3 @2xl:columns-3 @2xl:gap-4">
              {gallery.images.map((image, i) => (
                <div
                  key={image.id}
                  className={`relative mb-3 break-inside-avoid overflow-hidden rounded-2xl border border-white/15 @2xl:mb-4 ${MASONRY[i % MASONRY.length]}`}
                  style={{ boxShadow: `0 0 28px -10px ${primary}` }}
                >
                  {image.url ? (
                    <img src={image.url} alt={image.title || "gallery"} className="size-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="size-full" />
                  )}
                  {image.title && (
                    <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-lg border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-xs text-white backdrop-blur-sm">
                      {image.title}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Testimonials */}
        {quotes.length > 0 && (
          <Section id="testimonials">
            <Head
              num={num("testimonials")}
              label="Voices"
              title={testimonials.title || "What Parents Say"}
              subtitle={testimonials.subtitle}
              accent={accent}
            />
            <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-3 @2xl:gap-5">
              {quotes.map(item => (
                <figure key={item.id} className={`${CARD} relative flex flex-col overflow-hidden p-6 @2xl:p-7`}>
                  <div
                    className="absolute inset-x-0 top-0 h-px"
                    style={{ background: `linear-gradient(90deg, transparent, ${primary}, transparent)` }}
                  />
                  <span className="font-mono text-3xl leading-none" style={{ color: accent }}>
                    {"“"}
                  </span>
                  <blockquote className="mt-2 flex-1 text-base leading-relaxed wrap-break-word text-zinc-100 @2xl:text-lg">{item.quote}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full border border-white/15 object-cover" />
                    ) : (
                      <span
                        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-sm font-bold text-white"
                        style={{ background: avatar }}
                      >
                        {initials(item.author)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-bold wrap-break-word">{item.author || "Parent"}</span>
                      {item.role && <span className="block font-mono text-xs wrap-break-word text-zinc-400">{item.role}</span>}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>
        )}

        {/* News */}
        {news.visible && news.items.length > 0 && (
          <Section id="news">
            <Head num={num("news")} label="Newsroom" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} accent={accent} />
            <div className="grid grid-cols-1 gap-4 @md:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-5">
              {news.items.map(item => (
                <article key={item.id} className={`${CARD} flex flex-col overflow-hidden`}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover @2xl:h-52" />
                  ) : (
                    <Placeholder color={primary} className="h-44 w-full @2xl:h-52" />
                  )}
                  <div className="flex flex-1 flex-col items-start gap-2 p-5">
                    {item.date && (
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-xs" style={{ color: accent }}>
                        {item.date}
                      </span>
                    )}
                    <h3 className="text-lg font-bold tracking-tight wrap-break-word @2xl:text-xl">{item.title || "News Item"}</h3>
                    {item.body && <p className="line-clamp-3 text-sm leading-relaxed text-zinc-400">{item.body}</p>}
                  </div>
                </article>
              ))}
            </div>
          </Section>
        )}

        {/* Events */}
        {eventList.length > 0 && (
          <Section id="events">
            <Head num={num("events")} label="Events" title={events.title || "Upcoming Events"} subtitle={events.subtitle} accent={accent} />
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @2xl:grid-cols-2 @2xl:gap-4">
              {eventList.map(event => (
                <EventCard key={event.id} event={event} primary={primary} accent={accent} className="@2xl:last:odd:col-span-2" />
              ))}
            </div>
          </Section>
        )}

        {/* Admissions */}
        {admissions.visible && (
          <Section id="admissions">
            <div
              className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/5 px-5 py-10 @2xl:px-10 @3xl:py-14"
              style={{ boxShadow: `0 0 90px -35px ${primary}` }}
            >
              <div
                className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full opacity-35"
                style={{ background: `radial-gradient(circle, ${primary}, transparent 65%)` }}
              />
              <div className="relative flex flex-col items-start gap-4 @2xl:max-w-2xl @2xl:gap-5">
                <span className="font-mono text-xs tracking-[0.2em] uppercase" style={{ color: accent }}>
                  {num("admissions")} / Admissions
                </span>
                <h2 className="text-3xl leading-tight font-bold tracking-tight wrap-break-word text-white @2xl:text-5xl">
                  {admissions.title || "Admissions"}
                </h2>
                {admissions.description && <p className="text-sm leading-relaxed text-zinc-300 @2xl:text-lg">{admissions.description}</p>}
              </div>

              {admissions.requirements && (
                <div className="relative mt-8 flex flex-wrap gap-2">
                  {admissions.requirements
                    .split(",")
                    .map(part => part.trim())
                    .filter(Boolean)
                    .map((req, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-white/15 bg-black/30 px-3 py-1.5 font-mono text-xs wrap-break-word text-zinc-100"
                      >
                        <span style={{ color: accent }}>+ </span>
                        {req}
                      </span>
                    ))}
                </div>
              )}

              {admissions.classes.some(c => c.name || c.ageRange || c.spots) && (
                <div className="relative mt-8 grid grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-4">
                  {admissions.classes
                    .filter(c => c.name || c.ageRange || c.spots)
                    .map(row => (
                      <div key={row.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-5">
                        <div className="min-w-0">
                          <div className="text-lg font-bold tracking-tight wrap-break-word">{row.name || "Class"}</div>
                          {row.ageRange && <div className="font-mono text-xs text-zinc-400">Ages {row.ageRange}</div>}
                        </div>
                        {row.spots && (
                          <div
                            className="shrink-0 rounded-full border px-3 py-1 font-mono text-xs font-bold"
                            style={{ borderColor: primary, color: tint(primary, 70), boxShadow: `0 0 16px -4px ${primary}` }}
                          >
                            {row.spots} spots
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}

              {admissions.buttonText && (
                <div className="relative mt-8">
                  <Cta interactive={interactive} color={primary}>
                    {admissions.buttonText}
                  </Cta>
                </div>
              )}
            </div>
          </Section>
        )}

        {/* FAQ */}
        {faqList.length > 0 && (
          <Section id="faq">
            <Head num={num("faq")} label="FAQ" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} accent={accent} />
            <div className="flex max-w-4xl flex-col gap-3">
              {faqList.map((item, i) => (
                <FaqRow key={item.id} item={item} open={i === 0} accent={accent} />
              ))}
            </div>
          </Section>
        )}

        {/* Contact */}
        {contact.visible && (
          <Section id="contact">
            <Head num={num("contact")} label="Contact" title={contact.title || "Contact Us"} accent={accent} />
            <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:gap-4">
              {contact.address && (
                <ContactItem icon={<MapPin className="size-5" />} label="Visit" accent={accent}>
                  {contact.address}
                </ContactItem>
              )}
              {contact.phones.some(p => p.value) && (
                <ContactItem icon={<Phone className="size-5" />} label="Call" accent={accent}>
                  {contact.phones
                    .filter(p => p.value)
                    .map(p => (
                      <div key={p.id}>{p.value}</div>
                    ))}
                </ContactItem>
              )}
              {contact.email && (
                <ContactItem icon={<Mail className="size-5" />} label="Email" accent={accent}>
                  {contact.email}
                </ContactItem>
              )}
              {contact.officeHours.some(h => h.value) && (
                <ContactItem icon={<Clock className="size-5" />} label="Hours" accent={accent}>
                  {contact.officeHours
                    .filter(h => h.value)
                    .map(h => (
                      <div key={h.id}>{h.value}</div>
                    ))}
                </ContactItem>
              )}
            </div>
          </Section>
        )}

        {/* Footer */}
        {footer.visible && (
          <footer className="border-t border-white/10 px-5 py-8 text-center @2xl:px-12">
            <div className="text-lg font-bold tracking-tight wrap-break-word text-white @2xl:text-2xl">{logoName}</div>
            <div className="mt-2 font-mono text-xs wrap-break-word text-zinc-400">
              © {FALLBACK_YEAR} {footer.text || logoName}. All rights reserved.
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};
