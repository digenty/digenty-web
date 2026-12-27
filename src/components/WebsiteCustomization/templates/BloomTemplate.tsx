"use client";

/* eslint-disable @next/next/no-img-element */
import { ChevronDown, Clock, ImageIcon, Mail, MapPin, Phone } from "lucide-react";
import { Cormorant_Garamond } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], display: "swap" });

const CREAM = "#FFF8F6";
const INK = "#3b2a30";
const MUTED = "#6a565c";

// Soft, mixed crops for the gallery: arch, circle, oval, rounded square.
const SHAPES = ["aspect-[3/4] rounded-t-full rounded-b-3xl", "aspect-square rounded-full", "aspect-[3/4] rounded-full", "aspect-square rounded-3xl"];

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: tint(color, 12) }}>
    <ImageIcon className="size-7" style={{ color: tint(color, 45) }} />
  </div>
);

// Decorative floating circle. Always aria-hidden and pointer-less.
const Orb = ({ className, background, border }: { className: string; background?: string; border?: string }) => (
  <span
    aria-hidden
    className={`pointer-events-none absolute rounded-full ${className}`}
    style={{ background, border: border ? `1px solid ${border}` : undefined }}
  />
);

const Divider = ({ line, color }: { line: string; color: string }) => (
  <div className="flex items-center justify-center gap-3" aria-hidden>
    <span className="h-px w-12 @2xl:w-20" style={{ backgroundColor: line }} />
    <span className="text-sm leading-none" style={{ color }}>
      ✿
    </span>
    <span className="h-px w-12 @2xl:w-20" style={{ backgroundColor: line }} />
  </div>
);

