"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, ChevronDown, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Fraunces } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const fraunces = Fraunces({ subsets: ["latin"], display: "swap" });

const CREAM = "#FBF7EE";
const SAGE = "#E6ECDA";
const SAND = "#F3EAD6";
const INK = "#2B2A22";
const MUTED = "#5E5B4C";

const BLOB = "rounded-[40%_60%_55%_45%/50%_45%_55%_50%]";
const BLOB_ALT = "rounded-[58%_42%_45%_55%/45%_55%_45%_55%]";
const SOFT_SHADOW = "shadow-[0_14px_36px_-18px_rgba(60,50,20,0.35)]";

// Gallery tiles alternate shape and ratio so the grid feels hand-placed rather than gridded.
const TILES = [
  "aspect-4/5 rounded-t-full rounded-b-3xl",
  `aspect-square ${BLOB}`,
  "aspect-5/4 rounded-3xl",
  `aspect-3/4 ${BLOB_ALT}`,
  "aspect-square rounded-3xl rounded-tr-[4rem]",
  "aspect-4/3 rounded-3xl rounded-bl-[4rem]",
];

const Leaf = ({ color, className = "" }: { color: string; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
    <path d="M12 2C6 6 3.5 12 6 21c9 0 15-6 13-17-2.5-1.5-5-2.5-7-2Z" fill={color} />
    <path d="M7 19c3-5 6-8 10-12" stroke={CREAM} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
  </svg>
);

const Wave = ({ fill, flip = false }: { fill: string; flip?: boolean }) => (
  <svg
    viewBox="0 0 1440 48"
    preserveAspectRatio="none"
    aria-hidden
    className={`block h-5 w-full @2xl:h-10 ${flip ? "rotate-180" : ""}`}
    style={{ fill }}
  >
    <path d="M0 24c120 26 240 26 360 8s240-30 360-12 240 34 360 20 240-24 360-8v16H0Z" />
  </svg>
);

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div className={`relative flex items-center justify-center overflow-hidden ${className}`} style={{ backgroundColor: tint(color, 16) }}>
    <Leaf color={tint(color, 45)} className="size-1/3 max-h-16 max-w-16 rotate-12" />
  </div>
);

const Pill = ({ children, color, dark = false }: { children: React.ReactNode; color: string; dark?: boolean }) => (
  <span
    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide @2xl:text-sm"
    style={dark ? { backgroundColor: "rgba(251,247,238,0.14)", color: CREAM } : { backgroundColor: tint(color, 16), color: shade(color, 55) }}
  >
    <Leaf color={dark ? CREAM : color} className="size-3.5" />
    {children}
  </span>
);

