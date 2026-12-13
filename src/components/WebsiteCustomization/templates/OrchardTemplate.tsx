"use client";

/* eslint-disable @next/next/no-img-element */
import { ImageIcon, Mail, MapPin, Minus, Phone, Plus, Clock, Sparkles } from "lucide-react";
import { Baloo_2 } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const baloo = Baloo_2({ subsets: ["latin"], display: "swap" });

const INK = "#23301f";
const CREAM = "#fffaf0";
const LEMON = "#fff4c2";
const WRAP = "mx-auto w-full max-w-300";
const PAD = "px-5 @3xl:px-10";
const TILTS = ["-rotate-2", "rotate-1", "rotate-2", "-rotate-1"];
// Fruit-coloured sticker backgrounds, all light enough for dark ink text.
const STICKERS = ["#fecaca", "#fed7aa", "#fde68a"];
const FRUIT_DOTS = ["#dc2626", "#f97316", "#eab308"];

// Scalloped edge: a row of round bumps. Stretched to the section width.
const SCALLOP = `M0 40 L0 20 ${Array.from({ length: 24 }, (_, i) => `Q ${i * 50 + 25} -6 ${(i + 1) * 50} 20`).join(" ")} L1200 40 Z`;

const Scallop = ({ color }: { color: string }) => (
  <svg
    viewBox="0 0 1200 40"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none absolute top-0 left-0 h-4 w-full -translate-y-[98%] @2xl:h-6"
  >
    <path d={SCALLOP} fill={color} />
  </svg>
);

// Hand-drawn squiggle used as an underline.
const Squiggle = ({ color, className = "" }: { color: string; className?: string }) => (
  <svg viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true" className={`h-2.5 w-full ${className}`}>
    <path
      d="M2 6 Q 12 -1 22 6 T 42 6 T 62 6 T 82 6 T 102 6 T 118 5"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

const Pic = ({ src, alt, color, className = "" }: { src?: string; alt: string; color: string; className?: string }) =>
  src ? (
    <img src={src} alt={alt} className={`object-cover ${className}`} />
  ) : (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ background: `linear-gradient(135deg, ${tint(color, 14)}, ${tint("#eab308", 22)})` }}
    >
      <ImageIcon className="size-7" style={{ color: shade(color, 60) }} strokeWidth={1.5} />
    </div>
  );

// Chunky pill button with a darker "pressed" bottom edge. A link on the public site, a plain button in previews.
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
  const classes = `inline-flex items-center justify-center gap-2 rounded-full border-b-4 px-6 py-2.5 text-base font-extrabold text-white ${className}`;
  const style = { backgroundColor: shade(color, 72), borderColor: shade(color, 40) };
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

const Sticker = ({ children, index = 0, className = "" }: { children: React.ReactNode; index?: number; className?: string }) => (
  <span
    className={`inline-block max-w-full rounded-full border-2 border-dashed px-3.5 py-1 text-xs font-extrabold tracking-wide wrap-break-word uppercase ${className}`}
    style={{ backgroundColor: STICKERS[index % STICKERS.length], borderColor: FRUIT_DOTS[index % FRUIT_DOTS.length], color: INK }}
  >
    {children}
  </span>
);

const Band = ({ id, bg, children, className = "" }: { id: string; bg: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`relative ${className}`} style={{ backgroundColor: bg }}>
    <Scallop color={bg} />
    <div className={`${WRAP} ${PAD} py-14 @3xl:py-20`}>{children}</div>
  </section>
);

const Heading = ({ title, subtitle, color, sticker, index }: { title: string; subtitle?: string; color: string; sticker: string; index: number }) => (
  <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center @2xl:mb-14">
    <Sticker index={index}>{sticker}</Sticker>
    <h2 className="mt-4 max-w-full text-3xl leading-tight font-extrabold wrap-break-word @2xl:text-5xl">{title}</h2>
    <Squiggle color={color} className="mt-1 w-40 @2xl:w-56" />
    {subtitle && (
      <p className="mt-4 text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: "#46543f" }}>
        {subtitle}
      </p>
    )}
  </div>
);