const Heading = ({ kicker, title, subtitle, accent, line }: { kicker: string; title: string; subtitle?: string; accent: string; line: string }) => (
  <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center gap-3 text-center @2xl:mb-14 @2xl:gap-4">
    <span className={`${cormorant.className} text-lg font-medium italic @2xl:text-2xl`} style={{ color: accent }}>
      {kicker}
    </span>
    <h2 className={`${cormorant.className} text-4xl leading-[1.05] font-medium wrap-break-word @2xl:text-6xl`}>{title}</h2>
    {subtitle && (
      <p className="text-sm leading-relaxed @2xl:text-base" style={{ color: MUTED }}>
        {subtitle}
      </p>
    )}
    <div className="mt-1 w-full">
      <Divider line={line} color={accent} />
    </div>
  </div>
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
  const classes = `inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-medium tracking-wide shadow-sm @2xl:px-9 @2xl:py-3.5 ${className}`;
  const style = { background, color };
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

const ContactItem = ({
  icon,
  label,
  accent,
  line,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  accent: string;
  line: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col items-center gap-2 rounded-[2rem] border bg-white/70 px-5 py-7 text-center" style={{ borderColor: line }}>
    <span className="flex size-12 items-center justify-center rounded-full border" style={{ borderColor: line, color: accent }}>
      {icon}
    </span>
    <div className={`${cormorant.className} text-xl font-medium italic`} style={{ color: accent }}>
      {label}
    </div>
    <div className="text-sm leading-relaxed wrap-break-word @2xl:text-base" style={{ color: MUTED }}>
      {children}
    </div>
  </div>
);

export const BloomTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events: eventsConfig, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const events = eventItems(config);
  const faqs = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const accent = shade(primary, 72); // readable text version of the brand colour
  const gradient = `linear-gradient(135deg, ${primary}, ${shade(primary, 62)})`;
  const line = tint(primary, 30);
  const blush = tint(primary, 9);
  const name = schoolIdentity.name || "Your School";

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
  const hours = contact.officeHours.filter(o => o.value);

  return (
    <div className="relative w-full overflow-hidden font-sans" style={{ backgroundColor: CREAM, color: INK }}>
      {/* Background petals */}
      <Orb className="-top-24 -left-24 size-64 @2xl:size-96" background={tint(primary, 10)} />
      <Orb className="top-40 -right-16 size-40 @2xl:size-64" border={line} />

      {/* Navbar */}
      <header className="relative px-5 pt-5 @3xl:px-12 @3xl:pt-7">
        <div className="grid grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-3">
          <div className="hidden @2xl:block">
            {interactive ? (
              <a href={PARENT_LOGIN_HREF} className="text-sm font-medium" style={{ color: accent }}>
                Parent Login
              </a>
            ) : (
              <span className="text-sm font-medium" style={{ color: accent }}>
                Parent Login
              </span>
            )}
          </div>
          <div className="col-start-2 flex min-w-0 flex-col items-center gap-1.5 text-center">
            {schoolIdentity.logoUrl ? (
              <img
                src={schoolIdentity.logoUrl}
                alt="logo"
                className="size-11 rounded-full object-cover ring-1 @2xl:size-14"
                style={{ borderColor: line }}
              />
            ) : (
              <div
                className={`${cormorant.className} flex size-11 items-center justify-center rounded-full text-2xl font-semibold text-white @2xl:size-14`}
                style={{ background: gradient }}
              >
                {name.charAt(0)}
              </div>
            )}
            <span className={`${cormorant.className} text-xl leading-tight font-semibold wrap-break-word @2xl:text-2xl`}>{name}</span>
          </div>
          <div className="col-start-3 hidden justify-self-end @xl:block">
            <Cta interactive={interactive} background={gradient} className="px-5! py-2! @2xl:px-6! @2xl:py-2.5!">
              {hero.buttonText || "Apply Now"}
            </Cta>
          </div>
        </div>
        <nav
          className="mt-5 hidden items-center justify-center gap-6 border-y py-3 text-sm font-medium tracking-wide @4xl:flex"
          style={{ borderColor: line, color: MUTED }}
        >
          {navLinks.map(link =>
            interactive ? (
              <a key={link.href} href={link.href} className="hover:opacity-70">
                {link.label}
              </a>
            ) : (
              <span key={link.href}>{link.label}</span>
            ),
          )}
        </nav>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative px-5 pt-8 @3xl:px-12 @3xl:pt-12">
            <div className="relative mx-auto flex min-h-[26rem] max-w-4xl items-end justify-center overflow-hidden rounded-t-[8rem] rounded-b-3xl @2xl:min-h-[40rem] @2xl:rounded-t-[22rem] @2xl:rounded-b-[2.5rem]">
              {hero.backgroundImageUrl ? (
                <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
              ) : (
                <div className="absolute inset-0" style={{ background: gradient }} />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/35 to-black/10" />
              <div className="relative flex max-w-xl flex-col items-center gap-3 px-6 pb-10 text-center text-white @2xl:gap-5 @2xl:px-12 @2xl:pb-16">
                {schoolIdentity.motto && <span className={`${cormorant.className} text-lg italic @2xl:text-2xl`}>{schoolIdentity.motto}</span>}
                <h1 className={`${cormorant.className} text-4xl leading-[1.05] font-medium wrap-break-word @2xl:text-7xl`}>
                  {hero.headline || "Welcome to our school"}
                </h1>
                {hero.subtitle && <p className="text-sm leading-relaxed text-white/90 @2xl:text-base">{hero.subtitle}</p>}
                {hero.buttonText && (
                  <Cta interactive={interactive} background="#fff" color={INK} className="mt-1">
                    {hero.buttonText}
                  </Cta>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="relative px-5 pt-10 @3xl:px-12 @3xl:pt-16">
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center @2xl:gap-6">
              <span className={`${cormorant.className} text-xl italic @2xl:text-3xl`} style={{ color: accent }}>
                {schoolIdentity.motto || "Grace in every lesson"}
              </span>
              <h1 className={`${cormorant.className} text-5xl leading-[1.02] font-medium wrap-break-word @2xl:text-8xl`}>
                {hero.headline || "Welcome to our school"}
              </h1>
              {hero.subtitle && (
                <p className="max-w-xl text-sm leading-relaxed @2xl:text-lg" style={{ color: MUTED }}>
                  {hero.subtitle}
                </p>
              )}
              {hero.buttonText && (
                <Cta interactive={interactive} background={gradient} className="mt-1">
                  {hero.buttonText}
                </Cta>
              )}
            </div>
            <div className="relative mx-auto mt-10 w-60 @xl:w-72 @2xl:mt-16 @2xl:w-96">
              <Orb className="-top-5 -left-10 size-24 @2xl:-left-20 @2xl:size-40" background={tint(primary, 22)} />
              <Orb className="-right-8 -bottom-6 size-20 @2xl:-right-16 @2xl:size-32" border={primary} />
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[2rem] border-4 border-white shadow-lg">
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="size-full object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center" style={{ background: gradient }}>
                    <ImageIcon className="size-10 text-white/50" />
                  </div>
                )}
              </div>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about" className="relative px-5 py-16 @3xl:px-12 @3xl:py-28">
          <Heading kicker="Our story" title={about.title || "About Us"} accent={accent} line={line} />
          {about.text && (
            <p
              className={`${cormorant.className} mx-auto max-w-3xl text-center text-xl leading-relaxed wrap-break-word @2xl:text-3xl @2xl:leading-snug`}
            >
              {about.text}
            </p>
          )}
          {about.stats.length > 0 && (
            <div className="mt-12 flex flex-wrap justify-center gap-4 @2xl:mt-16 @2xl:gap-8">
              {about.stats.map(stat => (
                <div
                  key={stat.id}
                  className="flex size-32 flex-col items-center justify-center rounded-full border bg-white/70 p-3 text-center @2xl:size-44"
                  style={{ borderColor: line }}
                >
                  <div className={`${cormorant.className} text-4xl leading-none font-semibold @2xl:text-6xl`} style={{ color: accent }}>
                    {stat.value || "0"}
                  </div>
                  <div className="mt-1.5 text-xs leading-tight wrap-break-word @2xl:text-sm" style={{ color: MUTED }}>
                    {stat.label || "Label"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className="relative px-5 pb-16 @3xl:px-12 @3xl:pb-28">
          <Heading kicker="Our people" title={team.title || "Meet Our Team"} subtitle={team.subtitle} accent={accent} line={line} />
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-10 @2xl:gap-x-6">
            {members.map(member => (
              <div key={member.id} className="flex w-[calc(50%-1rem)] flex-col items-center text-center @2xl:w-[calc(25%-1.5rem)]">
                <div className="aspect-[3/4] w-full overflow-hidden rounded-full border-4 border-white shadow-sm">
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="size-full object-cover" />
                  ) : (
                    <div
                      className={`${cormorant.className} flex size-full items-center justify-center text-5xl font-semibold text-white`}
                      style={{ background: gradient }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <div className={`${cormorant.className} mt-4 text-xl leading-tight font-semibold wrap-break-word @2xl:text-2xl`}>
                  {member.name || "Team Member"}
                </div>
                {member.role && (
                  <div className="mt-0.5 text-xs font-medium tracking-wide wrap-break-word @2xl:text-sm" style={{ color: accent }}>
                    {member.role}
                  </div>
                )}
                {member.bio && (
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed @2xl:text-sm" style={{ color: MUTED }}>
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
        <section id="gallery" className="relative px-5 pb-16 @3xl:px-12 @3xl:pb-28">
          <Heading kicker="Moments" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} accent={accent} line={line} />
          <div className="mx-auto grid max-w-5xl grid-cols-2 items-start gap-3 @2xl:grid-cols-3 @2xl:gap-6">
            {gallery.images.map((image, i) => (
              <figure key={image.id} className={`flex flex-col items-center gap-2 ${i % 2 ? "@2xl:mt-10" : ""}`}>
                <div className={`w-full overflow-hidden border-4 border-white shadow-sm ${SHAPES[i % SHAPES.length]}`}>
                  {image.url ? (
                    <img src={image.url} alt={image.title || "gallery"} className="size-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="size-full" />
                  )}
                </div>
                {image.title && (
                  <figcaption className={`${cormorant.className} text-center text-base wrap-break-word italic @2xl:text-lg`} style={{ color: MUTED }}>
                    {image.title}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" className="relative px-5 py-16 @3xl:px-12 @3xl:py-24" style={{ backgroundColor: blush }}>
          <Orb className="-top-10 right-8 size-24 @2xl:size-40" background={tint(primary, 14)} />
          <Heading
            kicker="Kind words"
            title={testimonials.title || "What Parents Say"}
            subtitle={testimonials.subtitle}
            accent={accent}
            line={line}
          />
          <div className="relative flex flex-wrap justify-center gap-4 @2xl:gap-6">
            {quotes.map(item => (
              <figure
                key={item.id}
                className="flex w-full flex-col items-center rounded-[2rem] border bg-white px-6 py-8 text-center @xl:w-[calc(50%-0.75rem)] @3xl:w-[calc(33.333%-1rem)]"
                style={{ borderColor: line }}
              >
                <span className={`${cormorant.className} h-8 text-6xl leading-none`} style={{ color: tint(primary, 55) }} aria-hidden>
                  “
                </span>
                <blockquote className={`${cormorant.className} flex-1 text-xl leading-snug wrap-break-word italic @2xl:text-2xl`}>
                  {item.quote}
                </blockquote>
                <figcaption className="mt-6 flex flex-col items-center gap-2">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-12 rounded-full object-cover" />
                  ) : (
                    <span
                      className="flex size-12 items-center justify-center rounded-full text-sm font-semibold text-white"
                      style={{ background: gradient }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span>
                    <span className="block text-sm font-semibold wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && (
                      <span className="block text-xs" style={{ color: MUTED }}>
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
        <section id="news" className="relative px-5 py-16 @3xl:px-12 @3xl:py-28">
          <Heading kicker="Newsroom" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} accent={accent} line={line} />
          <div className="grid grid-cols-1 gap-10 @md:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-8">
            {news.items.map(item => (
              <article key={item.id} className="flex flex-col items-center text-center">
                <div className="h-56 w-full max-w-72 overflow-hidden rounded-t-full rounded-b-3xl border-4 border-white shadow-sm @2xl:h-64">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="size-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="size-full" />
                  )}
                </div>
                {item.date && (
                  <span className={`${cormorant.className} mt-5 text-base font-medium italic @2xl:text-lg`} style={{ color: accent }}>
                    {item.date}
                  </span>
                )}
                <h3 className={`${cormorant.className} mt-1 text-2xl leading-tight font-semibold wrap-break-word @2xl:text-3xl`}>
                  {item.title || "News Item"}
                </h3>
                {item.body && (
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                    {item.body}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Events */}
      {events.length > 0 && (
        <section id="events" className="relative px-5 py-16 @3xl:px-12 @3xl:py-24" style={{ backgroundColor: blush }}>
          <Heading
            kicker="Save the date"
            title={eventsConfig.title || "Upcoming Events"}
            subtitle={eventsConfig.subtitle}
            accent={accent}
            line={line}
          />
          <div className="relative mx-auto flex max-w-5xl flex-wrap justify-center gap-4 @2xl:gap-6">
            {events.map(event => {
              const date = eventDate(event.date);
              return (
                <article
                  key={event.id}
                  className="flex w-full flex-col items-center rounded-[2rem] border bg-white px-6 py-8 text-center @xl:w-[calc(50%-0.75rem)] @3xl:w-[calc(33.333%-1rem)]"
                  style={{ borderColor: line }}
                >
                  {date.day ? (
                    <div
                      className="flex size-20 flex-col items-center justify-center rounded-full border @2xl:size-24"
                      style={{ borderColor: line, backgroundColor: blush, color: accent }}
                    >
                      <span className={`${cormorant.className} text-3xl leading-none font-semibold @2xl:text-4xl`}>{date.day}</span>
                      <span className="mt-0.5 text-xs font-medium tracking-wide uppercase">{date.month}</span>
                    </div>
                  ) : (
                    date.long && (
                      <span className={`${cormorant.className} text-lg font-medium wrap-break-word italic @2xl:text-xl`} style={{ color: accent }}>
                        {date.long}
                      </span>
                    )
                  )}
                  {date.day && date.year && (
                    <span className="mt-2 text-xs tracking-wide" style={{ color: MUTED }}>
                      {date.year}
                    </span>
                  )}
                  <h3 className={`${cormorant.className} mt-3 text-2xl leading-tight font-semibold wrap-break-word @2xl:text-3xl`}>{event.title}</h3>
                  {(event.time || event.location) && (
                    <div className="mt-3 flex flex-col items-center gap-1 text-sm" style={{ color: MUTED }}>
                      {event.time && (
                        <span className="inline-flex max-w-full items-center gap-1.5">
                          <Clock className="size-4 shrink-0" style={{ color: accent }} />
                          <span className="min-w-0 wrap-break-word">{event.time}</span>
                        </span>
                      )}
                      {event.location && (
                        <span className="inline-flex max-w-full items-center gap-1.5">
                          <MapPin className="size-4 shrink-0" style={{ color: accent }} />
                          <span className="min-w-0 wrap-break-word">{event.location}</span>
                        </span>
                      )}
                    </div>
                  )}
                  {event.description && (
                    <p className="mt-3 text-sm leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                      {event.description}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className="relative px-3 pb-16 @3xl:px-8 @3xl:pb-28">
          <div
            className="relative overflow-hidden rounded-[2rem] border px-5 py-12 @2xl:rounded-[3rem] @3xl:px-14 @3xl:py-20"
            style={{ backgroundColor: blush, borderColor: line }}
          >
            <Orb className="-top-16 -left-16 size-44 @2xl:size-72" background={tint(primary, 14)} />
            <Orb className="-right-12 -bottom-12 size-40 @2xl:size-64" border={line} />
            <div className="relative">
              <Heading
                kicker="Join our family"
                title={admissions.title || "Admissions"}
                subtitle={admissions.description}
                accent={accent}
                line={line}
              />

              {requirements.length > 0 && (
                <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-2">
                  {requirements.map((req, i) => (
                    <span
                      key={i}
                      className="rounded-full border bg-white px-4 py-1.5 text-sm wrap-break-word"
                      style={{ borderColor: line, color: MUTED }}
                    >
                      <span style={{ color: accent }}>✿</span> {req}
                    </span>
                  ))}
                </div>
              )}

              {classRows.length > 0 && (
                <div className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-3 @2xl:mt-10 @2xl:gap-4">
                  {classRows.map(row => (
                    <div
                      key={row.id}
                      className="flex w-full flex-col items-center rounded-[2rem] border bg-white px-5 py-5 text-center @xl:w-[calc(50%-0.5rem)] @3xl:w-[calc(33.333%-0.75rem)]"
                      style={{ borderColor: line }}
                    >
                      <div className={`${cormorant.className} text-2xl font-semibold wrap-break-word`}>{row.name || "Class"}</div>
                      {row.ageRange && (
                        <div className="text-sm" style={{ color: MUTED }}>
                          Ages {row.ageRange}
                        </div>
                      )}
                      {row.spots && (
                        <div className="mt-2 rounded-full px-3 py-0.5 text-xs font-medium" style={{ backgroundColor: blush, color: accent }}>
                          {row.spots} spots
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {admissions.buttonText && (
                <div className="mt-10 flex justify-center">
                  <Cta interactive={interactive} background={gradient}>
                    {admissions.buttonText}
                  </Cta>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section id="faq" className="relative px-5 pb-16 @3xl:px-12 @3xl:pb-28">
          <Heading kicker="Good to know" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} accent={accent} line={line} />
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            {faqs.map((item, i) => (
              <details
                key={item.id}
                open={i === 0}
                className="group rounded-[2rem] border bg-white/70 px-6 py-1 open:bg-white"
                style={{ borderColor: line }}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-full py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b2a30] [&::-webkit-details-marker]:hidden">
                  <span className={`${cormorant.className} min-w-0 text-xl leading-snug font-semibold wrap-break-word @2xl:text-2xl`}>
                    {item.question}
                  </span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border" style={{ borderColor: line, color: accent }}>
                    <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                  </span>
                </summary>
                {item.answer && (
                  <p className="pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line @2xl:text-base" style={{ color: MUTED }}>
                    {item.answer}
                  </p>
                )}
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className="relative px-5 pb-16 @3xl:px-12 @3xl:pb-28">
          <Heading kicker="Say hello" title={contact.title || "Contact Us"} accent={accent} line={line} />
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:gap-5">
            {contact.address && (
              <ContactItem icon={<MapPin className="size-5" />} label="Visit us" accent={accent} line={line}>
                {contact.address}
              </ContactItem>
            )}
            {phones.length > 0 && (
              <ContactItem icon={<Phone className="size-5" />} label="Call us" accent={accent} line={line}>
                {phones.map(p => (
                  <div key={p.id}>{p.value}</div>
                ))}
              </ContactItem>
            )}
            {contact.email && (
              <ContactItem icon={<Mail className="size-5" />} label="Write to us" accent={accent} line={line}>
                {contact.email}
              </ContactItem>
            )}
            {hours.length > 0 && (
              <ContactItem icon={<Clock className="size-5" />} label="Office hours" accent={accent} line={line}>
                {hours.map(o => (
                  <div key={o.id}>{o.value}</div>
                ))}
              </ContactItem>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="relative border-t px-5 py-10 text-center @2xl:px-12" style={{ borderColor: line, backgroundColor: blush }}>
          <div className={`${cormorant.className} text-2xl font-semibold wrap-break-word @2xl:text-3xl`}>{name}</div>
          <div className="my-4">
            <Divider line={line} color={accent} />
          </div>
          <p className="text-xs wrap-break-word @2xl:text-sm" style={{ color: MUTED }}>
            © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
          </p>
        </footer>
      )}
    </div>
  );
};
