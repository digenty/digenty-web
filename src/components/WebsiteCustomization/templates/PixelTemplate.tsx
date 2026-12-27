"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, Check, Clock, ImageIcon, Mail, MapPin, Minus, Phone, Plus } from "lucide-react";
import { Press_Start_2P, Rubik, Space_Mono } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const rubik = Rubik({ subsets: ["latin"], display: "swap" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", display: "swap" });

const INK = "#14141f";
const INK_SOFT = "#23233a";
const CREAM = "#fbf6e9";
const CREAM_DEEP = "#f1ead6";
const WRAP = "mx-auto w-full max-w-300";
const PAD = "px-5 @3xl:px-10";

// Stepped (pixel-notched) corners. Cutting the same polygon twice, 3px apart, gives a crisp 3px outline.
const notch = (n: number) =>
  `polygon(0 ${n}px,${n}px ${n}px,${n}px 0,calc(100% - ${n}px) 0,calc(100% - ${n}px) ${n}px,100% ${n}px,100% calc(100% - ${n}px),calc(100% - ${n}px) calc(100% - ${n}px),calc(100% - ${n}px) 100%,${n}px 100%,${n}px calc(100% - ${n}px),0 calc(100% - ${n}px))`;

const dots = (color: string) => ({ backgroundImage: `radial-gradient(circle, ${color} 1.5px, transparent 1.5px)`, backgroundSize: "22px 22px" });

const Panel = ({
  edge,
  fill,
  shadow,
  className = "",
  innerClassName = "",
  children,
}: {
  edge: string;
  fill: string;
  shadow?: string;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}) => (
  <div className={`min-w-0 ${className}`} style={shadow ? { filter: `drop-shadow(5px 5px 0 ${shadow})` } : undefined}>
    <div className="h-full p-0.75" style={{ backgroundColor: edge, clipPath: notch(6) }}>
      <div className={`h-full ${innerClassName}`} style={{ backgroundColor: fill, clipPath: notch(4) }}>
        {children}
      </div>
    </div>
  </div>
);

const Label = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span className={`${mono.className} text-xs font-bold tracking-widest uppercase ${className}`}>{children}</span>
);

// Press Start 2P is kept for tiny accents only.
const Px = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span className={`${pixel.className} text-[0.625rem] leading-relaxed ${className}`}>{children}</span>
);

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `linear-gradient(135deg, ${tint(color, 22)}, ${tint(color, 55)})` }}
  >
    <ImageIcon className="size-8" style={{ color: INK }} strokeWidth={1.5} />
  </div>
);

// Segmented XP bar. Purely decorative, so it is hidden from assistive tech.
const XpBar = ({ filled, total = 10, color, empty }: { filled: number; total?: number; color: string; empty: string }) => (
  <div className="flex gap-0.5" aria-hidden>
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className="h-2.5 min-w-0 flex-1" style={{ backgroundColor: i < filled ? color : empty }} />
    ))}
  </div>
);

