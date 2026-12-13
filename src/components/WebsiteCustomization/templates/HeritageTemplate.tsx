"use client";

/* eslint-disable @next/next/no-img-element */
import { Check, Clock, ImageIcon, Mail, MapPin, Minus, Phone, Plus } from "lucide-react";
import { Playfair_Display } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, fade, faqItems, initials, shade, teamMembers, testimonialItems } from "./shared";
import { TemplateProps } from "./types";

const serif = Playfair_Display({ subsets: ["latin"], display: "swap" });

const GOLD = "#C9A24B";
const IVORY = "#FAF7F2";
const INK = "#1b1b22";

// Gallery photos get different heights so the wall feels like a magazine spread, not a grid.
const GALLERY_HEIGHTS = ["h-44 @2xl:h-72", "h-36 @2xl:h-52", "h-52 @2xl:h-80", "h-40 @2xl:h-60"];

const Rule = ({ className = "" }: { className?: string }) => <span className={`block h-px w-12 ${className}`} style={{ backgroundColor: GOLD }} />;

const Label = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <span
    className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] uppercase @2xl:text-xs"
    style={{ color: light ? GOLD : "#8a6d2b" }}
  >
    <Rule />
    {children}
  </span>
);

const Placeholder = ({ className = "", dark = false }: { className?: string; dark?: boolean }) => (
  <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: dark ? "rgba(255,255,255,0.08)" : "#ece6da" }}>
    <ImageIcon className="size-7" style={{ color: dark ? "rgba(255,255,255,0.35)" : "#c8bfae" }} />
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
  const classes = `inline-block rounded-sm px-5 py-3 text-xs font-semibold tracking-[0.14em] uppercase @2xl:px-8 @2xl:py-4 ${className}`;
  const style = { backgroundColor: background, color };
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

const ContactRow = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
  <div className="flex items-start gap-4 border-t py-5" style={{ borderColor: "#e4dccb" }}>
    <span className="mt-0.5 shrink-0" style={{ color: "#8a6d2b" }}>
      {icon}
    </span>
    <div className="min-w-0">
      <div className="text-[11px] font-semibold tracking-[0.2em] text-zinc-500 uppercase">{label}</div>
      <div className="mt-1 text-sm wrap-break-word @2xl:text-base" style={{ color: INK }}>
        {children}
      </div>
    </div>
  </div>
);

