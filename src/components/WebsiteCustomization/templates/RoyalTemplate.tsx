"use client";

/* eslint-disable @next/next/no-img-element */
import { ChevronDown, Clock, ImageIcon, Mail, MapPin, Phone } from "lucide-react";
import { Libre_Baskerville } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const baskerville = Libre_Baskerville({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], display: "swap" });

const GOLD = "#B8903A"; // ornaments and borders
const GOLD_TEXT = "#7A5A14"; // gold dark enough for text on cream (AA)
const GOLD_LIGHT = "#E0C98A"; // gold for text on deep panels
const CREAM = "#F8F4EA";
const PARCHMENT = "#F0E7CE";
const INK = "#2a2418";

const caps = "uppercase tracking-[0.18em]";

const Ornament = ({ color = GOLD }: { color?: string }) => (
  <div className="flex items-center justify-center gap-3" aria-hidden>
    <span className="h-px w-12 @2xl:w-24" style={{ backgroundColor: color }} />
    <span className="size-2 rotate-45 border" style={{ borderColor: color }} />
    <span className="size-1.5 rotate-45" style={{ backgroundColor: color }} />
    <span className="size-2 rotate-45 border" style={{ borderColor: color }} />
    <span className="h-px w-12 @2xl:w-24" style={{ backgroundColor: color }} />
  </div>
);

const Heading = ({ title, subtitle, primary, light = false }: { title: string; subtitle?: string; primary: string; light?: boolean }) => (
  <div className="mb-8 flex flex-col items-center gap-4 text-center @2xl:mb-14">
    <h2 className={`text-2xl leading-snug font-bold ${caps} wrap-break-word @2xl:text-4xl`} style={{ color: light ? "#fff" : shade(primary, 75) }}>
      {title}
    </h2>
    <Ornament color={light ? GOLD_LIGHT : GOLD} />
    {subtitle && (
      <p className="max-w-2xl text-sm leading-relaxed italic @2xl:text-base" style={{ color: light ? "rgba(255,255,255,0.8)" : "#52493a" }}>
        {subtitle}
      </p>
    )}
  </div>
);

const Corners = ({ color = GOLD, inset = "top-2 left-2 right-2 bottom-2" }: { color?: string; inset?: string }) => {
  const c = "absolute size-4 @2xl:size-6";
  return (
    <div className={`pointer-events-none absolute ${inset}`} aria-hidden>
      <span className={`${c} top-0 left-0 border-t-2 border-l-2`} style={{ borderColor: color }} />
      <span className={`${c} top-0 right-0 border-t-2 border-r-2`} style={{ borderColor: color }} />
      <span className={`${c} bottom-0 left-0 border-b-2 border-l-2`} style={{ borderColor: color }} />
      <span className={`${c} right-0 bottom-0 border-r-2 border-b-2`} style={{ borderColor: color }} />
    </div>
  );
};

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: tint(color, 12) }}>
    <ImageIcon className="size-7" style={{ color: tint(color, 45) }} />
  </div>
);

const Cta = ({ interactive, children, className = "" }: { interactive: boolean; children: React.ReactNode; className?: string }) => {
  const classes = `inline-flex items-center justify-center border-2 px-6 py-2.5 text-xs font-bold ${caps} @2xl:px-9 @2xl:py-3.5 @2xl:text-sm ${className}`;
  const style = { backgroundColor: GOLD, borderColor: GOLD, color: "#1a1408" };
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

const Crest = ({ logoUrl, name, primary, className }: { logoUrl: string; name: string; primary: string; className: string }) => (
  <div className={`shrink-0 rounded-full border-2 p-1 ${className}`} style={{ borderColor: GOLD }}>
    {logoUrl ? (
      <img src={logoUrl} alt="logo" className="size-full rounded-full object-cover" />
    ) : (
      <div
        className="flex size-full items-center justify-center rounded-full text-2xl font-bold text-white @2xl:text-4xl"
        style={{ background: `linear-gradient(145deg, ${primary}, ${shade(primary, 50)})` }}
      >
        {(name || "S").charAt(0)}
      </div>
    )}
  </div>
);

const ContactBox = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
  <div className="flex flex-col items-center gap-3 border p-6 text-center" style={{ borderColor: GOLD, backgroundColor: "#fff" }}>
    <span className="flex size-11 items-center justify-center rounded-full border" style={{ borderColor: GOLD, color: GOLD_TEXT }}>
      {icon}
    </span>
    <div className={`text-xs font-bold ${caps}`} style={{ color: GOLD_TEXT }}>
      {label}
    </div>
    <div className="text-sm leading-relaxed wrap-break-word @2xl:text-base" style={{ color: INK }}>
      {children}
    </div>
  </div>
);

