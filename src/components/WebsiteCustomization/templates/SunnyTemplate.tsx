"use client";

/* eslint-disable @next/next/no-img-element */
import { Clock, ImageIcon, Mail, MapPin, Minus, Phone, Plus } from "lucide-react";
import { Fredoka } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const display = Fredoka({ subsets: ["latin"], display: "swap" });

// Fixed playful accents used for decoration. The school's own colour stays the main brand colour.
const SUN = "#FFC93C";
const BERRY = "#FF7A9C";
const SKY = "#5BC0F8";
const LEAF = "#6BD66F";
const ACCENTS = [SUN, BERRY, SKY, LEAF];

const Wave = ({ color, flip = false, className = "" }: { color: string; flip?: boolean; className?: string }) => (
  <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={`block h-6 w-full @2xl:h-14 ${flip ? "rotate-180" : ""} ${className}`} aria-hidden>
    <path d="M0,40 C180,80 360,0 540,36 C720,72 900,4 1080,36 C1260,68 1350,24 1440,40 L1440,80 L0,80 Z" fill={color} />
  </svg>
);

const Placeholder = ({ className = "", color }: { className?: string; color: string }) => (
  <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: tint(color, 18) }}>
    <ImageIcon className="size-8" style={{ color: tint(color, 55) }} />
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
  const classes = `inline-block rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_0_rgba(0,0,0,0.18)] @2xl:px-7 @2xl:py-3.5 @2xl:text-base ${className}`;
  return interactive ? (
    <a href={PARENT_LOGIN_HREF} className={classes} style={{ backgroundColor: color }}>
      {children}
    </a>
  ) : (
    <button type="button" className={classes} style={{ backgroundColor: color }}>
      {children}
    </button>
  );
};

const Eyebrow = ({ children, color }: { children: React.ReactNode; color: string }) => (
  <span
    className="inline-block rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide uppercase"
    style={{ backgroundColor: tint(color, 16), color: shade(color, 50) }}
  >
    {children}
  </span>
);