export const HeritageTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const upcoming = eventItems(config);
  const questions = faqItems(config);
  const quotes = testimonialItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const deep = shade(primary);

  const navLinks = [
    about.visible && { label: "About", href: "#about" },
    members.length > 0 && { label: "Team", href: "#team" },
    gallery.visible && { label: "Gallery", href: "#gallery" },
    news.visible && { label: "News", href: "#news" },
    upcoming.length > 0 && { label: "Events", href: "#events" },
    admissions.visible && { label: "Admissions", href: "#admissions" },
    questions.length > 0 && { label: "FAQ", href: "#faq" },
    contact.visible && { label: "Contact", href: "#contact" },
  ].filter(Boolean) as { label: string; href: string }[];

  const heading = `${serif.className} font-medium`;

  return (
    <div className="w-full bg-white font-sans" style={{ color: INK }}>
      {/* Top strip */}
      <div className="hidden items-center justify-between px-12 py-2 text-xs text-white/80 @2xl:flex" style={{ backgroundColor: deep }}>
        <span className="tracking-[0.18em] uppercase">{schoolIdentity.motto || "Excellence · Integrity · Service"}</span>
        {interactive ? (
          <a href={PARENT_LOGIN_HREF} className="tracking-wide hover:text-white">
            Parent Login
          </a>
        ) : (
          <span className="tracking-wide">Parent Login</span>
        )}
      </div>

      {/* Navbar */}
      <header
        className="flex items-center justify-between gap-3 border-b px-5 py-4 @3xl:px-12 @3xl:py-5"
        style={{ borderColor: "#eee8dc", backgroundColor: "#fff" }}
      >
        <div className="flex min-w-0 items-center gap-3">
          {schoolIdentity.logoUrl ? (
            <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 object-contain" />
          ) : (
            <div
              className={`${serif.className} flex size-10 shrink-0 items-center justify-center text-xl text-white`}
              style={{ backgroundColor: deep, outline: `1px solid ${GOLD}`, outlineOffset: 2 }}
            >
              {(schoolIdentity.name || "S").charAt(0)}
            </div>
          )}
          <span className={`${heading} truncate text-base @2xl:text-xl`}>{schoolIdentity.name || "Your School"}</span>
        </div>
        <nav className="hidden items-center gap-8 text-[13px] font-medium tracking-[0.08em] text-zinc-600 uppercase @4xl:flex">
          {navLinks.map(link =>
            interactive ? (
              <a key={link.href} href={link.href} className="hover:text-zinc-900">
                {link.label}
              </a>
            ) : (
              <span key={link.href}>{link.label}</span>
            ),
          )}
        </nav>
        <div className="hidden shrink-0 @xl:block">
          <Cta interactive={interactive} background={primary} className="px-4! py-2.5! @2xl:px-6! @2xl:py-3!">
            {hero.buttonText || "Apply Now"}
          </Cta>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative flex min-h-90 items-end overflow-hidden @2xl:min-h-140">
            {hero.backgroundImageUrl ? (
              <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
            ) : (
              <div className="absolute inset-0" style={{ backgroundColor: deep }} />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to top, ${fade(shade(primary, 20), 95)} 8%, ${fade(shade(primary, 20), 75)} 55%, ${fade(shade(primary, 20), 55)})`,
              }}
            />
            <div className="relative flex max-w-3xl flex-col items-start gap-4 px-5 pt-24 pb-10 text-white @2xl:gap-6 @2xl:px-12 @2xl:pb-20">
              <Rule className="w-16!" />
              <h1 className={`${heading} text-3xl leading-[1.1] @2xl:text-7xl`}>{hero.headline || "Welcome to our school"}</h1>
              {hero.subtitle && <p className="max-w-xl text-sm leading-relaxed text-white @2xl:text-lg">{hero.subtitle}</p>}
              {hero.buttonText && (
                <Cta interactive={interactive} background={GOLD} color={INK} className="mt-2">
                  {hero.buttonText}
                </Cta>
              )}
            </div>
          </section>
        ) : (
          <section
            className="grid grid-cols-1 items-center gap-8 px-5 py-10 @2xl:grid-cols-[1.1fr_0.9fr] @2xl:gap-16 @3xl:px-12 @3xl:py-20"
            style={{ backgroundColor: IVORY }}
          >
            <div className="flex flex-col items-start gap-4 @2xl:gap-6">
              <Label>{schoolIdentity.motto || "Est. for excellence"}</Label>
              <h1 className={`${heading} text-3xl leading-[1.1] @2xl:text-6xl`}>{hero.headline || "Welcome to our school"}</h1>
              {hero.subtitle && <p className="max-w-lg text-sm leading-relaxed text-zinc-600 @2xl:text-lg">{hero.subtitle}</p>}
              {hero.buttonText && (
                <Cta interactive={interactive} background={primary} className="mt-2">
                  {hero.buttonText}
                </Cta>
              )}
            </div>
            <div className="relative mx-auto w-full max-w-sm @2xl:max-w-none">
              <div className="absolute -right-3 -bottom-3 size-full rounded-t-[999px] border" style={{ borderColor: GOLD }} />
              <div className="relative overflow-hidden rounded-t-[999px]">
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="h-72 w-full object-cover @2xl:h-120" />
                ) : (
                  <Placeholder className="h-72 w-full @2xl:h-120" />
                )}
              </div>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about">
          <div className="grid grid-cols-1 gap-6 px-5 py-12 @2xl:grid-cols-[0.8fr_1.2fr] @2xl:gap-16 @3xl:px-12 @3xl:py-20">
            <div className="flex flex-col items-start gap-4">
              <Label>Our story</Label>
              <h2 className={`${heading} text-3xl leading-tight @2xl:text-5xl`}>{about.title || "About Us"}</h2>
            </div>
            <div className="flex items-center">
              {about.text && <p className="text-base leading-[1.8] text-zinc-600 @2xl:text-xl @2xl:leading-[1.8]">{about.text}</p>}
            </div>
          </div>
          {about.stats.length > 0 && (
            <div className="grid grid-cols-2 px-5 py-8 @2xl:grid-cols-4 @2xl:py-12 @3xl:px-12" style={{ backgroundColor: deep }}>
              {about.stats.map(stat => (
                <div
                  key={stat.id}
                  className="px-3 py-5 text-center @2xl:border-l @2xl:first:border-l-0"
                  style={{ borderColor: "rgba(201,162,75,0.35)" }}
                >
                  <div className={`${serif.className} text-3xl @2xl:text-5xl`} style={{ color: GOLD }}>
                    {stat.value || "0"}
                  </div>
                  <div className="mt-2 text-[11px] tracking-[0.18em] text-white/75 uppercase @2xl:text-xs">{stat.label || "Label"}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className="px-5 py-12 @3xl:px-12 @3xl:py-20">
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Label>Faculty</Label>
            <h2 className={`${heading} text-3xl @2xl:text-5xl`}>{team.title || "Meet Our Team"}</h2>
            {team.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{team.subtitle}</p>}
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 @2xl:grid-cols-4 @2xl:gap-x-7 @2xl:gap-y-12">
            {members.map(member => (
              <figure key={member.id}>
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="aspect-[3/4] w-full object-cover" />
                ) : (
                  <div
                    className={`${serif.className} flex aspect-[3/4] w-full items-center justify-center text-5xl`}
                    style={{ backgroundColor: "#ece6da", color: "#766a50" }}
                  >
                    {initials(member.name)}
                  </div>
                )}
                <figcaption className="mt-4 border-t pt-3" style={{ borderColor: GOLD }}>
                  <div className={`${heading} text-lg @2xl:text-xl`}>{member.name || "Team Member"}</div>
                  {member.role && (
                    <div className="mt-1 text-[11px] font-semibold tracking-[0.18em] uppercase" style={{ color: "#8a6d2b" }}>
                      {member.role}
                    </div>
                  )}
                  {member.bio && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">{member.bio}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <section id="gallery" className="px-5 py-12 @3xl:px-12 @3xl:py-20" style={{ backgroundColor: IVORY }}>
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Label>Campus life</Label>
            <h2 className={`${heading} text-3xl @2xl:text-5xl`}>{gallery.title || "Gallery"}</h2>
            {gallery.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{gallery.subtitle}</p>}
          </div>
          <div className="columns-2 gap-3 @2xl:columns-3 @2xl:gap-5">
            {gallery.images.map((image, i) => {
              const height = GALLERY_HEIGHTS[i % GALLERY_HEIGHTS.length];
              return (
                <figure key={image.id} className="mb-3 break-inside-avoid @2xl:mb-5">
                  {image.url ? (
                    <img src={image.url} alt={image.title || "gallery"} className={`w-full object-cover ${height}`} />
                  ) : (
                    <Placeholder className={`w-full ${height}`} />
                  )}
                  {image.title && <figcaption className="mt-2 text-xs tracking-wide text-zinc-500 @2xl:text-sm">{image.title}</figcaption>}
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" className="px-5 py-12 text-white @3xl:px-12 @3xl:py-20" style={{ backgroundColor: deep }}>
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Label light>Voices</Label>
            <h2 className={`${heading} text-3xl @2xl:text-5xl`}>{testimonials.title || "What Parents Say"}</h2>
            {testimonials.subtitle && <p className="text-sm text-white/70 @2xl:text-lg">{testimonials.subtitle}</p>}
          </div>
          <div className="grid grid-cols-1 gap-10 @2xl:grid-cols-2 @2xl:gap-x-16 @2xl:gap-y-14">
            {quotes.map(item => (
              <figure key={item.id} className="flex flex-col">
                <span className={`${serif.className} text-6xl leading-none`} style={{ color: GOLD }}>
                  “
                </span>
                <blockquote className={`${serif.className} -mt-2 text-lg leading-relaxed text-white/90 italic @2xl:text-2xl @2xl:leading-relaxed`}>
                  {item.quote}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.author}
                      className="size-11 rounded-full object-cover"
                      style={{ outline: `1px solid ${GOLD}`, outlineOffset: 2 }}
                    />
                  ) : (
                    <span
                      className={`${serif.className} flex size-11 items-center justify-center rounded-full text-sm`}
                      style={{ outline: `1px solid ${GOLD}`, outlineOffset: 2, color: GOLD }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span>
                    <span className="block text-sm font-medium">{item.author || "Parent"}</span>
                    {item.role && <span className="block text-xs tracking-wide text-white/60">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* News: an editorial list */}
      {news.visible && (
        <section id="news" className="px-5 py-12 @3xl:px-12 @3xl:py-20">
          <div className="mb-6 flex flex-col items-start gap-3 @2xl:mb-10">
            <Label>Journal</Label>
            <h2 className={`${heading} text-3xl @2xl:text-5xl`}>{news.title || "Latest News & Updates"}</h2>
            {news.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{news.subtitle}</p>}
          </div>
          <div className="border-b" style={{ borderColor: "#e4dccb" }}>
            {news.items.map(item => (
              <article
                key={item.id}
                className="grid grid-cols-[1fr_5.5rem] items-center gap-4 border-t py-5 @2xl:grid-cols-[9rem_1fr_11rem] @2xl:gap-8 @2xl:py-7"
                style={{ borderColor: "#e4dccb" }}
              >
                <div className="hidden text-sm tracking-wide @2xl:block" style={{ color: "#8a6d2b" }}>
                  {item.date || "—"}
                </div>
                <div className="min-w-0">
                  {item.date && (
                    <div className="mb-1 text-xs tracking-wide @2xl:hidden" style={{ color: "#8a6d2b" }}>
                      {item.date}
                    </div>
                  )}
                  <h3 className={`${heading} text-lg @2xl:text-2xl`}>{item.title || "News Item"}</h3>
                  {item.body && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600">{item.body}</p>}
                </div>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="h-16 w-22 object-cover @2xl:h-28 @2xl:w-44" />
                ) : (
                  <Placeholder className="h-16 w-22 @2xl:h-28 @2xl:w-44" />
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Events: a dated programme */}
      {upcoming.length > 0 && (
        <section id="events" className="px-5 py-12 @3xl:px-12 @3xl:py-20" style={{ backgroundColor: IVORY }}>
          <div className="mb-6 flex flex-col items-start gap-3 @2xl:mb-10">
            <Label>Calendar</Label>
            <h2 className={`${heading} text-3xl @2xl:text-5xl`}>{events.title || "Upcoming Events"}</h2>
            {events.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{events.subtitle}</p>}
          </div>
          <div className="border-b" style={{ borderColor: "#e4dccb" }}>
            {upcoming.map(item => {
              const date = eventDate(item.date);
              return (
                <article key={item.id} className="flex items-start gap-5 border-t py-5 @2xl:gap-8 @2xl:py-7" style={{ borderColor: "#e4dccb" }}>
                  {date.day ? (
                    <div className="w-16 shrink-0 border-r pr-5 text-center @2xl:w-28 @2xl:pr-8" style={{ borderColor: GOLD }}>
                      <div className={`${serif.className} text-4xl leading-none @2xl:text-5xl`}>{date.day}</div>
                      <div className="mt-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase" style={{ color: "#8a6d2b" }}>
                        {date.month} {date.year}
                      </div>
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    {!date.day && date.long && (
                      <div className="mb-1 text-xs tracking-wide wrap-break-word" style={{ color: "#8a6d2b" }}>
                        {date.long}
                      </div>
                    )}
                    <h3 className={`${heading} text-lg wrap-break-word @2xl:text-2xl`}>{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="mt-2 flex flex-col gap-1.5 text-sm text-zinc-600 @xl:flex-row @xl:flex-wrap @xl:gap-x-6">
                        {item.time && (
                          <span className="flex items-start gap-2">
                            <Clock className="mt-0.5 size-4 shrink-0" style={{ color: "#8a6d2b" }} />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex items-start gap-2">
                            <MapPin className="mt-0.5 size-4 shrink-0" style={{ color: "#8a6d2b" }} />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600">{item.description}</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className="px-5 py-12 text-white @3xl:px-12 @3xl:py-20" style={{ backgroundColor: deep }}>
          <div className="grid grid-cols-1 gap-8 @2xl:grid-cols-[0.9fr_1.1fr] @2xl:gap-16">
            <div className="flex flex-col items-start gap-4 @2xl:gap-5">
              <Label light>Admissions</Label>
              <h2 className={`${heading} text-3xl leading-tight @2xl:text-5xl`}>{admissions.title || "Admissions"}</h2>
              {admissions.description && <p className="text-sm leading-relaxed text-white/75 @2xl:text-lg">{admissions.description}</p>}
              {admissions.buttonText && (
                <Cta interactive={interactive} background={GOLD} color={INK} className="mt-2">
                  {admissions.buttonText}
                </Cta>
              )}
            </div>

            <div className="flex flex-col gap-8">
              {admissions.requirements && (
                <div>
                  <h3 className="mb-3 text-[11px] font-semibold tracking-[0.22em] uppercase" style={{ color: GOLD }}>
                    Requirements
                  </h3>
                  <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 @xl:grid-cols-2">
                    {admissions.requirements
                      .split(",")
                      .map(part => part.trim())
                      .filter(Boolean)
                      .map((req, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-white/85 @2xl:text-base">
                          <Check className="mt-1 size-4 shrink-0" style={{ color: GOLD }} />
                          {req}
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              {admissions.classes.some(c => c.name || c.ageRange || c.spots) && (
                <div>
                  <h3 className="mb-1 text-[11px] font-semibold tracking-[0.22em] uppercase" style={{ color: GOLD }}>
                    Places available
                  </h3>
                  {admissions.classes
                    .filter(c => c.name || c.ageRange || c.spots)
                    .map(row => (
                      <div
                        key={row.id}
                        className="flex items-baseline justify-between gap-4 border-b py-3.5"
                        style={{ borderColor: "rgba(255,255,255,0.15)" }}
                      >
                        <div>
                          <div className={`${serif.className} text-lg @2xl:text-xl`}>{row.name || "Class"}</div>
                          {row.ageRange && <div className="text-xs text-white/60 @2xl:text-sm">Ages {row.ageRange}</div>}
                        </div>
                        {row.spots && (
                          <div className="shrink-0 text-sm" style={{ color: GOLD }}>
                            {row.spots} places
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {questions.length > 0 && (
        <section
          id="faq"
          className="grid grid-cols-1 gap-6 px-5 py-12 @2xl:grid-cols-[0.8fr_1.2fr] @2xl:gap-16 @3xl:px-12 @3xl:py-20"
          style={{ backgroundColor: IVORY }}
        >
          <div className="flex flex-col items-start gap-3 @2xl:gap-4">
            <Label>Questions</Label>
            <h2 className={`${heading} text-3xl leading-tight @2xl:text-5xl`}>{faq.title || "Frequently Asked Questions"}</h2>
            {faq.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{faq.subtitle}</p>}
          </div>
          <div className="min-w-0 border-b" style={{ borderColor: "#e4dccb" }}>
            {questions.map((item, i) => (
              <details key={item.id} open={i === 0} className="group border-t" style={{ borderColor: "#e4dccb" }}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 @2xl:py-6 [&::-webkit-details-marker]:hidden">
                  <span className={`${heading} min-w-0 text-lg wrap-break-word @2xl:text-2xl`}>{item.question}</span>
                  <span className="shrink-0" style={{ color: "#8a6d2b" }}>
                    <Plus className="size-5 group-open:hidden" />
                    <Minus className="hidden size-5 group-open:block" />
                  </span>
                </summary>
                {item.answer && (
                  <p className="pr-9 pb-6 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:text-base @2xl:leading-[1.8]">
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
        <section id="contact" className="grid grid-cols-1 gap-6 px-5 py-12 @2xl:grid-cols-[0.8fr_1.2fr] @2xl:gap-16 @3xl:px-12 @3xl:py-20">
          <div className="flex flex-col items-start gap-4">
            <Label>Get in touch</Label>
            <h2 className={`${heading} text-3xl leading-tight @2xl:text-5xl`}>{contact.title || "Contact Us"}</h2>
          </div>
          <div className="grid grid-cols-1 gap-x-10 @xl:grid-cols-2">
            {contact.address && (
              <ContactRow icon={<MapPin className="size-5" />} label="Address">
                {contact.address}
              </ContactRow>
            )}
            {contact.phones.some(p => p.value) && (
              <ContactRow icon={<Phone className="size-5" />} label="Telephone">
                {contact.phones
                  .filter(p => p.value)
                  .map(p => (
                    <div key={p.id}>{p.value}</div>
                  ))}
              </ContactRow>
            )}
            {contact.email && (
              <ContactRow icon={<Mail className="size-5" />} label="Email">
                {contact.email}
              </ContactRow>
            )}
            {contact.officeHours.some(h => h.value) && (
              <ContactRow icon={<Clock className="size-5" />} label="Office hours">
                {contact.officeHours
                  .filter(h => h.value)
                  .map(h => (
                    <div key={h.id}>{h.value}</div>
                  ))}
              </ContactRow>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="flex flex-col items-center gap-3 px-5 py-8 text-center" style={{ backgroundColor: shade(primary, 20) }}>
          <span className={`${heading} text-lg text-white @2xl:text-2xl`}>{schoolIdentity.name || "Your School"}</span>
          <Rule />
          <span className="text-xs text-white/60 @2xl:text-sm">
            © {FALLBACK_YEAR} {footer.text || schoolIdentity.name || "Your School"}. All rights reserved.
          </span>
        </footer>
      )}
    </div>
  );
};