const Cta = ({
  interactive,
  background,
  color = "#fff",
  children,
  className = "",
}: {
  interactive: boolean;
  background: string;
  color?: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const classes = `inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold ${SOFT_SHADOW} @2xl:px-8 @2xl:py-4 @2xl:text-base ${className}`;
  const style = { backgroundColor: background, color };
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

const ContactItem = ({ icon, label, color, children }: { icon: React.ReactNode; label: string; color: string; children: React.ReactNode }) => (
  <div className={`flex items-start gap-4 rounded-[2rem] bg-white p-5 @2xl:p-6 ${SOFT_SHADOW}`}>
    <span
      className={`flex size-12 shrink-0 items-center justify-center ${BLOB}`}
      style={{ backgroundColor: tint(color, 18), color: shade(color, 55) }}
    >
      {icon}
    </span>
    <div className="min-w-0">
      <div className="text-xs font-semibold tracking-widest uppercase" style={{ color: MUTED }}>
        {label}
      </div>
      <div className="mt-1 text-sm font-medium wrap-break-word @2xl:text-base">{children}</div>
    </div>
  </div>
);

const EventCard = ({
  event,
  primary,
  display,
  className = "",
}: {
  event: ReturnType<typeof eventItems>[number];
  primary: string;
  display: string;
  className?: string;
}) => {
  const date = eventDate(event.date);
  return (
    <article className={`flex min-w-0 items-start gap-4 rounded-[2rem] bg-white p-5 @2xl:gap-5 @2xl:p-6 ${SOFT_SHADOW} ${className}`}>
      {date.day && (
        <div
          className={`flex size-18 shrink-0 flex-col items-center justify-center @2xl:size-20 ${BLOB}`}
          style={{ backgroundColor: tint(primary, 18), color: shade(primary, 55) }}
        >
          <span className={`${display} text-2xl leading-none font-semibold @2xl:text-3xl`}>{date.day}</span>
          <span className="mt-1 text-xs font-semibold tracking-widest uppercase">{date.month}</span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        {!date.day && date.long && (
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold wrap-break-word"
            style={{ backgroundColor: tint(primary, 14), color: shade(primary, 55) }}
          >
            {date.long}
          </span>
        )}
        {date.day && date.year && (
          <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: MUTED }}>
            {date.year}
          </span>
        )}
        <h3 className={`${display} text-lg leading-snug font-semibold wrap-break-word @2xl:text-xl`}>{event.title}</h3>
        {(event.time || event.location) && (
          <div className="flex flex-col gap-1 text-sm font-medium" style={{ color: MUTED }}>
            {event.time && (
              <span className="flex min-w-0 items-center gap-1.5">
                <Clock className="size-4 shrink-0" style={{ color: shade(primary, 55) }} />
                <span className="min-w-0 wrap-break-word">{event.time}</span>
              </span>
            )}
            {event.location && (
              <span className="flex min-w-0 items-center gap-1.5">
                <MapPin className="size-4 shrink-0" style={{ color: shade(primary, 55) }} />
                <span className="min-w-0 wrap-break-word">{event.location}</span>
              </span>
            )}
          </div>
        )}
        {event.description && (
          <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-line" style={{ color: MUTED }}>
            {event.description}
          </p>
        )}
      </div>
    </article>
  );
};

const FaqRow = ({ item, open, primary, display }: { item: ReturnType<typeof faqItems>[number]; open: boolean; primary: string; display: string }) => (
  <details open={open} className={`group rounded-[2rem] bg-white ${SOFT_SHADOW}`}>
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[2rem] p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B2A22] @2xl:p-6 [&::-webkit-details-marker]:hidden">
      <span className={`${display} min-w-0 text-base leading-snug font-semibold wrap-break-word @2xl:text-lg`}>{item.question}</span>
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: tint(primary, 18), color: shade(primary, 55) }}
      >
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
      </span>
    </summary>
    {item.answer && (
      <p
        className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line @2xl:px-6 @2xl:pb-6 @2xl:text-base"
        style={{ color: MUTED }}
      >
        {item.answer}
      </p>
    )}
  </details>
);