export const RoyalTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const deep = shade(primary, 55);
  const deeper = shade(primary, 38);
  const name = schoolIdentity.name || "Your School";
  const requirements = admissions.requirements
    .split(",")
    .map(part => part.trim())
    .filter(Boolean);
  const classRows = admissions.classes.filter(c => c.name || c.ageRange || c.spots);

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

  const section = "px-5 py-12 @3xl:px-14 @3xl:py-20";

  const heroImage = (className: string) =>
    hero.backgroundImageUrl ? (
      <img src={hero.backgroundImageUrl} alt="hero" className={`w-full object-cover ${className}`} />
    ) : (
      <div
        className={`flex w-full items-center justify-center ${className}`}
        style={{ background: `linear-gradient(145deg, ${primary}, ${deeper})` }}
      >
        <ImageIcon className="size-10 text-white/40" />
      </div>
    );

  const heroText = (
    <>
      <span className={`text-xs font-bold ${caps}`} style={{ color: GOLD_LIGHT }}>
        Est. in pursuit of excellence
      </span>
      <h1 className="text-2xl leading-tight font-bold wrap-break-word text-white @2xl:text-5xl">{hero.headline || "Welcome to our school"}</h1>
      <Ornament color={GOLD_LIGHT} />
      {hero.subtitle && <p className="max-w-xl text-sm leading-relaxed text-white/85 italic @2xl:text-base">{hero.subtitle}</p>}
      {hero.buttonText && (
        <Cta interactive={interactive} className="mt-1">
          {hero.buttonText}
        </Cta>
      )}
    </>
  );

  return (
    <div className={`${baskerville.className} w-full overflow-hidden`} style={{ backgroundColor: CREAM, color: INK }}>
      {/* Masthead */}
      <header className="px-5 pt-8 text-center @3xl:px-14 @3xl:pt-10">
        <div className="flex flex-col items-center gap-3 @2xl:gap-4">
          <Crest logoUrl={schoolIdentity.logoUrl} name={name} primary={primary} className="size-20 @2xl:size-28" />
          <div className="text-lg leading-snug font-bold wrap-break-word @2xl:text-3xl" style={{ color: shade(primary, 75) }}>
            <span className={caps}>{name}</span>
          </div>
          {schoolIdentity.motto && (
            <div className="text-sm wrap-break-word italic @2xl:text-base" style={{ color: GOLD_TEXT }}>
              “{schoolIdentity.motto}”
            </div>
          )}
        </div>
        <div className="mt-6 border-y-4 border-double py-3 @2xl:mt-8" style={{ borderColor: GOLD }}>
          {navLinks.length > 0 && (
            <nav
              className={`hidden flex-wrap items-center justify-center gap-x-9 gap-y-2 text-xs font-bold ${caps} @4xl:flex`}
              style={{ color: shade(primary, 70) }}
            >
              {navLinks.map(link =>
                interactive ? (
                  <a key={link.href} href={link.href} className="py-1 hover:underline">
                    {link.label}
                  </a>
                ) : (
                  <span key={link.href} className="py-1">
                    {link.label}
                  </span>
                ),
              )}
            </nav>
          )}
          <div className="hidden items-center justify-center gap-6 @xl:flex @4xl:mt-3">
            <span className={`text-xs font-bold ${caps}`} style={{ color: GOLD_TEXT }}>
              {interactive ? <a href={PARENT_LOGIN_HREF}>Parent Login</a> : "Parent Login"}
            </span>
            <Cta interactive={interactive} className="px-5! py-2! text-xs!">
              {hero.buttonText || "Apply Now"}
            </Cta>
          </div>
          <div className={`text-xs ${caps} @xl:hidden`} style={{ color: GOLD_TEXT }}>
            {interactive ? <a href={PARENT_LOGIN_HREF}>Parent Login</a> : "Parent Login"}
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible && (
        <section className="px-3 pt-6 @3xl:px-14 @3xl:pt-10">
          {hero.layout === "full-image" ? (
            <div className="relative border-[3px] p-2 @2xl:p-3" style={{ borderColor: GOLD }}>
              <div className="relative flex min-h-96 items-end justify-center overflow-hidden @2xl:min-h-140">
                {heroImage("absolute inset-0 h-full")}
                <div
                  className="relative m-3 flex max-w-2xl flex-col items-center gap-3 border p-6 text-center @2xl:m-8 @2xl:gap-4 @2xl:p-10"
                  style={{ backgroundColor: `color-mix(in srgb, ${deep} 92%, transparent)`, borderColor: GOLD }}
                >
                  {heroText}
                </div>
              </div>
              <Corners inset="top-4 left-4 right-4 bottom-4 @2xl:top-6 @2xl:left-6 @2xl:right-6 @2xl:bottom-6" color={GOLD_LIGHT} />
            </div>
          ) : (
            <div className="relative border-[3px] p-2 @2xl:p-3" style={{ borderColor: GOLD }}>
              <div className="grid grid-cols-1 @3xl:grid-cols-2">
                <div
                  className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center @2xl:gap-4 @2xl:px-12 @2xl:py-16"
                  style={{ backgroundColor: deep }}
                >
                  {heroText}
                </div>
                {heroImage("h-64 @3xl:h-full @3xl:min-h-120")}
              </div>
              <Corners color={GOLD_LIGHT} inset="top-4 left-4 right-4 bottom-4 @2xl:top-6 @2xl:left-6 @2xl:right-6 @2xl:bottom-6" />
            </div>
          )}
        </section>
      )}

      {/* About */}
      {about.visible && (
        <section id="about" className={section}>
          <Heading title={about.title || "About Us"} primary={primary} />
          {about.text && (
            <p className="mx-auto max-w-3xl text-center text-sm leading-loose wrap-break-word @2xl:text-lg @2xl:leading-loose">{about.text}</p>
          )}
          {about.stats.length > 0 && (
            <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-3 @2xl:mt-14 @2xl:grid-cols-4 @2xl:gap-5">
              {about.stats.map(stat => (
                <div key={stat.id} className="border-2 p-1" style={{ borderColor: GOLD }}>
                  <div
                    className="flex h-full flex-col items-center justify-center gap-2 border px-3 py-6 text-center @2xl:py-8"
                    style={{ borderColor: GOLD, backgroundColor: "#fff" }}
                  >
                    <div className="text-3xl font-bold @2xl:text-5xl" style={{ color: shade(primary, 70) }}>
                      {stat.value || "0"}
                    </div>
                    <span className="h-px w-8" style={{ backgroundColor: GOLD }} />
                    <div className={`text-xs font-bold ${caps} wrap-break-word`} style={{ color: GOLD_TEXT }}>
                      {stat.label || "Label"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className={`${section} pt-0! @3xl:pt-0!`}>
          <Heading title={team.title || "Meet Our Team"} subtitle={team.subtitle} primary={primary} />
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-6 gap-y-10 @md:grid-cols-2 @3xl:grid-cols-3 @4xl:grid-cols-4">
            {members.map(member => (
              <div key={member.id} className="flex flex-col items-center text-center">
                <div className="aspect-4/5 w-36 rounded-[50%] border-2 p-1.5 @2xl:w-44" style={{ borderColor: GOLD }}>
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="size-full rounded-[50%] object-cover" />
                  ) : (
                    <div
                      className="flex size-full items-center justify-center rounded-[50%] text-3xl font-bold text-white"
                      style={{ background: `linear-gradient(145deg, ${primary}, ${deeper})` }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <div className="mt-4 text-base font-bold wrap-break-word @2xl:text-lg" style={{ color: shade(primary, 75) }}>
                  {member.name || "Team Member"}
                </div>
                {member.role && (
                  <div className={`mt-1 text-xs font-bold ${caps}`} style={{ color: GOLD_TEXT }}>
                    {member.role}
                  </div>
                )}
                {member.bio && <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-700 italic @2xl:text-sm">{member.bio}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <section id="gallery" className={`${section} pt-0! @3xl:pt-0!`}>
          <Heading title={gallery.title || "Gallery"} subtitle={gallery.subtitle} primary={primary} />
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 @md:grid-cols-2 @3xl:grid-cols-3 @3xl:gap-6">
            {gallery.images.map(image => (
              <figure key={image.id} className="border bg-white p-2 @2xl:p-3" style={{ borderColor: GOLD }}>
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="aspect-4/3 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full" />
                )}
                {image.title && (
                  <figcaption className="pt-2.5 pb-0.5 text-center text-xs wrap-break-word italic @2xl:text-sm" style={{ color: GOLD_TEXT }}>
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
        <section id="testimonials" className="px-5 py-12 @3xl:px-14 @3xl:py-20" style={{ backgroundColor: deep }}>
          <Heading title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} primary={primary} light />
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 @3xl:grid-cols-3">
            {quotes.map(item => (
              <figure key={item.id} className="relative flex flex-col items-center border p-6 text-center @2xl:p-8" style={{ borderColor: GOLD }}>
                <span className="text-5xl leading-none" style={{ color: GOLD_LIGHT }} aria-hidden>
                  “
                </span>
                <blockquote className="flex-1 text-sm leading-loose wrap-break-word text-white italic @2xl:text-base">{item.quote}</blockquote>
                <figcaption className="mt-6 flex flex-col items-center gap-2">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-12 rounded-full border-2 object-cover" style={{ borderColor: GOLD }} />
                  ) : (
                    <span
                      className="flex size-12 items-center justify-center rounded-full border-2 text-sm font-bold text-white"
                      style={{ borderColor: GOLD }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className={`text-xs font-bold ${caps} text-white`}>{item.author || "Parent"}</span>
                  {item.role && (
                    <span className="text-xs italic" style={{ color: GOLD_LIGHT }}>
                      {item.role}
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && (
        <section id="news" className={section}>
          <Heading title={news.title || "Latest News & Updates"} subtitle={news.subtitle} primary={primary} />
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 @md:grid-cols-2 @3xl:grid-cols-3 @3xl:gap-7">
            {news.items.map(item => (
              <article key={item.id} className="flex flex-col border-2 bg-white p-2" style={{ borderColor: GOLD }}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover @2xl:h-52" />
                ) : (
                  <Placeholder color={primary} className="h-44 w-full @2xl:h-52" />
                )}
                <div className="flex flex-1 flex-col items-center gap-2 px-4 py-5 text-center">
                  {item.date && (
                    <span className={`text-xs font-bold ${caps}`} style={{ color: GOLD_TEXT }}>
                      {item.date}
                    </span>
                  )}
                  <h3 className="text-base leading-snug font-bold wrap-break-word @2xl:text-xl" style={{ color: shade(primary, 75) }}>
                    {item.title || "News Item"}
                  </h3>
                  {item.body && <p className="line-clamp-3 text-sm leading-relaxed text-zinc-700">{item.body}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <section id="events" className={`${section} pt-0! @3xl:pt-0!`}>
          <Heading title={events.title || "Upcoming Events"} subtitle={events.subtitle} primary={primary} />
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            {eventList.map(item => {
              const date = eventDate(item.date);
              return (
                <article key={item.id} className="flex items-stretch gap-4 border-2 bg-white p-2 @2xl:gap-5" style={{ borderColor: GOLD }}>
                  {date.day && (
                    <div
                      className="flex w-16 shrink-0 flex-col items-center justify-center px-1 py-3 text-center @2xl:w-20"
                      style={{ backgroundColor: deep }}
                    >
                      <span className="text-2xl leading-none font-bold text-white @2xl:text-3xl">{date.day}</span>
                      <span className={`mt-1 text-xs font-bold ${caps}`} style={{ color: GOLD_LIGHT }}>
                        {date.month}
                      </span>
                      <span className="mt-0.5 text-xs text-white/80">{date.year}</span>
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-2 pr-2">
                    {!date.day && date.long && (
                      <span className={`text-xs font-bold ${caps} wrap-break-word`} style={{ color: GOLD_TEXT }}>
                        {date.long}
                      </span>
                    )}
                    <h3 className="text-base leading-snug font-bold wrap-break-word @2xl:text-xl" style={{ color: shade(primary, 75) }}>
                      {item.title}
                    </h3>
                    {(item.time || item.location) && (
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-zinc-700 italic">
                        {item.time && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Clock className="size-4 shrink-0" style={{ color: GOLD_TEXT }} />
                            <span className="wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-4 shrink-0" style={{ color: GOLD_TEXT }} />
                            <span className="wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && <p className="text-sm leading-relaxed wrap-break-word text-zinc-700">{item.description}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className="px-3 pb-12 @3xl:px-14 @3xl:pb-20">
          <div
            className="relative mx-auto max-w-5xl border-4 border-double px-5 py-10 text-center @2xl:px-14 @2xl:py-14"
            style={{ borderColor: GOLD, backgroundColor: PARCHMENT }}
          >
            <Heading title={admissions.title || "Admissions"} subtitle={admissions.description} primary={primary} />
            {requirements.length > 0 && (
              <div className="mb-8 flex flex-col items-center gap-3">
                <span className={`text-xs font-bold ${caps}`} style={{ color: GOLD_TEXT }}>
                  Requirements
                </span>
                <div className="flex flex-wrap justify-center gap-2">
                  {requirements.map((req, i) => (
                    <span key={i} className="border px-4 py-1.5 text-sm wrap-break-word italic" style={{ borderColor: GOLD, backgroundColor: CREAM }}>
                      {req}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {classRows.length > 0 && (
              <div className="mx-auto mb-8 max-w-2xl border-y-2 text-left" style={{ borderColor: GOLD }}>
                {classRows.map((row, i) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-4 px-1 py-4"
                    style={i > 0 ? { borderTop: `1px solid ${GOLD}` } : undefined}
                  >
                    <div className="min-w-0">
                      <div className="text-base font-bold wrap-break-word @2xl:text-lg" style={{ color: shade(primary, 75) }}>
                        {row.name || "Class"}
                      </div>
                      {row.ageRange && <div className="text-sm text-zinc-700 italic">Ages {row.ageRange}</div>}
                    </div>
                    {row.spots && (
                      <div className={`shrink-0 text-xs font-bold ${caps}`} style={{ color: GOLD_TEXT }}>
                        {row.spots} places
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {admissions.buttonText && (
              <Cta interactive={interactive} className="">
                {admissions.buttonText}
              </Cta>
            )}
            <Corners inset="top-2 left-2 right-2 bottom-2" />
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <section id="faq" className={`${section} ${admissions.visible ? "pt-0! @3xl:pt-0!" : ""}`}>
          <Heading title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} primary={primary} />
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            {faqList.map((item, i) => (
              <details key={item.id} open={i === 0} className="group border bg-white" style={{ borderColor: GOLD }}>
                <summary
                  className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-bold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current @2xl:text-lg [&::-webkit-details-marker]:hidden"
                  style={{ color: shade(primary, 75) }}
                >
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" style={{ color: GOLD_TEXT }} />
                </summary>
                {item.answer && (
                  <div
                    className="border-t px-5 py-4 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-700 @2xl:text-base"
                    style={{ borderColor: GOLD }}
                  >
                    {item.answer}
                  </div>
                )}
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className="px-5 pb-12 @3xl:px-14 @3xl:pb-20">
          <Heading title={contact.title || "Contact Us"} primary={primary} />
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 @xl:grid-cols-2">
            {contact.address && (
              <ContactBox icon={<MapPin className="size-5" />} label="Address">
                {contact.address}
              </ContactBox>
            )}
            {contact.phones.some(p => p.value) && (
              <ContactBox icon={<Phone className="size-5" />} label="Telephone">
                {contact.phones
                  .filter(p => p.value)
                  .map(p => (
                    <div key={p.id}>{p.value}</div>
                  ))}
              </ContactBox>
            )}
            {contact.email && (
              <ContactBox icon={<Mail className="size-5" />} label="Email">
                {contact.email}
              </ContactBox>
            )}
            {contact.officeHours.some(h => h.value) && (
              <ContactBox icon={<Clock className="size-5" />} label="Office Hours">
                {contact.officeHours
                  .filter(h => h.value)
                  .map(h => (
                    <div key={h.id}>{h.value}</div>
                  ))}
              </ContactBox>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer
          className="flex flex-col items-center gap-3 border-t-4 border-double px-5 py-10 text-center"
          style={{ backgroundColor: deeper, borderColor: GOLD }}
        >
          <Crest logoUrl={schoolIdentity.logoUrl} name={name} primary={primary} className="size-14 @2xl:size-16" />
          <div className={`text-sm font-bold ${caps} wrap-break-word text-white @2xl:text-lg`}>{name}</div>
          {schoolIdentity.motto && (
            <div className="text-xs wrap-break-word italic @2xl:text-sm" style={{ color: GOLD_LIGHT }}>
              {schoolIdentity.motto}
            </div>
          )}
          <Ornament color={GOLD} />
          <div className="text-xs wrap-break-word text-white/75 @2xl:text-sm">
            © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
          </div>
        </footer>
      )}
    </div>
  );
};
