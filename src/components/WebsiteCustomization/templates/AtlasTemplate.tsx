"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Clock, ImageIcon, Mail, MapPin, Phone, Plus, Star } from "lucide-react";
import { Space_Grotesk } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const INK = "#0a0a0a";
const PAPER = "#F4F1EA";
const YELLOW = "#FFE14D";
const PINK = "#FF8AD8";
const ACCENTS = [YELLOW, PINK, "#ffffff"];

const CARD = "rounded-lg border-2 border-black bg-white shadow-[4px_4px_0_#000]";
const SECTION = "border-b-2 border-black px-5 py-12 @3xl:px-12 @3xl:py-20";
const TITLE = "font-bold uppercase leading-[0.95] tracking-tighter wrap-break-word";

/** Readable text colour (black or white) for any solid hex background, so a school's brand colour never hurts contrast. */
const onColor = (color: string) => {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!match) return "#ffffff";
  const hex = match[1].length === 3 ? match[1].replace(/./g, c => c + c) : match[1];
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? INK : "#ffffff";
};

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{
      backgroundColor: tint(color, 28),
      backgroundImage: "radial-gradient(rgba(0,0,0,0.22) 1.5px, transparent 1.5px)",
      backgroundSize: "14px 14px",
    }}
  >
    <ImageIcon className="size-8" style={{ color: INK }} />
  </div>
);