export const MeadowTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, admissions, faq, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const deep = shade(primary, 38);
  const gradient = `linear-gradient(145deg, ${tint(primary, 70)}, ${primary})`;
  const display = fraunces.className;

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

  const Heading = ({ kicker, title, subtitle, center = false }: { kicker: string; title: string; subtitle?: string; center?: boolean }) => (
    <div className={`mb-8 flex flex-col gap-3 @2xl:mb-12 ${center ? "items-center text-center" : "items-start"}`}>
      <Pill color={primary}>{kicker}</Pill>
      <h2 className={`${display} text-3xl leading-tight font-semibold tracking-tight wrap-break-word @2xl:text-5xl`}>{title}</h2>
      {subtitle && (
        <p className="max-w-xl text-sm leading-relaxed @2xl:text-lg" style={{ color: MUTED }}>
          {subtitle}
        </p>
      )}
    </div>
  );

  const heroTitle = hero.headline || "Welcome to our school";

  return (
    <div className="w-full overflow-hidden font-sans" style={{ backgroundColor: CREAM, color: INK }}>
      {/* Navbar */}
      <header className="flex items-center justify-between gap-3 px-5 py-4 @3xl:px-12 @3xl:py-6">
        <div className="flex min-w-0 items-center gap-3">
          {schoolIdentity.logoUrl ? (
            <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <div
              className={`${display} flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-semibold text-white`}
              style={{ background: gradient }}
            >
              {(schoolIdentity.name || "S").charAt(0)}
            </div>
          )}
          <span className={`${display} truncate text-base font-semibold tracking-tight @2xl:text-xl`}>{schoolIdentity.name || "Your School"}</span>
        </div>
        <nav className="hidden items-center gap-1 text-sm font-medium @4xl:flex" style={{ color: MUTED }}>
          {navLinks.map(link =>
            interactive ? (
              <a key={link.href} href={link.href} className="rounded-full px-4 py-2 hover:bg-white">
                {link.label}
              </a>
            ) : (
              <span key={link.href} className="rounded-full px-4 py-2">
                {link.label}
              </span>
            ),
          )}
        </nav>
        <div className="hidden shrink-0 @xl:block">
          <Cta interactive={interactive} background={deep} className="px-5! py-2.5! text-sm!">
            {hero.buttonText || "Apply Now"}
          </Cta>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="px-3 @3xl:px-8">
            <div className="relative h-72 overflow-hidden rounded-[2rem] @2xl:h-136 @2xl:rounded-[3rem]">
              {hero.backgroundImageUrl ? (
                <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
              ) : (
                <div className="absolute inset-0" style={{ background: gradient }}>
                  <Leaf color="rgba(255,255,255,0.22)" className="absolute top-8 right-10 size-24 rotate-12 @2xl:size-48" />
                </div>
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0">
                <Wave fill={CREAM} />
              </div>
            </div>
            <div className="relative z-10 mx-auto -mt-16 flex max-w-3xl flex-col items-center gap-4 rounded-[2rem] bg-white px-6 py-8 text-center @2xl:-mt-28 @2xl:gap-5 @2xl:px-12 @2xl:py-12">
              <Pill color={primary}>{schoolIdentity.motto || "Where little ones grow"}</Pill>
              <h1 className={`${display} text-3xl leading-[1.1] font-semibold tracking-tight wrap-break-word @2xl:text-6xl`}>{heroTitle}</h1>
              {hero.subtitle && (
                <p className="max-w-xl text-sm leading-relaxed @2xl:text-lg" style={{ color: MUTED }}>
                  {hero.subtitle}
                </p>
              )}
              {hero.buttonText && (
                <Cta interactive={interactive} background={deep}>
                  {hero.buttonText}
                </Cta>
              )}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 items-center gap-10 px-5 pt-6 pb-4 @3xl:grid-cols-[1.1fr_1fr] @3xl:gap-14 @3xl:px-12 @3xl:pt-10">
            <div className="flex flex-col items-start gap-5 @2xl:gap-6">
              <Pill color={primary}>{schoolIdentity.motto || "Where little ones grow"}</Pill>
              <h1 className={`${display} text-4xl leading-[1.08] font-semibold tracking-tight wrap-break-word @2xl:text-7xl`}>{heroTitle}</h1>
              {hero.subtitle && (
                <p className="max-w-xl text-base leading-relaxed @2xl:text-xl" style={{ color: MUTED }}>
                  {hero.subtitle}
                </p>
              )}
              {hero.buttonText && (
                <Cta interactive={interactive} background={deep}>
                  {hero.buttonText}
                </Cta>
              )}
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div className={`absolute -top-4 -right-4 size-3/4 ${BLOB}`} style={{ backgroundColor: SAGE }} />
              <div className={`absolute -bottom-4 -left-4 size-1/2 ${BLOB_ALT}`} style={{ backgroundColor: SAND }} />
              <div className="relative aspect-4/5 overflow-hidden rounded-t-full rounded-b-[2.5rem]">
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="size-full object-cover" />
                ) : (
                  <div className="size-full" style={{ background: gradient }} />
                )}
              </div>
              <Leaf color={shade(primary, 60)} className="absolute -bottom-3 -left-3 size-10 -rotate-45 @2xl:size-16" />
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about" className="px-5 py-14 @3xl:px-12 @3xl:py-24">
          <div className="grid grid-cols-1 items-center gap-10 @2xl:grid-cols-2 @2xl:gap-16">
            <div className="flex flex-col items-start gap-4">
              <Pill color={primary}>About us</Pill>
              <h2 className={`${display} text-3xl leading-tight font-semibold tracking-tight wrap-break-word @2xl:text-5xl`}>
                {about.title || "About Us"}
              </h2>
              {about.text && (
                <p className="text-base leading-relaxed @2xl:text-lg @2xl:leading-8" style={{ color: MUTED }}>
                  {about.text}
                </p>
              )}
            </div>
            {about.stats.length > 0 && (
              <div className="grid grid-cols-2 gap-3 @2xl:gap-4">
                {about.stats.map((stat, i) => (
                  <div
                    key={stat.id}
                    className={`flex aspect-square flex-col items-center justify-center p-4 text-center ${i % 2 ? BLOB_ALT : BLOB}`}
                    style={{ backgroundColor: [SAGE, SAND, tint(primary, 14), SAGE][i % 4] }}
                  >
                    <div className={`${display} text-3xl font-semibold wrap-break-word @2xl:text-5xl`} style={{ color: shade(primary, 55) }}>
                      {stat.value || "0"}
                    </div>
                    <div className="mt-1 text-xs font-medium wrap-break-word @2xl:text-base" style={{ color: MUTED }}>
                      {stat.label || "Label"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className="px-5 pb-14 @3xl:px-12 @3xl:pb-24">
          <Heading center kicker="Our people" title={team.title || "Meet Our Team"} subtitle={team.subtitle} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 @2xl:grid-cols-4 @2xl:gap-x-6">
            {members.map(member => (
              <div key={member.id} className="flex flex-col items-center text-center">
                <div className={`w-full overflow-hidden rounded-t-full rounded-b-3xl ${SOFT_SHADOW}`}>
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="aspect-4/5 w-full object-cover" />
                  ) : (
                    <div
                      className={`${display} flex aspect-4/5 w-full items-center justify-center text-4xl font-semibold text-white`}
                      style={{ background: gradient }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <div className={`${display} mt-4 text-base font-semibold wrap-break-word @2xl:text-xl`}>{member.name || "Team Member"}</div>
                {member.role && (
                  <div className="mt-1 text-xs font-semibold @2xl:text-sm" style={{ color: shade(primary, 55) }}>
                    {member.role}
                  </div>
                )}
                {member.bio && (
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed wrap-break-word @2xl:text-sm" style={{ color: MUTED }}>
                    {member.bio}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.visible && gallery.images.length > 0 && (
        <section id="gallery" style={{ backgroundColor: SAND }}>
          <Wave fill={CREAM} flip />
          <div className="px-5 py-10 @3xl:px-12 @3xl:py-16">
            <Heading kicker="Life at school" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} />
            <div className="columns-2 gap-3 @2xl:columns-3 @2xl:gap-5">
              {gallery.images.map((image, i) => (
                <figure key={image.id} className="mb-3 break-inside-avoid @2xl:mb-5">
                  <div className={`relative overflow-hidden ${SOFT_SHADOW} ${TILES[i % TILES.length]}`}>
                    {image.url ? (
                      <img src={image.url} alt={image.title || "gallery"} className="size-full object-cover" />
                    ) : (
                      <Placeholder color={primary} className="size-full" />
                    )}
                  </div>
                  {image.title && (
                    <figcaption className="mt-2 text-center text-xs font-medium wrap-break-word @2xl:text-sm" style={{ color: MUTED }}>
                      {image.title}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
          <Wave fill={CREAM} />
        </section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" className="px-5 py-14 @3xl:px-12 @3xl:py-24">
          <Heading center kicker="Loved by families" title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} />
          <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-3">
            {quotes.map((item, i) => (
              <figure
                key={item.id}
                className={`flex flex-col rounded-[2rem] p-6 @2xl:p-8 ${SOFT_SHADOW} ${i % 2 ? "@2xl:mt-6" : ""}`}
                style={{ backgroundColor: i % 2 ? SAGE : "#fff" }}
              >
                <Leaf color={primary} className="size-8 -rotate-12" />
                <blockquote className={`${display} mt-4 flex-1 text-lg leading-relaxed wrap-break-word @2xl:text-xl`}>{item.quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-12 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span
                      className="flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ background: gradient }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && (
                      <span className="block text-xs wrap-break-word" style={{ color: MUTED }}>
                        {item.role}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && news.items.length > 0 && (
        <section id="news" className="px-5 pb-14 @3xl:px-12 @3xl:pb-24">
          <Heading kicker="Newsroom" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} />
          <div className="grid grid-cols-1 gap-6 @md:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-8">
            {news.items.map(item => (
              <article key={item.id} className={`flex flex-col overflow-hidden rounded-[2rem] bg-white ${SOFT_SHADOW}`}>
                <div className="p-2.5">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-44 w-full rounded-3xl rounded-tr-[3.5rem] object-cover @2xl:h-52" />
                  ) : (
                    <Placeholder color={primary} className="h-44 w-full rounded-3xl rounded-tr-[3.5rem] @2xl:h-52" />
                  )}
                </div>
                <div className="flex flex-1 flex-col items-start gap-2 px-5 pt-3 pb-6">
                  {item.date && (
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{ backgroundColor: tint(primary, 14), color: shade(primary, 55) }}
                    >
                      {item.date}
                    </span>
                  )}
                  <h3 className={`${display} text-lg leading-snug font-semibold wrap-break-word @2xl:text-xl`}>{item.title || "News Item"}</h3>
                  {item.body && (
                    <p className="line-clamp-3 text-sm leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                      {item.body}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <section id="events" className="px-5 pb-14 @3xl:px-12 @3xl:pb-24">
          <Heading center kicker="What's on" title={events.title || "Upcoming Events"} subtitle={events.subtitle} />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @2xl:grid-cols-2 @2xl:gap-5">
            {eventList.map(event => (
              <EventCard key={event.id} event={event} primary={primary} display={display} className="@2xl:last:odd:col-span-2" />
            ))}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className="px-3 pb-14 @3xl:px-8 @3xl:pb-24">
          <div
            className="relative overflow-hidden rounded-[2rem] px-5 py-10 @2xl:rounded-[3rem] @3xl:px-14 @3xl:py-16"
            style={{ backgroundColor: deep, color: CREAM }}
          >
            <Leaf color="rgba(251,247,238,0.1)" className="absolute -top-6 -right-6 size-32 rotate-45 @2xl:size-60" />
            <div className="relative flex flex-col items-start gap-4 @2xl:max-w-2xl @2xl:gap-5">
              <Pill color={primary} dark>
                Admissions
              </Pill>
              <h2 className={`${display} text-3xl leading-tight font-semibold tracking-tight wrap-break-word @2xl:text-5xl`}>
                {admissions.title || "Admissions"}
              </h2>
              {admissions.description && (
                <p className="text-sm leading-relaxed @2xl:text-lg" style={{ color: "rgba(251,247,238,0.85)" }}>
                  {admissions.description}
                </p>
              )}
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
                      className="rounded-full border px-4 py-2 text-sm font-medium wrap-break-word"
                      style={{ borderColor: "rgba(251,247,238,0.35)" }}
                    >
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
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-3 rounded-[1.75rem] p-5"
                      style={{ backgroundColor: CREAM, color: INK }}
                    >
                      <div className="min-w-0">
                        <div className={`${display} text-lg font-semibold wrap-break-word`}>{row.name || "Class"}</div>
                        {row.ageRange && (
                          <div className="text-sm" style={{ color: MUTED }}>
                            Ages {row.ageRange}
                          </div>
                        )}
                      </div>
                      {row.spots && (
                        <div
                          className="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
                          style={{ backgroundColor: SAGE, color: shade(primary, 50) }}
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
                <Cta interactive={interactive} background={CREAM} color={deep}>
                  {admissions.buttonText}
                </Cta>
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <section id="faq" className="px-5 pb-14 @3xl:px-12 @3xl:pb-24">
          <Heading center kicker="Good to know" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} />
          <div className="mx-auto flex max-w-3xl flex-col gap-3 @2xl:gap-4">
            {faqList.map((item, i) => (
              <FaqRow key={item.id} item={item} open={i === 0} primary={primary} display={display} />
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className="px-5 pb-14 @3xl:px-12 @3xl:pb-24">
          <Heading kicker="Say hello" title={contact.title || "Contact Us"} />
          <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @2xl:gap-5">
            {contact.address && (
              <ContactItem icon={<MapPin className="size-5" />} label="Visit" color={primary}>
                {contact.address}
              </ContactItem>
            )}
            {contact.phones.some(p => p.value) && (
              <ContactItem icon={<Phone className="size-5" />} label="Call" color={primary}>
                {contact.phones
                  .filter(p => p.value)
                  .map(p => (
                    <div key={p.id}>{p.value}</div>
                  ))}
              </ContactItem>
            )}
            {contact.email && (
              <ContactItem icon={<Mail className="size-5" />} label="Email" color={primary}>
                {contact.email}
              </ContactItem>
            )}
            {contact.officeHours.some(h => h.value) && (
              <ContactItem icon={<Clock className="size-5" />} label="Hours" color={primary}>
                {contact.officeHours
                  .filter(h => h.value)
                  .map(h => (
                    <div key={h.id}>{h.value}</div>
                  ))}
              </ContactItem>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer style={{ backgroundColor: SAND }}>
          <Wave fill={CREAM} flip />
          <div className="flex flex-col items-center gap-2 px-5 pt-4 pb-8 text-center text-xs @2xl:px-12 @2xl:text-sm" style={{ color: MUTED }}>
            <Leaf color={primary} className="size-6" />
            <div className={`${display} text-lg font-semibold wrap-break-word @2xl:text-2xl`} style={{ color: INK }}>
              {schoolIdentity.name || "Your School"}
            </div>
            <div className="wrap-break-word">
              © {FALLBACK_YEAR} {footer.text || schoolIdentity.name || "Your School"}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