export const OrchardTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const events = eventItems(config);
  const faqs = faqItems(config);
  const primary = theme.primaryColor || "#2f9e44";
  const deep = shade(primary, 72);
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
  const hours = contact.officeHours.filter(h => h.value);

  const contactItems = [
    contact.address && { label: "Find us", Icon: MapPin, body: <>{contact.address}</> },
    phones.length > 0 && { label: "Call us", Icon: Phone, body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { label: "Write to us", Icon: Mail, body: <>{contact.email}</> },
    hours.length > 0 && { label: "Office hours", Icon: Clock, body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { label: string; Icon: typeof MapPin; body: React.ReactNode }[];

  const heroTitle = hero.headline || "Welcome to our school";

  return (
    <div className={`${baloo.className} w-full overflow-x-clip antialiased`} style={{ backgroundColor: CREAM, color: INK }}>
      {/* Navbar */}
      <header style={{ backgroundColor: CREAM }}>
        <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-3 @3xl:py-4`}>
          <div className="flex min-w-0 items-center gap-2.5">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 rounded-full border-2 border-white object-cover shadow-sm" />
            ) : (
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white"
                style={{ backgroundColor: deep }}
              >
                {name.charAt(0)}
              </span>
            )}
            <span className="truncate text-lg font-extrabold @2xl:text-xl">{name}</span>
          </div>
          <nav className="hidden items-center gap-6 text-base font-bold @4xl:flex">
            {navLinks.map(link =>
              interactive ? (
                <a key={link.href} href={link.href} className="hover:underline">
                  {link.label}
                </a>
              ) : (
                <span key={link.href}>{link.label}</span>
              ),
            )}
          </nav>
          <div className="hidden shrink-0 @xl:block">
            <Cta interactive={interactive} color={primary} className="py-1.5 text-sm">
              {hero.buttonText || "Parent login"}
            </Cta>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section
            className="relative isolate overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${shade(primary, 75)}, ${shade(primary, 45)})` }}
          >
            {hero.backgroundImageUrl && (
              <>
                <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 -z-10 size-full object-cover" />
                <div className="absolute inset-0 -z-10 bg-black/55" />
              </>
            )}
            <div className={`${WRAP} ${PAD} flex flex-col items-center py-20 text-center text-white @3xl:py-32`}>
              {schoolIdentity.motto && <Sticker index={2}>{schoolIdentity.motto}</Sticker>}
              <h1 className="mt-5 max-w-3xl text-4xl leading-[1.05] font-extrabold wrap-break-word @2xl:text-6xl @3xl:text-7xl">{heroTitle}</h1>
              <Squiggle color="#facc15" className="mt-2 w-48 @2xl:w-72" />
              {hero.subtitle && <p className="mt-5 max-w-xl text-lg leading-relaxed wrap-break-word @2xl:text-xl">{hero.subtitle}</p>}
              {hero.buttonText && (
                <div className="mt-8">
                  <Cta interactive={interactive} color={primary} className="px-8 py-3.5 text-lg">
                    {hero.buttonText}
                  </Cta>
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="relative" style={{ backgroundColor: tint(primary, 14) }}>
            <div
              className={`${WRAP} ${PAD} grid grid-cols-1 items-center gap-x-12 gap-y-12 py-12 @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @3xl:py-20`}
            >
              <div className="min-w-0">
                {schoolIdentity.motto && <Sticker index={1}>{schoolIdentity.motto}</Sticker>}
                <h1 className="mt-4 text-4xl leading-[1.05] font-extrabold wrap-break-word @2xl:text-6xl">{heroTitle}</h1>
                <Squiggle color={FRUIT_DOTS[0]} className="mt-2 w-40 @2xl:w-60" />
                {hero.subtitle && (
                  <p className="mt-5 max-w-md text-lg leading-relaxed wrap-break-word" style={{ color: "#46543f" }}>
                    {hero.subtitle}
                  </p>
                )}
                {hero.buttonText && (
                  <div className="mt-7">
                    <Cta interactive={interactive} color={primary} className="px-8 py-3.5 text-lg">
                      {hero.buttonText}
                    </Cta>
                  </div>
                )}
              </div>
              <div className="relative mx-auto w-full max-w-md min-w-0 rotate-2 rounded-xl bg-white p-3 pb-10 shadow-xl">
                <Pic src={hero.backgroundImageUrl} alt="hero" color={primary} className="aspect-4/3 w-full rounded-md" />
                <span
                  className="absolute -top-4 -left-3 -rotate-12 rounded-full border-2 border-white px-3 py-1 text-sm font-extrabold shadow"
                  style={{ backgroundColor: "#fde68a" }}
                >
                  <Sparkles className="mr-1 inline size-4 -translate-y-px" />
                  Hello!
                </span>
              </div>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <Band id="about" bg={CREAM}>
          <Heading title={about.title || "About Us"} color={primary} sticker="Our story" index={0} />
          {about.text && <p className="mx-auto max-w-2xl text-center text-base leading-relaxed wrap-break-word @2xl:text-xl">{about.text}</p>}
          {about.stats.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 gap-4 @3xl:grid-cols-4 @3xl:gap-6">
              {about.stats.map((stat, i) => (
                <div
                  key={stat.id}
                  className={`min-w-0 rounded-3xl border-2 bg-white p-4 text-center @2xl:p-6 ${TILTS[i % TILTS.length]}`}
                  style={{ borderColor: FRUIT_DOTS[i % FRUIT_DOTS.length] }}
                >
                  <dd className="text-3xl font-extrabold wrap-break-word @2xl:text-5xl" style={{ color: deep }}>
                    {stat.value || "0"}
                  </dd>
                  <dt className="mt-1 text-sm font-bold wrap-break-word @2xl:text-base" style={{ color: "#46543f" }}>
                    {stat.label || "Label"}
                  </dt>
                </div>
              ))}
            </dl>
          )}
        </Band>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Band id="team" bg={tint(primary, 9)}>
          <Heading title={team.title || "Meet Our Team"} subtitle={team.subtitle} color={primary} sticker="Our teachers" index={1} />
          <ul className="grid grid-cols-1 gap-6 @xl:grid-cols-2 @3xl:grid-cols-3">
            {members.map((member, i) => (
              <li key={member.id} className="flex min-w-0 flex-col items-center rounded-[2rem] bg-white p-6 text-center shadow-sm">
                <div className="rounded-full border-4 border-dashed p-1" style={{ borderColor: FRUIT_DOTS[i % FRUIT_DOTS.length] }}>
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="size-24 rounded-full object-cover" />
                  ) : (
                    <div
                      className="flex size-24 items-center justify-center rounded-full text-2xl font-extrabold"
                      style={{ backgroundColor: tint(primary, 18), color: deep }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <div className="mt-4 max-w-full text-xl font-extrabold wrap-break-word">{member.name || "Team Member"}</div>
                {member.role && (
                  <div className="mt-1">
                    <Sticker index={i}>{member.role}</Sticker>
                  </div>
                )}
                {member.bio && (
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed wrap-break-word @2xl:text-base" style={{ color: "#46543f" }}>
                    {member.bio}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Band>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <Band id="gallery" bg={CREAM}>
          <Heading title={gallery.title || "Gallery"} subtitle={gallery.subtitle} color={primary} sticker="Snapshots" index={2} />
          <div className="grid grid-cols-1 gap-8 @xl:grid-cols-2 @3xl:grid-cols-3">
            {gallery.images.map((image, i) => (
              <figure key={image.id} className={`min-w-0 rounded-md bg-white p-2.5 pb-3 shadow-lg ${TILTS[i % TILTS.length]}`}>
                <Pic src={image.url} alt={image.title || "gallery"} color={primary} className="aspect-4/3 w-full rounded-sm" />
                <figcaption className="mt-2 min-h-6 text-center text-base font-bold wrap-break-word">{image.title}</figcaption>
              </figure>
            ))}
          </div>
        </Band>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <Band id="testimonials" bg={LEMON}>
          <Heading title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} color="#f97316" sticker="Kind words" index={0} />
          <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-2">
            {quotes.map((item, i) => (
              <figure key={item.id} className="relative min-w-0 rounded-[2rem] bg-white p-6 pt-8 shadow-sm @2xl:p-8 @2xl:pt-10">
                <span
                  className="absolute -top-5 left-6 flex size-10 items-center justify-center rounded-full text-3xl leading-none font-extrabold text-white"
                  style={{ backgroundColor: FRUIT_DOTS[i % FRUIT_DOTS.length] }}
                  aria-hidden="true"
                >
                  <span className="translate-y-1">&ldquo;</span>
                </span>
                <blockquote className="text-lg leading-snug font-semibold wrap-break-word @2xl:text-xl">{item.quote}</blockquote>
                <figcaption className="mt-5 flex min-w-0 items-center gap-3">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                      style={{ backgroundColor: tint(primary, 18), color: deep }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-base font-extrabold wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && (
                      <span className="block text-sm wrap-break-word" style={{ color: "#46543f" }}>
                        {item.role}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Band>
      )}

      {/* News */}
      {news.visible && (
        <Band id="news" bg={CREAM}>
          <Heading title={news.title || "Latest News & Updates"} subtitle={news.subtitle} color={primary} sticker="Fresh picks" index={1} />
          <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-2 @4xl:grid-cols-3">
            {news.items.map(item => (
              <article
                key={item.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-[2rem] border-2 bg-white"
                style={{ borderColor: tint(primary, 30) }}
              >
                <Pic src={item.imageUrl} alt={item.title} color={primary} className="aspect-16/10 w-full" />
                <div className="min-w-0 p-5">
                  {item.date && <Sticker index={2}>{item.date}</Sticker>}
                  <h3 className="mt-3 text-xl leading-snug font-extrabold wrap-break-word">{item.title || "News Item"}</h3>
                  {item.body && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word @2xl:text-base" style={{ color: "#46543f" }}>
                      {item.body}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Band>
      )}

      {/* Events */}
      {events.length > 0 && (
        <Band id="events" bg={LEMON}>
          <Heading
            title={config.events.title || "Upcoming Events"}
            subtitle={config.events.subtitle}
            color="#f97316"
            sticker="Save the date"
            index={0}
          />
          <ul className="grid grid-cols-1 gap-6 @2xl:grid-cols-2">
            {events.map((item, i) => {
              const date = eventDate(item.date);
              return (
                <li
                  key={item.id}
                  className={`flex min-w-0 items-start gap-4 rounded-4xl bg-white p-5 shadow-sm @2xl:p-6 ${events.length % 2 === 1 && i === events.length - 1 ? "@2xl:col-span-2" : ""}`}
                >
                  {date.day ? (
                    <div
                      className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed @2xl:size-20"
                      style={{ backgroundColor: STICKERS[i % STICKERS.length], borderColor: FRUIT_DOTS[i % FRUIT_DOTS.length], color: INK }}
                    >
                      <span className="text-2xl leading-none font-extrabold @2xl:text-3xl">{date.day}</span>
                      <span className="text-xs font-extrabold tracking-wide uppercase">{date.month}</span>
                    </div>
                  ) : (
                    date.long && <Sticker index={i}>{date.long}</Sticker>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xl leading-snug font-extrabold wrap-break-word">{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold" style={{ color: "#46543f" }}>
                        {item.time && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Clock className="size-4 shrink-0" aria-hidden="true" />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-4 shrink-0" aria-hidden="true" />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed wrap-break-word @2xl:text-base" style={{ color: "#46543f" }}>
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Band>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <Band id="admissions" bg={tint(primary, 11)}>
          <Heading title={admissions.title || "Admissions"} subtitle={admissions.description} color={primary} sticker="Join us" index={2} />
          <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            {requirements.length > 0 && (
              <div className="min-w-0 rounded-[2rem] bg-white p-6 shadow-sm @2xl:p-8">
                <h3 className="text-xl font-extrabold">What you need</h3>
                <ul className="mt-4 space-y-3">
                  {requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3 text-base">
                      <span className="mt-1.5 size-3 shrink-0 rounded-full" style={{ backgroundColor: FRUIT_DOTS[i % FRUIT_DOTS.length] }} />
                      <span className="min-w-0 font-semibold wrap-break-word">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {classRows.length > 0 && (
              <div className="min-w-0 rounded-[2rem] bg-white p-6 shadow-sm @2xl:p-8">
                <h3 className="text-xl font-extrabold">Classes &amp; places</h3>
                <ul className="mt-4 divide-y-2 divide-dashed divide-zinc-200">
                  {classRows.map(row => (
                    <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3">
                      <div className="min-w-0">
                        <div className="text-lg font-extrabold wrap-break-word">{row.name || "Class"}</div>
                        {row.ageRange && (
                          <div className="text-sm wrap-break-word" style={{ color: "#46543f" }}>
                            Ages {row.ageRange}
                          </div>
                        )}
                      </div>
                      {row.spots && <Sticker index={1}>{row.spots} places</Sticker>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {admissions.buttonText && (
            <div className="mt-10 text-center">
              <Cta interactive={interactive} color={primary} className="px-8 py-3.5 text-lg">
                {admissions.buttonText}
              </Cta>
            </div>
          )}
        </Band>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <Band id="faq" bg={LEMON}>
          <Heading
            title={config.faq.title || "Frequently Asked Questions"}
            subtitle={config.faq.subtitle}
            color="#f97316"
            sticker="Good to know"
            index={1}
          />
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            {faqs.map((item, i) => (
              <details key={item.id} open={i === 0} className="group min-w-0 rounded-4xl bg-white shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-4xl px-6 py-4 text-lg font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-600 @2xl:text-xl [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: STICKERS[i % STICKERS.length], color: INK }}
                  >
                    <Plus className="size-5 group-open:hidden" aria-hidden="true" />
                    <Minus className="hidden size-5 group-open:block" aria-hidden="true" />
                  </span>
                </summary>
                {item.answer && (
                  <p className="px-6 pb-5 text-base leading-relaxed wrap-break-word whitespace-pre-line" style={{ color: "#46543f" }}>
                    {item.answer}
                  </p>
                )}
              </details>
            ))}
          </div>
        </Band>
      )}

      {/* Contact */}
      {contact.visible && (
        <Band id="contact" bg={CREAM}>
          <Heading title={contact.title || "Contact Us"} color={primary} sticker="Say hi" index={0} />
          {contactItems.length > 0 && (
            <dl className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4">
              {contactItems.map(({ label, Icon, body }, i) => (
                <div key={label} className="min-w-0 rounded-[2rem] bg-white p-6 text-center shadow-sm">
                  <span
                    className="mx-auto flex size-12 items-center justify-center rounded-full"
                    style={{ backgroundColor: STICKERS[i % STICKERS.length] }}
                  >
                    <Icon className="size-6" style={{ color: INK }} />
                  </span>
                  <dt className="mt-3 text-base font-extrabold">{label}</dt>
                  <dd className="mt-1 text-base leading-snug wrap-break-word" style={{ color: "#46543f" }}>
                    {body}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Band>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="relative text-white" style={{ backgroundColor: shade(primary, 45) }}>
          <Scallop color={shade(primary, 45)} />
          <div className={`${WRAP} ${PAD} flex flex-col items-center gap-2 py-10 text-center`}>
            <div className="max-w-full text-2xl font-extrabold wrap-break-word">{name}</div>
            <Squiggle color="#facc15" className="w-24" />
            <div className="mt-1 text-sm wrap-break-word text-white/90">
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