const PixelButton = ({
  interactive,
  primary,
  children,
  className = "",
}: {
  interactive: boolean;
  primary: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const classes = `${mono.className} inline-flex max-w-full items-center gap-3 border-2 border-[#14141f] bg-[#fbf6e9] px-5 py-3 text-left text-sm font-bold tracking-wide text-[#14141f] uppercase ${className}`;
  const style = { boxShadow: `5px 5px 0 0 ${primary}` };
  const content = (
    <>
      <span className="min-w-0 wrap-break-word">{children}</span>
      <ArrowRight className="size-4 shrink-0" strokeWidth={3} />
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

const Section = ({
  id,
  stage,
  title,
  subtitle,
  dark,
  alt,
  primary,
  children,
}: {
  id: string;
  stage: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  alt?: boolean;
  primary: string;
  children?: React.ReactNode;
}) => (
  <section
    id={id}
    className="border-t-4"
    style={{
      backgroundColor: dark ? INK : alt ? CREAM_DEEP : CREAM,
      color: dark ? CREAM : INK,
      borderColor: INK,
      ...dots(dark ? "rgba(251,246,233,0.09)" : "rgba(20,20,31,0.1)"),
    }}
  >
    <div className={`${WRAP} ${PAD} py-14 @3xl:py-20`}>
      <div className="flex items-center gap-3">
        <span className="size-3 shrink-0" style={{ backgroundColor: primary, boxShadow: `3px 3px 0 0 ${dark ? CREAM : INK}` }} />
        <Px className={dark ? "text-[#fbf6e9]" : "text-[#14141f]"}>STAGE {stage}</Px>
      </div>
      <h2 className="mt-5 max-w-3xl text-3xl leading-tight font-extrabold tracking-tight wrap-break-word @2xl:text-5xl">{title}</h2>
      {subtitle && (
        <p className={`mt-4 max-w-2xl text-base leading-relaxed wrap-break-word @2xl:text-lg ${dark ? "text-[#d4cfe0]" : "text-[#4a4658]"}`}>
          {subtitle}
        </p>
      )}
      {children && <div className="mt-10 @2xl:mt-12">{children}</div>}
    </div>
  </section>
);

export const PixelTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, admissions, faq, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const name = schoolIdentity.name || "Your School";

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
  ].filter(Boolean) as string[];
  const stage = (key: string) => String(order.indexOf(key) + 1).padStart(2, "0");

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
    contact.address && { label: "Address", icon: MapPin, body: <>{contact.address}</> },
    phones.length > 0 && { label: "Telephone", icon: Phone, body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { label: "Email", icon: Mail, body: <>{contact.email}</> },
    hours.length > 0 && { label: "Office hours", icon: Clock, body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { label: string; icon: typeof MapPin; body: React.ReactNode }[];

  const heroImage = (className: string) => (
    <Panel edge={CREAM} fill={INK_SOFT} shadow={primary} className="w-full">
      {hero.backgroundImageUrl ? (
        <img src={hero.backgroundImageUrl} alt="hero" className={`block w-full object-cover ${className}`} />
      ) : (
        <Placeholder color={primary} className={`w-full ${className}`} />
      )}
    </Panel>
  );

  const heroText = (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-3">
        <Px className="bg-[#fbf6e9] px-2 py-1.5 text-[#14141f]">PLAYER 1</Px>
        <Label className="min-w-0 wrap-break-word text-[#d4cfe0]">{schoolIdentity.motto || "Ready to learn"}</Label>
      </div>
      <h1 className="mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight wrap-break-word @2xl:text-6xl @4xl:text-7xl">
        {hero.headline || "Welcome to our school"}
      </h1>
      {hero.subtitle && <p className="mt-5 max-w-xl text-base leading-relaxed wrap-break-word text-[#d4cfe0] @2xl:text-lg">{hero.subtitle}</p>}
      {hero.buttonText && (
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
          <PixelButton interactive={interactive} primary={primary}>
            {hero.buttonText}
          </PixelButton>
          <Px className="text-[#fbf6e9]">PRESS START</Px>
        </div>
      )}
    </div>
  );

  return (
    <div className={`${rubik.className} w-full antialiased`} style={{ backgroundColor: INK, color: CREAM }}>
      {/* Navbar */}
      <header className="border-b-4" style={{ backgroundColor: INK, borderColor: primary }}>
        <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-4`}>
          <div className="flex min-w-0 items-center gap-3">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 border-2 border-[#fbf6e9] object-cover" />
            ) : (
              <span
                className={`${mono.className} flex size-10 shrink-0 items-center justify-center border-2 border-[#fbf6e9] text-lg font-bold text-[#14141f]`}
                style={{ backgroundColor: tint(primary, 60), boxShadow: `3px 3px 0 0 ${primary}` }}
              >
                {name.charAt(0)}
              </span>
            )}
            <span className="truncate text-base font-bold tracking-tight @2xl:text-lg">{name}</span>
          </div>
          <nav
            className={`${mono.className} hidden items-center gap-4 text-xs font-bold tracking-widest text-[#d4cfe0] uppercase @4xl:flex @6xl:gap-6`}
          >
            {navLinks.map(link =>
              interactive ? (
                <a key={link.href} href={link.href} className="hover:text-white">
                  {link.label}
                </a>
              ) : (
                <span key={link.href}>{link.label}</span>
              ),
            )}
          </nav>
          <div className="hidden shrink-0 @xl:block">
            <PixelButton interactive={interactive} primary={primary} className="py-2 text-xs">
              {hero.buttonText || "Parent login"}
            </PixelButton>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible && (
        <section style={{ backgroundColor: INK, ...dots("rgba(251,246,233,0.12)") }}>
          {hero.layout === "full-image" ? (
            <div className={`${WRAP} ${PAD} py-12 @3xl:py-20`}>
              {heroText}
              <div className="mt-12 pr-1.5 pb-1.5 @3xl:mt-16">{heroImage("h-60 @2xl:h-120")}</div>
            </div>
          ) : (
            <div
              className={`${WRAP} ${PAD} grid grid-cols-1 items-center gap-x-12 gap-y-12 py-12 @3xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @3xl:py-20`}
            >
              {heroText}
              <div className="pr-1.5 pb-1.5">{heroImage("aspect-square")}</div>
            </div>
          )}
        </section>
      )}

      {/* About */}
      {about.visible && (
        <Section id="about" stage={stage("about")} title={about.title || "About Us"} primary={primary}>
          {about.text && (
            <p className="max-w-3xl text-base leading-relaxed wrap-break-word text-[#2f2c3d] @2xl:text-xl @2xl:leading-relaxed">{about.text}</p>
          )}
          {about.stats.length > 0 && (
            <dl className="mt-10 grid grid-cols-1 gap-6 @xl:grid-cols-2 @3xl:grid-cols-4">
              {about.stats.map((stat, i) => (
                <Panel key={stat.id} edge={INK} fill="#ffffff" shadow={primary} innerClassName="p-4">
                  <Px className="text-[#4a4658]">LV.{String(i + 1).padStart(2, "0")}</Px>
                  <dd className={`${mono.className} mt-3 text-3xl font-bold tracking-tight wrap-break-word @2xl:text-4xl`}>{stat.value || "0"}</dd>
                  <dt className="mt-1 mb-4 text-sm font-medium wrap-break-word text-[#4a4658]">{stat.label || "Label"}</dt>
                  <XpBar filled={5 + ((i * 2) % 5)} color={primary} empty={CREAM_DEEP} />
                </Panel>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section id="team" stage={stage("team")} title={team.title || "Meet Our Team"} subtitle={team.subtitle} alt primary={primary}>
          <ul className="grid grid-cols-1 gap-6 @xl:grid-cols-2 @3xl:grid-cols-3">
            {members.map(member => (
              <li key={member.id} className="min-w-0">
                <Panel edge={INK} fill="#ffffff" shadow={INK} className="h-full" innerClassName="flex flex-col gap-4 p-5">
                  <div className="flex items-center gap-4">
                    {member.photoUrl ? (
                      <img src={member.photoUrl} alt={member.name} className="size-20 shrink-0 border-2 border-[#14141f] object-cover" />
                    ) : (
                      <div
                        className={`${mono.className} flex size-20 shrink-0 items-center justify-center border-2 border-[#14141f] text-2xl font-bold text-[#14141f]`}
                        style={{ backgroundColor: tint(primary, 35) }}
                      >
                        {initials(member.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-lg leading-tight font-bold wrap-break-word">{member.name || "Team Member"}</div>
                      {member.role && <Label className="mt-2 block wrap-break-word text-[#4a4658]">{member.role}</Label>}
                    </div>
                  </div>
                  {member.bio && <p className="line-clamp-4 text-sm leading-relaxed wrap-break-word text-[#4a4658]">{member.bio}</p>}
                </Panel>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <Section id="gallery" stage={stage("gallery")} title={gallery.title || "Gallery"} subtitle={gallery.subtitle} dark primary={primary}>
          <div className="grid grid-cols-1 gap-6 @xl:grid-cols-2 @3xl:grid-cols-3">
            {gallery.images.map((image, i) => (
              <figure key={image.id} className="min-w-0">
                <Panel edge={CREAM} fill={INK_SOFT} shadow={primary} className="mr-1.5 mb-1.5">
                  {image.url ? (
                    <img src={image.url} alt={image.title || "gallery"} className="block aspect-4/3 w-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="aspect-4/3 w-full" />
                  )}
                </Panel>
                <figcaption className="mt-3 flex items-baseline gap-3">
                  <Label className="shrink-0 text-[#d4cfe0]">#{String(i + 1).padStart(2, "0")}</Label>
                  {image.title && <span className="min-w-0 text-sm wrap-break-word">{image.title}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <Section
          id="testimonials"
          stage={stage("testimonials")}
          title={testimonials.title || "What Parents Say"}
          subtitle={testimonials.subtitle}
          primary={primary}
        >
          <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-2">
            {quotes.map(item => (
              <figure key={item.id} className="min-w-0">
                <Panel edge={INK} fill="#ffffff" shadow={primary} className="h-full" innerClassName="flex h-full flex-col justify-between gap-6 p-6">
                  <blockquote className="text-lg leading-relaxed font-medium wrap-break-word @2xl:text-xl">&ldquo;{item.quote}&rdquo;</blockquote>
                  <figcaption className="flex items-center gap-3">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.author} className="size-12 shrink-0 border-2 border-[#14141f] object-cover" />
                    ) : (
                      <span
                        className={`${mono.className} flex size-12 shrink-0 items-center justify-center border-2 border-[#14141f] text-sm font-bold text-[#14141f]`}
                        style={{ backgroundColor: tint(primary, 35) }}
                      >
                        {initials(item.author)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-bold wrap-break-word">{item.author || "Parent"}</span>
                      {item.role && <Label className="mt-1 block wrap-break-word text-[#4a4658]">{item.role}</Label>}
                    </span>
                  </figcaption>
                </Panel>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* News */}
      {news.visible && (
        <Section id="news" stage={stage("news")} title={news.title || "Latest News & Updates"} subtitle={news.subtitle} alt primary={primary}>
          <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-2">
            {news.items.map(item => (
              <article key={item.id} className="min-w-0">
                <Panel edge={INK} fill="#ffffff" shadow={INK} className="h-full" innerClassName="flex h-full flex-col">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="block aspect-video w-full border-b-2 border-[#14141f] object-cover" />
                  ) : (
                    <Placeholder color={primary} className="aspect-video w-full border-b-2 border-[#14141f]" />
                  )}
                  <div className="min-w-0 p-5">
                    {item.date && <Label className="inline-block bg-[#14141f] px-2 py-1 text-[#fbf6e9]">{item.date}</Label>}
                    <h3 className="mt-3 text-xl leading-snug font-bold wrap-break-word">{item.title || "News Item"}</h3>
                    {item.body && <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word text-[#4a4658]">{item.body}</p>}
                  </div>
                </Panel>
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <Section id="events" stage={stage("events")} title={events.title || "Upcoming Events"} subtitle={events.subtitle} primary={primary}>
          <ul className="grid grid-cols-1 gap-6 @3xl:grid-cols-2">
            {eventList.map((item, i) => {
              const date = eventDate(item.date);
              return (
                <li
                  key={item.id}
                  className={`min-w-0 ${eventList.length % 2 === 1 && i === eventList.length - 1 ? "@3xl:col-span-2 @3xl:mx-auto @3xl:w-1/2" : ""}`}
                >
                  <Panel edge={INK} fill="#ffffff" shadow={primary} className="h-full" innerClassName="flex items-start gap-4 p-4">
                    {(date.day || date.long) && (
                      <div
                        className="flex w-20 shrink-0 flex-col items-center justify-center border-2 border-[#14141f] px-1 py-2 text-center text-[#14141f]"
                        style={{ backgroundColor: tint(primary, 35) }}
                      >
                        {date.day ? (
                          <>
                            <span className={`${mono.className} text-3xl leading-none font-bold tabular-nums`}>{date.day}</span>
                            <Label className="mt-1">{date.month}</Label>
                            <span className={`${mono.className} text-xs font-bold tabular-nums`}>{date.year}</span>
                          </>
                        ) : (
                          <span className={`${mono.className} text-xs leading-snug font-bold wrap-break-word`}>{date.long}</span>
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl leading-snug font-bold wrap-break-word">{item.title}</h3>
                      {(item.time || item.location) && (
                        <div className="mt-2 flex flex-col gap-1 text-sm font-medium text-[#2f2c3d]">
                          {item.time && (
                            <span className="flex min-w-0 items-start gap-2">
                              <Clock className="mt-0.5 size-4 shrink-0" />
                              <span className="min-w-0 wrap-break-word">{item.time}</span>
                            </span>
                          )}
                          {item.location && (
                            <span className="flex min-w-0 items-start gap-2">
                              <MapPin className="mt-0.5 size-4 shrink-0" />
                              <span className="min-w-0 wrap-break-word">{item.location}</span>
                            </span>
                          )}
                        </div>
                      )}
                      {item.description && (
                        <p className="mt-2 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-[#4a4658]">{item.description}</p>
                      )}
                    </div>
                  </Panel>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <Section
          id="admissions"
          stage={stage("admissions")}
          title={admissions.title || "Admissions"}
          subtitle={admissions.description}
          dark
          primary={primary}
        >
          <div className="grid grid-cols-1 gap-x-10 gap-y-10 @3xl:grid-cols-2">
            {requirements.length > 0 && (
              <div className="min-w-0">
                <Label className="text-[#d4cfe0]">Requirements</Label>
                <ul className="mt-4 space-y-3">
                  {requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3 text-base">
                      <span
                        className="mt-0.5 flex size-5 shrink-0 items-center justify-center"
                        style={{ backgroundColor: primary, boxShadow: `2px 2px 0 0 ${CREAM}` }}
                      >
                        <Check className="size-3.5 text-[#14141f]" strokeWidth={4} />
                      </span>
                      <span className="min-w-0 wrap-break-word">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {classRows.length > 0 && (
              <div className="min-w-0">
                <Label className="text-[#d4cfe0]">Open places</Label>
                <ul className="mt-4 space-y-4">
                  {classRows.map((row, i) => (
                    <li key={row.id}>
                      <Panel edge={CREAM} fill={INK_SOFT} innerClassName="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="text-lg leading-tight font-bold wrap-break-word">{row.name || "Class"}</div>
                            {row.ageRange && <div className="mt-1 text-sm wrap-break-word text-[#d4cfe0]">Ages {row.ageRange}</div>}
                          </div>
                          {row.spots && (
                            <div className="shrink-0 text-right">
                              <div className={`${mono.className} text-2xl font-bold tabular-nums`}>{row.spots}</div>
                              <Label className="text-[#d4cfe0]">spots</Label>
                            </div>
                          )}
                        </div>
                        <div className="mt-4">
                          <XpBar filled={4 + ((i * 3) % 6)} color={primary} empty={INK} />
                        </div>
                      </Panel>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {admissions.buttonText && (
            <div className="mt-10">
              <PixelButton interactive={interactive} primary={primary}>
                {admissions.buttonText}
              </PixelButton>
            </div>
          )}
        </Section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <Section id="faq" stage={stage("faq")} title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} alt primary={primary}>
          <div className="max-w-3xl space-y-4">
            {faqList.map((item, i) => (
              <Panel key={item.id} edge={INK} fill="#ffffff" shadow={INK}>
                <details open={i === 0} className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4 text-base font-bold focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#14141f] @2xl:text-lg [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 wrap-break-word">{item.question}</span>
                    <span
                      className="flex size-6 shrink-0 items-center justify-center border-2 border-[#14141f] text-[#14141f]"
                      style={{ backgroundColor: tint(primary, 35) }}
                    >
                      <Plus className="size-4 group-open:hidden" strokeWidth={3} />
                      <Minus className="hidden size-4 group-open:block" strokeWidth={3} />
                    </span>
                  </summary>
                  {item.answer && (
                    <p className="border-t-2 border-[#14141f] px-4 py-4 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-[#4a4658] @2xl:text-base">
                      {item.answer}
                    </p>
                  )}
                </details>
              </Panel>
            ))}
          </div>
        </Section>
      )}

      {/* Contact */}
      {contact.visible && (
        <Section id="contact" stage={stage("contact")} title={contact.title || "Contact Us"} primary={primary}>
          {contactItems.length > 0 && (
            <dl className="grid grid-cols-1 gap-6 @xl:grid-cols-2">
              {contactItems.map(item => (
                <Panel key={item.label} edge={INK} fill="#ffffff" shadow={primary} innerClassName="flex items-start gap-4 p-5">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center border-2 border-[#14141f]"
                    style={{ backgroundColor: tint(primary, 35) }}
                  >
                    <item.icon className="size-5 text-[#14141f]" />
                  </span>
                  <div className="min-w-0">
                    <dt>
                      <Label className="text-[#4a4658]">{item.label}</Label>
                    </dt>
                    <dd className="mt-2 text-base leading-snug font-medium wrap-break-word @2xl:text-lg">{item.body}</dd>
                  </div>
                </Panel>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="border-t-4" style={{ backgroundColor: shade(primary, 14), borderColor: primary }}>
          <div className={`${WRAP} ${PAD} flex flex-col gap-3 py-8 @2xl:flex-row @2xl:items-center @2xl:justify-between`}>
            <div className="min-w-0 text-lg font-bold wrap-break-word">{name}</div>
            <div className={`${mono.className} min-w-0 text-xs wrap-break-word text-[#d4cfe0]`}>
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