export const SunnyTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const upcoming = eventItems(config);
  const questions = faqItems(config);
  const quotes = testimonialItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const soft = tint(primary, 9);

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

  const heading = `${display.className} font-semibold text-zinc-900`;

  return (
    <div className="w-full overflow-hidden bg-white font-sans text-zinc-800">
      {/* Navbar: a floating pill */}
      <div className="relative z-10 px-3 pt-3 @3xl:px-8 @3xl:pt-5" style={{ backgroundColor: soft }}>
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full bg-white px-4 py-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.07)] @3xl:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-9 shrink-0 rounded-full object-cover" />
            ) : (
              <div
                className={`${display.className} flex size-9 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white`}
                style={{ backgroundColor: primary }}
              >
                {(schoolIdentity.name || "S").charAt(0)}
              </div>
            )}
            <span className={`${heading} truncate text-sm @2xl:text-lg`}>{schoolIdentity.name || "Your School"}</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 @4xl:flex">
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
          <div className="flex shrink-0 items-center gap-3">
            {interactive ? (
              <a href={PARENT_LOGIN_HREF} className="hidden text-sm font-medium text-zinc-600 @2xl:inline">
                Parent Login
              </a>
            ) : (
              <span className="hidden text-sm font-medium text-zinc-600 @2xl:inline">Parent Login</span>
            )}
            <Cta interactive={interactive} color={primary} className="px-4! py-2! text-xs! @2xl:px-5! @2xl:text-sm!">
              {hero.buttonText || "Apply Now"}
            </Cta>
          </div>
        </header>
      </div>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative flex min-h-80 items-center justify-center overflow-hidden px-5 text-center @2xl:min-h-130">
            {hero.backgroundImageUrl ? (
              <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
            ) : (
              <div className="absolute inset-0" style={{ backgroundColor: primary }} />
            )}
            <div className="absolute inset-0 bg-black/50" />
            <div className="relative flex max-w-3xl flex-col items-center gap-4 py-16 text-white @2xl:gap-5 @2xl:py-28">
              <h1 className={`${display.className} text-3xl leading-tight font-semibold @2xl:text-6xl`}>
                {hero.headline || "Welcome to our school"}
              </h1>
              {hero.subtitle && <p className="max-w-xl text-sm text-white/90 @2xl:text-lg">{hero.subtitle}</p>}
              {hero.buttonText && (
                <Cta interactive={interactive} color={SUN} className="mt-2 text-zinc-900!">
                  {hero.buttonText}
                </Cta>
              )}
            </div>
            <Wave color="#ffffff" className="absolute inset-x-0 bottom-0" />
          </section>
        ) : (
          <section className="relative" style={{ backgroundColor: soft }}>
            <span className="absolute top-10 left-6 size-10 rounded-full opacity-90 @2xl:size-16" style={{ backgroundColor: SUN }} />
            <span className="absolute right-10 bottom-24 size-6 rounded-full opacity-90 @2xl:size-10" style={{ backgroundColor: BERRY }} />
            <span className="absolute bottom-40 left-1/2 hidden size-5 rounded-full opacity-90 @2xl:block" style={{ backgroundColor: SKY }} />
            <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 pt-8 @2xl:grid-cols-2 @2xl:gap-12 @3xl:px-12 @3xl:pt-14">
              <div className="flex flex-col items-start gap-4 @2xl:gap-6">
                <Eyebrow color={primary}>{schoolIdentity.motto || "Learn · Play · Grow"}</Eyebrow>
                <h1 className={`${heading} text-3xl leading-tight @2xl:text-6xl`}>{hero.headline || "Welcome to our school"}</h1>
                {hero.subtitle && <p className="text-sm leading-relaxed text-zinc-600 @2xl:text-lg">{hero.subtitle}</p>}
                {hero.buttonText && (
                  <Cta interactive={interactive} color={primary}>
                    {hero.buttonText}
                  </Cta>
                )}
              </div>
              <div className="relative">
                <div className="absolute -inset-2 rotate-3 rounded-[2.5rem]" style={{ backgroundColor: SUN }} />
                <div className="relative -rotate-2 overflow-hidden rounded-[2.5rem] border-4 border-white shadow-xl">
                  {hero.backgroundImageUrl ? (
                    <img src={hero.backgroundImageUrl} alt="hero" className="h-56 w-full object-cover @2xl:h-96" />
                  ) : (
                    <Placeholder color={primary} className="h-56 w-full @2xl:h-96" />
                  )}
                </div>
              </div>
            </div>
            <Wave color="#ffffff" className="mt-6 -mb-px @2xl:mt-10" />
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about" className="px-5 py-10 @3xl:px-12 @3xl:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow color={BERRY}>Who we are</Eyebrow>
            <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{about.title || "About Us"}</h2>
            {about.text && <p className="mt-4 text-sm leading-relaxed text-zinc-600 @2xl:text-lg">{about.text}</p>}
          </div>
          {about.stats.length > 0 && (
            <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-3 @2xl:mt-14 @2xl:grid-cols-4 @2xl:gap-5">
              {about.stats.map((stat, i) => {
                const color = ACCENTS[i % ACCENTS.length];
                return (
                  <div
                    key={stat.id}
                    className={`rounded-3xl px-4 py-6 text-center ${i % 2 === 0 ? "-rotate-1" : "rotate-1"}`}
                    style={{ backgroundColor: tint(color, 22) }}
                  >
                    <div className={`${display.className} text-3xl font-semibold @2xl:text-5xl`} style={{ color: "#1f2937" }}>
                      {stat.value || "0"}
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-600 @2xl:text-sm">{stat.label || "Label"}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className="px-5 py-10 @3xl:px-12 @3xl:py-16">
          <div className="mb-8 text-center @2xl:mb-12">
            <Eyebrow color="#2f9e44">Our people</Eyebrow>
            <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{team.title || "Meet Our Team"}</h2>
            {team.subtitle && <p className="mt-2 text-sm text-zinc-600 @2xl:mt-3 @2xl:text-lg">{team.subtitle}</p>}
          </div>
          <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-9 @2xl:gap-x-10">
            {members.map((member, i) => {
              const color = ACCENTS[i % ACCENTS.length];
              return (
                <div key={member.id} className="w-36 text-center @2xl:w-48">
                  <div className="relative mx-auto size-28 @2xl:size-40">
                    <span
                      className={`absolute inset-0 rounded-[2rem] ${i % 2 === 0 ? "rotate-6" : "-rotate-6"}`}
                      style={{ backgroundColor: color }}
                    />
                    <div className="relative size-full overflow-hidden rounded-[2rem] border-4 border-white shadow-md">
                      {member.photoUrl ? (
                        <img src={member.photoUrl} alt={member.name} className="size-full object-cover" />
                      ) : (
                        <div
                          className={`${display.className} flex size-full items-center justify-center text-3xl font-semibold text-zinc-800`}
                          style={{ backgroundColor: tint(color, 30) }}
                        >
                          {initials(member.name)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className={`${heading} mt-4 text-base @2xl:text-xl`}>{member.name || "Team Member"}</div>
                  {member.role && (
                    <span
                      className="mt-1.5 inline-block rounded-full px-3 py-1 text-xs font-semibold text-zinc-800"
                      style={{ backgroundColor: tint(color, 30) }}
                    >
                      {member.role}
                    </span>
                  )}
                  {member.bio && <p className="mt-2 line-clamp-3 text-xs text-zinc-600 @2xl:text-sm">{member.bio}</p>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Gallery: snapshots pinned to the wall */}
      {gallery.visible && (
        <section id="gallery" style={{ backgroundColor: tint(SUN, 14) }}>
          <Wave color="#ffffff" flip className="-mb-px" />
          <div className="px-5 py-8 @3xl:px-12 @3xl:py-12">
            <div className="mb-8 text-center @2xl:mb-12">
              <Eyebrow color="#c98a00">Smiles</Eyebrow>
              <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{gallery.title || "Gallery"}</h2>
              {gallery.subtitle && <p className="mt-2 text-sm text-zinc-600 @2xl:mt-3 @2xl:text-lg">{gallery.subtitle}</p>}
            </div>
            <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-4 @2xl:gap-7">
              {gallery.images.map((image, i) => (
                <div
                  key={image.id}
                  className={`w-[calc(50%-0.5rem)] rounded-2xl bg-white p-2 shadow-lg @xl:w-[calc(33.333%-0.75rem)] @2xl:w-60 @2xl:p-3 ${i % 3 === 0 ? "-rotate-2" : i % 3 === 1 ? "rotate-1" : "rotate-2"}`}
                >
                  {image.url ? (
                    <img src={image.url} alt={image.title || "gallery"} className="h-32 w-full rounded-xl object-cover @2xl:h-52" />
                  ) : (
                    <Placeholder color={ACCENTS[i % ACCENTS.length]} className="h-32 w-full rounded-xl @2xl:h-52" />
                  )}
                  {image.title && <p className={`${display.className} mt-2 text-center text-xs text-zinc-700 @2xl:text-sm`}>{image.title}</p>}
                </div>
              ))}
            </div>
          </div>
          <Wave color="#ffffff" className="-mt-px" />
        </section>
      )}

      {/* Testimonials: speech bubbles */}
      {quotes.length > 0 && (
        <section id="testimonials" className="px-5 pb-10 @3xl:px-12 @3xl:pb-16">
          <div className="mb-8 text-center @2xl:mb-12">
            <Eyebrow color={BERRY}>Kind words</Eyebrow>
            <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{testimonials.title || "What Parents Say"}</h2>
            {testimonials.subtitle && <p className="mt-2 text-sm text-zinc-600 @2xl:mt-3 @2xl:text-lg">{testimonials.subtitle}</p>}
          </div>
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 @2xl:grid-cols-3 @2xl:gap-7">
            {quotes.map((item, i) => {
              const color = ACCENTS[(i + 1) % ACCENTS.length];
              return (
                <figure key={item.id} className="flex flex-col">
                  <blockquote
                    className={`${display.className} relative rounded-3xl p-6 text-base leading-relaxed text-zinc-800 @2xl:text-lg ${i % 2 === 0 ? "-rotate-1" : "rotate-1"}`}
                    style={{ backgroundColor: tint(color, 26) }}
                  >
                    {item.quote}
                    <span className="absolute -bottom-2 left-8 size-5 rotate-45" style={{ backgroundColor: tint(color, 26) }} />
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 pl-4">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.author} className="size-11 rounded-full border-2 border-white object-cover shadow" />
                    ) : (
                      <span
                        className={`${display.className} flex size-11 items-center justify-center rounded-full border-2 border-white text-sm font-semibold text-zinc-900 shadow`}
                        style={{ backgroundColor: color }}
                      >
                        {initials(item.author)}
                      </span>
                    )}
                    <span>
                      <span className={`${heading} block text-sm`}>{item.author || "Parent"}</span>
                      {item.role && <span className="block text-xs text-zinc-600">{item.role}</span>}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && (
        <section id="news" className="px-5 py-10 @3xl:px-12 @3xl:py-16">
          <div className="mb-8 text-center @2xl:mb-12">
            <Eyebrow color={SKY}>What&apos;s new</Eyebrow>
            <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{news.title || "Latest News & Updates"}</h2>
            {news.subtitle && <p className="mt-2 text-sm text-zinc-600 @2xl:mt-3 @2xl:text-lg">{news.subtitle}</p>}
          </div>
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 @md:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-7">
            {news.items.map((item, i) => {
              const color = ACCENTS[(i + 2) % ACCENTS.length];
              return (
                <article key={item.id} className="overflow-hidden rounded-3xl border-2 bg-white" style={{ borderColor: tint(color, 35) }}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-40 w-full object-cover @2xl:h-48" />
                  ) : (
                    <Placeholder color={color} className="h-40 w-full @2xl:h-48" />
                  )}
                  <div className="flex flex-col items-start gap-2 p-5">
                    {item.date && (
                      <span className="rounded-full px-3 py-1 text-xs font-semibold text-zinc-800" style={{ backgroundColor: tint(color, 30) }}>
                        {item.date}
                      </span>
                    )}
                    <h3 className={`${heading} text-lg @2xl:text-xl`}>{item.title || "News Item"}</h3>
                    {item.body && <p className="line-clamp-3 text-sm text-zinc-600">{item.body}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Events */}
      {upcoming.length > 0 && (
        <section id="events" style={{ backgroundColor: tint(SKY, 14) }}>
          <Wave color="#ffffff" flip className="-mb-px" />
          <div className="px-5 py-8 @3xl:px-12 @3xl:py-12">
            <div className="mb-8 text-center @2xl:mb-12">
              <Eyebrow color="#1d7fb8">Save the date</Eyebrow>
              <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{events.title || "Upcoming Events"}</h2>
              {events.subtitle && <p className="mt-2 text-sm text-zinc-600 @2xl:mt-3 @2xl:text-lg">{events.subtitle}</p>}
            </div>
            <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-4 @2xl:gap-6">
              {upcoming.map((item, i) => {
                const color = ACCENTS[i % ACCENTS.length];
                const date = eventDate(item.date);
                return (
                  <article key={item.id} className="flex w-full min-w-0 gap-4 rounded-3xl bg-white p-4 shadow-sm @2xl:w-[calc(50%-0.75rem)] @2xl:p-5">
                    {date.day ? (
                      <div
                        className={`flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl text-zinc-900 @2xl:size-18 ${i % 2 === 0 ? "-rotate-3" : "rotate-3"}`}
                        style={{ backgroundColor: color }}
                      >
                        <span className={`${display.className} text-2xl leading-none font-semibold`}>{date.day}</span>
                        <span className="mt-1 text-xs font-semibold tracking-wide uppercase">{date.month}</span>
                      </div>
                    ) : null}
                    <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                      {!date.day && date.long && (
                        <span
                          className="rounded-full px-3 py-1 text-xs font-semibold wrap-break-word text-zinc-800"
                          style={{ backgroundColor: tint(color, 30) }}
                        >
                          {date.long}
                        </span>
                      )}
                      <h3 className={`${heading} text-lg wrap-break-word @2xl:text-xl`}>{item.title}</h3>
                      {item.time && (
                        <span className="flex items-start gap-1.5 text-sm text-zinc-600">
                          <Clock className="mt-0.5 size-4 shrink-0" />
                          <span className="min-w-0 wrap-break-word">{item.time}</span>
                        </span>
                      )}
                      {item.location && (
                        <span className="flex items-start gap-1.5 text-sm text-zinc-600">
                          <MapPin className="mt-0.5 size-4 shrink-0" />
                          <span className="min-w-0 wrap-break-word">{item.location}</span>
                        </span>
                      )}
                      {item.description && <p className="text-sm wrap-break-word whitespace-pre-line text-zinc-600">{item.description}</p>}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
          <Wave color="#ffffff" className="-mt-px" />
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" style={{ backgroundColor: soft }}>
          <Wave color="#ffffff" flip className="-mb-px" />
          <div className="px-5 py-8 @3xl:px-12 @3xl:py-12">
            <div className="mx-auto max-w-3xl text-center">
              <Eyebrow color={"#2f9e44"}>Join us</Eyebrow>
              <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{admissions.title || "Admissions"}</h2>
              {admissions.description && <p className="mt-4 text-sm leading-relaxed text-zinc-600 @2xl:text-lg">{admissions.description}</p>}
            </div>

            {admissions.requirements && (
              <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2.5">
                {admissions.requirements
                  .split(",")
                  .map(part => part.trim())
                  .filter(Boolean)
                  .map((req, i) => (
                    <span
                      key={i}
                      className="rounded-full px-4 py-2 text-sm font-medium text-zinc-800 shadow-sm"
                      style={{ backgroundColor: tint(ACCENTS[i % ACCENTS.length], 30) }}
                    >
                      {req}
                    </span>
                  ))}
              </div>
            )}

            {admissions.classes.some(c => c.name || c.ageRange || c.spots) && (
              <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-4 @xl:grid-cols-2 @2xl:mt-10 @2xl:grid-cols-3">
                {admissions.classes
                  .filter(c => c.name || c.ageRange || c.spots)
                  .map((row, i) => (
                    <div key={row.id} className="rounded-3xl bg-white p-5 shadow-sm">
                      <span className="mb-3 block h-2 w-10 rounded-full" style={{ backgroundColor: ACCENTS[i % ACCENTS.length] }} />
                      <div className={`${heading} text-lg`}>{row.name || "Class"}</div>
                      {row.ageRange && <div className="mt-1 text-sm text-zinc-600">Ages {row.ageRange}</div>}
                      {row.spots && (
                        <div
                          className="mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold text-zinc-800"
                          style={{ backgroundColor: tint(ACCENTS[i % ACCENTS.length], 30) }}
                        >
                          {row.spots} spots left
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {admissions.buttonText && (
              <div className="mt-8 text-center @2xl:mt-10">
                <Cta interactive={interactive} color={primary}>
                  {admissions.buttonText}
                </Cta>
              </div>
            )}
          </div>
          <Wave color="#ffffff" className="-mt-px" />
        </section>
      )}

      {/* FAQ */}
      {questions.length > 0 && (
        <section id="faq" className="px-5 py-10 @3xl:px-12 @3xl:py-16">
          <div className="mb-8 text-center @2xl:mb-12">
            <Eyebrow color={SUN}>Good to know</Eyebrow>
            <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{faq.title || "Frequently Asked Questions"}</h2>
            {faq.subtitle && <p className="mt-2 text-sm text-zinc-600 @2xl:mt-3 @2xl:text-lg">{faq.subtitle}</p>}
          </div>
          <div className="mx-auto flex max-w-3xl flex-col gap-3 @2xl:gap-4">
            {questions.map((item, i) => {
              const color = ACCENTS[i % ACCENTS.length];
              return (
                <details key={item.id} open={i === 0} className="group rounded-3xl" style={{ backgroundColor: tint(color, 22) }}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-5 py-4 outline-none focus-visible:ring-4 focus-visible:ring-zinc-900/60 @2xl:px-6 [&::-webkit-details-marker]:hidden">
                    <span className={`${heading} min-w-0 text-base wrap-break-word @2xl:text-xl`}>{item.question}</span>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-zinc-900" style={{ backgroundColor: color }}>
                      <Plus className="size-4 group-open:hidden" />
                      <Minus className="hidden size-4 group-open:block" />
                    </span>
                  </summary>
                  {item.answer && (
                    <p className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-700 @2xl:px-6 @2xl:text-base">
                      {item.answer}
                    </p>
                  )}
                </details>
              );
            })}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className="px-5 py-10 @3xl:px-12 @3xl:py-16">
          <div className="mx-auto max-w-4xl">
            <div className="mb-8 text-center @2xl:mb-12">
              <Eyebrow color={primary}>Say hello</Eyebrow>
              <h2 className={`${heading} mt-3 text-3xl @2xl:text-5xl`}>{contact.title || "Contact Us"}</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @2xl:gap-5">
              {contact.address && (
                <ContactCard icon={<MapPin className="size-5" />} label="Visit us" color={SUN}>
                  {contact.address}
                </ContactCard>
              )}
              {contact.phones.some(p => p.value) && (
                <ContactCard icon={<Phone className="size-5" />} label="Call us" color={LEAF}>
                  {contact.phones
                    .filter(p => p.value)
                    .map(p => (
                      <div key={p.id}>{p.value}</div>
                    ))}
                </ContactCard>
              )}
              {contact.email && (
                <ContactCard icon={<Mail className="size-5" />} label="Write to us" color={BERRY}>
                  {contact.email}
                </ContactCard>
              )}
              {contact.officeHours.some(h => h.value) && (
                <ContactCard icon={<Clock className="size-5" />} label="Office hours" color={SKY}>
                  {contact.officeHours
                    .filter(h => h.value)
                    .map(h => (
                      <div key={h.id}>{h.value}</div>
                    ))}
                </ContactCard>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer style={{ backgroundColor: primary }}>
          <Wave color="#ffffff" flip className="-mb-px" />
          <div className="px-5 py-6 text-center text-xs text-white @2xl:px-12 @2xl:text-sm">
            © {FALLBACK_YEAR} {footer.text || schoolIdentity.name || "Your School"}. All rights reserved.
          </div>
        </footer>
      )}
    </div>
  );
};

const ContactCard = ({ icon, label, color, children }: { icon: React.ReactNode; label: string; color: string; children: React.ReactNode }) => (
  <div className="flex items-start gap-4 rounded-3xl p-5" style={{ backgroundColor: tint(color, 20) }}>
    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl text-zinc-900" style={{ backgroundColor: color }}>
      {icon}
    </span>
    <div className="min-w-0">
      <div className="text-xs font-semibold tracking-wide text-zinc-600 uppercase">{label}</div>
      <div className="mt-1 text-sm font-medium wrap-break-word text-zinc-800 @2xl:text-base">{children}</div>
    </div>
  </div>
);