const Cta = ({
  interactive,
  background,
  color = INK,
  children,
  className = "",
}: {
  interactive: boolean;
  background: string;
  color?: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const classes = `inline-flex items-center gap-2 rounded-md border-2 border-black px-5 py-2.5 text-sm font-bold uppercase shadow-[4px_4px_0_#000] transition active:translate-x-1 active:translate-y-1 active:shadow-none @2xl:px-7 @2xl:py-3.5 @2xl:text-base ${className}`;
  const style = { backgroundColor: background, color };
  const content = (
    <>
      {children}
      <ArrowUpRight className="size-4 shrink-0" strokeWidth={3} />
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

const Sticker = ({ children, background = YELLOW, className = "" }: { children: React.ReactNode; background?: string; className?: string }) => (
  <span
    className={`inline-block rounded-md border-2 border-black px-3 py-1 text-xs font-bold tracking-widest uppercase shadow-[3px_3px_0_#000] ${className}`}
    style={{ backgroundColor: background, color: INK }}
  >
    {children}
  </span>
);

const SectionHead = ({
  tag,
  title,
  subtitle,
  boxed = false,
  accent = YELLOW,
}: {
  tag: string;
  title: string;
  subtitle?: string;
  boxed?: boolean;
  accent?: string;
}) => (
  <div className="mb-8 flex flex-col items-start gap-4 @2xl:mb-12">
    <Sticker background={accent} className="-rotate-2">
      {tag}
    </Sticker>
    <div className={boxed ? `${CARD} px-5 py-4` : ""}>
      <h2 className={`${TITLE} text-4xl @2xl:text-6xl`}>{title}</h2>
      {subtitle && <p className="mt-3 max-w-2xl text-base font-medium wrap-break-word text-zinc-700 @2xl:text-lg">{subtitle}</p>}
    </div>
  </div>
);

const ContactItem = ({
  icon,
  label,
  background,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  background: string;
  children: React.ReactNode;
}) => (
  <div className={`${CARD} flex items-start gap-4 p-5`}>
    <span
      className="flex size-11 shrink-0 items-center justify-center rounded-md border-2 border-black"
      style={{ backgroundColor: background, color: INK }}
    >
      {icon}
    </span>
    <div className="min-w-0">
      <div className="text-xs font-bold tracking-widest text-zinc-600 uppercase">{label}</div>
      <div className="mt-1 text-sm font-bold wrap-break-word @2xl:text-base">{children}</div>
    </div>
  </div>
);

export const AtlasTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events: eventsConfig, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const events = eventItems(config);
  const faqs = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const fg = onColor(primary);
  const name = schoolIdentity.name || "Your School";
  const motto = schoolIdentity.motto || "Learn · Grow · Lead";
  const tilt = ["rotate-1", "-rotate-1", "rotate-0"];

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
    <div className={`${grotesk.className} w-full overflow-hidden`} style={{ backgroundColor: PAPER, color: INK }}>
      {/* Navbar */}
      <header className="flex items-center justify-between gap-3 border-b-2 border-black bg-white px-5 py-3 @3xl:px-12 @3xl:py-4">
        <div className="flex min-w-0 items-center gap-3">
          {schoolIdentity.logoUrl ? (
            <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 rounded-md border-2 border-black object-cover" />
          ) : (
            <div
              className="flex size-10 shrink-0 items-center justify-center rounded-md border-2 border-black text-lg font-bold shadow-[2px_2px_0_#000]"
              style={{ backgroundColor: primary, color: fg }}
            >
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="truncate text-sm font-bold tracking-tight uppercase @2xl:text-lg">{name}</span>
        </div>
        <nav className="hidden items-center gap-1 text-sm font-bold uppercase @4xl:flex">
          {navLinks.map(link =>
            interactive ? (
              <a key={link.href} href={link.href} className="rounded-md px-2 py-2 hover:bg-[#FFE14D]">
                {link.label}
              </a>
            ) : (
              <span key={link.href} className="rounded-md px-2 py-2">
                {link.label}
              </span>
            ),
          )}
        </nav>
        <div className="hidden shrink-0 @xl:block">
          <Cta interactive={interactive} background={YELLOW} className="px-4! py-2! text-sm!">
            {hero.buttonText || "Apply Now"}
          </Cta>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="border-b-2 border-black p-4 @3xl:p-10">
            <div className="relative flex min-h-96 items-end overflow-hidden rounded-lg border-2 border-black p-4 shadow-[6px_6px_0_#000] @2xl:min-h-136 @2xl:p-10">
              {hero.backgroundImageUrl ? (
                <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
              ) : (
                <Placeholder color={primary} className="absolute inset-0" />
              )}
              <Sticker background={PINK} className="absolute top-4 right-4 rotate-3 @2xl:top-8 @2xl:right-8">
                <Star className="mr-1 inline size-3.5 -translate-y-px" fill={INK} /> {motto}
              </Sticker>
              <div className={`${CARD} relative flex max-w-2xl flex-col items-start gap-4 p-5 shadow-[6px_6px_0_#000] @2xl:gap-5 @2xl:p-8`}>
                <h1 className={`${TITLE} text-4xl @2xl:text-7xl`}>{hero.headline || "Welcome to our school"}</h1>
                {hero.subtitle && <p className="text-sm font-medium wrap-break-word text-zinc-700 @2xl:text-lg">{hero.subtitle}</p>}
                {hero.buttonText && (
                  <Cta interactive={interactive} background={primary} color={fg}>
                    {hero.buttonText}
                  </Cta>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 items-center gap-10 border-b-2 border-black px-5 py-10 @3xl:grid-cols-[1.15fr_1fr] @3xl:gap-14 @3xl:px-12 @3xl:py-20">
            <div className="flex flex-col items-start gap-5 @2xl:gap-7">
              <Sticker background={PINK} className="-rotate-2">
                {motto}
              </Sticker>
              <h1 className={`${TITLE} text-5xl @2xl:text-8xl`}>
                <span className="box-decoration-clone px-2" style={{ backgroundColor: primary, color: fg }}>
                  {hero.headline || "Welcome to our school"}
                </span>
              </h1>
              {hero.subtitle && <p className="max-w-xl text-base font-medium wrap-break-word text-zinc-700 @2xl:text-xl">{hero.subtitle}</p>}
              {hero.buttonText && (
                <Cta interactive={interactive} background={YELLOW}>
                  {hero.buttonText}
                </Cta>
              )}
            </div>
            <div className="relative">
              <div className="overflow-hidden rounded-lg border-2 border-black bg-white shadow-[8px_8px_0_#000]">
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="aspect-4/5 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/5 w-full" />
                )}
              </div>
              <span
                className="absolute -top-4 -right-2 flex size-20 rotate-12 items-center justify-center rounded-full border-2 border-black shadow-[3px_3px_0_#000] @2xl:size-24"
                style={{ backgroundColor: YELLOW }}
              >
                <Star className="size-9" fill={INK} />
              </span>
            </div>
          </section>
        ))}

      {/* Ticker */}
      <div className="overflow-hidden border-b-2 border-black py-3 whitespace-nowrap" style={{ backgroundColor: INK, color: YELLOW }}>
        <div className="flex w-max items-center gap-6 text-lg font-bold uppercase @2xl:text-2xl">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="flex items-center gap-6">
              {motto}
              <Star className="size-5" fill={PINK} stroke={PINK} />
            </span>
          ))}
        </div>
      </div>

      {/* About */}
      {about.visible && (
        <section id="about" className={SECTION}>
          <div className="grid grid-cols-1 gap-8 @2xl:grid-cols-[1fr_1.3fr] @2xl:gap-12">
            <div className="flex flex-col items-start gap-4">
              <Sticker className="-rotate-2">About us</Sticker>
              <h2 className={`${TITLE} text-4xl @2xl:text-6xl`}>{about.title || "About Us"}</h2>
            </div>
            {about.text && (
              <p className={`${CARD} p-5 text-base leading-relaxed font-medium wrap-break-word @2xl:p-8 @2xl:text-xl @2xl:leading-relaxed`}>
                {about.text}
              </p>
            )}
          </div>
          {about.stats.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-4 @2xl:mt-14 @2xl:grid-cols-4 @2xl:gap-6">
              {about.stats.map((stat, i) => {
                const background = i % 4 === 0 ? primary : ACCENTS[(i - 1 + 3) % 3];
                return (
                  <div
                    key={stat.id}
                    className={`rounded-lg border-2 border-black p-4 shadow-[4px_4px_0_#000] @2xl:p-6 ${tilt[i % 3]}`}
                    style={{ backgroundColor: background, color: i % 4 === 0 ? fg : INK }}
                  >
                    <div className={`${TITLE} text-4xl @2xl:text-6xl`}>{stat.value || "0"}</div>
                    <div className="mt-2 text-sm font-bold wrap-break-word uppercase @2xl:text-base">{stat.label || "Label"}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className={SECTION} style={{ backgroundColor: tint(primary, 12) }}>
          <SectionHead tag="Our people" title={team.title || "Meet Our Team"} subtitle={team.subtitle} accent={PINK} />
          <div className="grid grid-cols-2 gap-4 @2xl:grid-cols-3 @2xl:gap-6 @4xl:grid-cols-4">
            {members.map((member, i) => (
              <div key={member.id} className={`${CARD} flex flex-col overflow-hidden`}>
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="aspect-square w-full border-b-2 border-black object-cover" />
                ) : (
                  <div
                    className={`flex aspect-square w-full items-center justify-center border-b-2 border-black text-5xl font-bold`}
                    style={{ backgroundColor: i % 2 ? PINK : YELLOW, color: INK }}
                  >
                    {initials(member.name)}
                  </div>
                )}
                <div className="flex flex-1 flex-col items-start gap-2 p-3 @2xl:p-4">
                  <div className="text-base font-bold wrap-break-word uppercase @2xl:text-lg">{member.name || "Team Member"}</div>
                  {member.role && (
                    <span
                      className="rounded border-2 border-black px-2 py-0.5 text-xs font-bold wrap-break-word"
                      style={{ backgroundColor: primary, color: fg }}
                    >
                      {member.role}
                    </span>
                  )}
                  {member.bio && <p className="line-clamp-3 text-xs font-medium wrap-break-word text-zinc-700 @2xl:text-sm">{member.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.visible && gallery.images.length > 0 && (
        <section id="gallery" className={SECTION}>
          <SectionHead tag="Life at school" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} />
          <div className="grid grid-cols-2 gap-5 @2xl:grid-cols-3 @2xl:gap-8">
            {gallery.images.map((image, i) => (
              <figure key={image.id} className={`rounded-lg border-2 border-black bg-white p-2 shadow-[4px_4px_0_#000] @2xl:p-3 ${tilt[i % 3]}`}>
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="aspect-square w-full rounded border-2 border-black object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-square w-full rounded border-2 border-black" />
                )}
                {image.title && <figcaption className="px-1 pt-2 text-xs font-bold wrap-break-word uppercase @2xl:text-sm">{image.title}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" className={SECTION} style={{ backgroundColor: primary }}>
          <SectionHead tag="Loved by families" title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} boxed />
          <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-3 @2xl:gap-6">
            {quotes.map((item, i) => (
              <figure key={item.id} className={`${CARD} flex flex-col p-5 @2xl:p-6 ${tilt[i % 3]}`}>
                <span className="text-6xl leading-none font-bold" style={{ color: i % 2 ? PINK : YELLOW, WebkitTextStroke: "2px #000" }}>
                  “
                </span>
                <blockquote className="flex-1 text-base leading-relaxed font-medium wrap-break-word @2xl:text-lg">{item.quote}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t-2 border-black pt-4">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full border-2 border-black object-cover" />
                  ) : (
                    <span
                      className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-black text-sm font-bold"
                      style={{ backgroundColor: i % 2 ? YELLOW : PINK }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-bold wrap-break-word uppercase">{item.author || "Parent"}</span>
                    {item.role && <span className="block text-xs font-medium wrap-break-word text-zinc-600">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && news.items.length > 0 && (
        <section id="news" className={SECTION}>
          <SectionHead tag="Newsroom" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} accent={PINK} />
          <div className="grid grid-cols-1 gap-6 @md:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-8">
            {news.items.map(item => (
              <article key={item.id} className={`${CARD} flex flex-col overflow-hidden`}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="h-44 w-full border-b-2 border-black object-cover @2xl:h-52" />
                ) : (
                  <Placeholder color={primary} className="h-44 w-full border-b-2 border-black @2xl:h-52" />
                )}
                <div className="flex flex-1 flex-col items-start gap-3 p-4 @2xl:p-5">
                  {item.date && <Sticker className="-rotate-2">{item.date}</Sticker>}
                  <h3 className="text-xl font-bold tracking-tight wrap-break-word uppercase @2xl:text-2xl">{item.title || "News Item"}</h3>
                  {item.body && <p className="line-clamp-3 text-sm font-medium wrap-break-word text-zinc-700 @2xl:text-base">{item.body}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Events */}
      {events.length > 0 && (
        <section id="events" className={SECTION} style={{ backgroundColor: tint(primary, 12) }}>
          <SectionHead tag="What's on" title={eventsConfig.title || "Upcoming Events"} subtitle={eventsConfig.subtitle} accent={PINK} />
          <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @2xl:gap-6">
            {events.map((event, i) => {
              const date = eventDate(event.date);
              return (
                <article
                  key={event.id}
                  className={`${CARD} flex items-start gap-4 p-4 @2xl:p-5 ${events.length % 2 === 1 && i === events.length - 1 ? "@2xl:col-span-2" : ""}`}
                >
                  {date.day ? (
                    <div
                      className="flex w-16 shrink-0 flex-col items-center rounded-md border-2 border-black px-1 py-2 shadow-[3px_3px_0_#000] @2xl:w-20"
                      style={{ backgroundColor: i % 2 ? PINK : YELLOW, color: INK }}
                    >
                      <span className={`${TITLE} text-3xl @2xl:text-4xl`}>{date.day}</span>
                      <span className="text-xs font-bold tracking-widest uppercase">{date.month}</span>
                      {date.year && <span className="text-xs font-bold">{date.year}</span>}
                    </div>
                  ) : (
                    date.long && <Sticker className="-rotate-2">{date.long}</Sticker>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <h3 className="text-xl font-bold tracking-tight wrap-break-word uppercase @2xl:text-2xl">{event.title}</h3>
                    {(event.time || event.location) && (
                      <div className="flex flex-col gap-1 text-sm font-bold wrap-break-word">
                        {event.time && (
                          <span className="flex items-center gap-2">
                            <Clock className="size-4 shrink-0" /> <span className="min-w-0">{event.time}</span>
                          </span>
                        )}
                        {event.location && (
                          <span className="flex items-center gap-2">
                            <MapPin className="size-4 shrink-0" /> <span className="min-w-0">{event.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {event.description && <p className="text-sm font-medium wrap-break-word text-zinc-700 @2xl:text-base">{event.description}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className={SECTION} style={{ backgroundColor: YELLOW }}>
          <div className="flex flex-col items-start gap-4 @2xl:max-w-3xl">
            <Sticker background="#fff" className="rotate-2">
              Admissions
            </Sticker>
            <h2 className={`${TITLE} text-4xl @2xl:text-7xl`}>{admissions.title || "Admissions"}</h2>
            {admissions.description && <p className="text-base font-medium wrap-break-word @2xl:text-xl">{admissions.description}</p>}
          </div>

          {requirements.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {requirements.map((req, i) => (
                <span
                  key={i}
                  className="rounded-md border-2 border-black bg-white px-3 py-1.5 text-sm font-bold wrap-break-word shadow-[3px_3px_0_#000]"
                >
                  {req}
                </span>
              ))}
            </div>
          )}

          {classRows.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-4 @xl:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-6">
              {classRows.map(row => (
                <div key={row.id} className={`${CARD} flex items-center justify-between gap-3 p-4 @2xl:p-5`}>
                  <div className="min-w-0">
                    <div className="text-lg font-bold wrap-break-word uppercase @2xl:text-xl">{row.name || "Class"}</div>
                    {row.ageRange && <div className="text-sm font-medium text-zinc-700">Ages {row.ageRange}</div>}
                  </div>
                  {row.spots && (
                    <span
                      className="shrink-0 rotate-3 rounded-md border-2 border-black px-2.5 py-1 text-xs font-bold uppercase"
                      style={{ backgroundColor: PINK }}
                    >
                      {row.spots} spots
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {admissions.buttonText && (
            <div className="mt-8">
              <Cta interactive={interactive} background={INK} color="#fff" className="shadow-[4px_4px_0_#fff]!">
                {admissions.buttonText}
              </Cta>
            </div>
          )}
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section id="faq" className={SECTION}>
          <SectionHead tag="Questions?" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} />
          <div className="flex max-w-3xl flex-col gap-4">
            {faqs.map((item, i) => (
              <details key={item.id} open={i === 0} className={`group ${CARD} overflow-hidden`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-base font-bold uppercase focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-black @2xl:p-5 @2xl:text-lg [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-md border-2 border-black transition-transform group-open:rotate-45"
                    style={{ backgroundColor: YELLOW }}
                  >
                    <Plus className="size-4" strokeWidth={3} />
                  </span>
                </summary>
                {item.answer && (
                  <p className="border-t-2 border-black px-4 py-4 text-sm font-medium wrap-break-word whitespace-pre-line text-zinc-700 @2xl:px-5 @2xl:text-base">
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
        <section id="contact" className={SECTION}>
          <SectionHead tag="Say hello" title={contact.title || "Contact Us"} />
          <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @2xl:gap-6">
            {contact.address && (
              <ContactItem icon={<MapPin className="size-5" />} label="Visit" background={YELLOW}>
                {contact.address}
              </ContactItem>
            )}
            {phones.length > 0 && (
              <ContactItem icon={<Phone className="size-5" />} label="Call" background={PINK}>
                {phones.map(p => (
                  <div key={p.id}>{p.value}</div>
                ))}
              </ContactItem>
            )}
            {contact.email && (
              <ContactItem icon={<Mail className="size-5" />} label="Email" background={tint(primary, 35)}>
                {contact.email}
              </ContactItem>
            )}
            {hours.length > 0 && (
              <ContactItem icon={<Clock className="size-5" />} label="Hours" background={YELLOW}>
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
        <footer className="px-5 py-10 text-center text-xs text-white/80 @2xl:px-12 @2xl:text-sm" style={{ backgroundColor: INK }}>
          <div className={`${TITLE} mb-3 text-3xl @2xl:text-5xl`} style={{ color: PINK }}>
            {name}
          </div>
          <span className="wrap-break-word">
            © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
          </span>
        </footer>
      )}
    </div>
  );
};
