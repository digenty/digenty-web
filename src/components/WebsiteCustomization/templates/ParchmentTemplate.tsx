"use client";

/* eslint-disable @next/next/no-img-element */
import { ChevronDown, Clock, ImageIcon, MapPin } from "lucide-react";
import { EB_Garamond } from "next/font/google";
import { CSSProperties, ReactNode } from "react";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const garamond = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], display: "swap" });

const PAPER = "#f6f0e3";
const PAPER_DEEP = "#efe6d2";
const INK = "#1f1a14";
const MUTED = "#4f4538";
const RULE = "#b9a98a";
const WRAP = "mx-auto w-full max-w-360";
const PAD = "px-5 @3xl:px-12";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// A faint speckle that reads as paper grain without any image asset.
const GRAIN: CSSProperties = {
  backgroundColor: PAPER,
  backgroundImage: "radial-gradient(rgba(110, 85, 45, 0.07) 1px, transparent 1px), radial-gradient(rgba(110, 85, 45, 0.04) 1px, transparent 1px)",
  backgroundSize: "5px 5px, 11px 11px",
  backgroundPosition: "0 0, 3px 4px",
};

const SmallCaps = ({ children, className = "", color }: { children: ReactNode; className?: string; color?: string }) => (
  <span className={`text-[0.75rem] font-medium tracking-[0.2em] uppercase ${className}`} style={{ color: color || MUTED }}>
    {children}
  </span>
);

// A thick-over-thin printed rule, drawn with a double border.
const DoubleRule = ({ className = "" }: { className?: string }) => <div className={`h-1.5 border-y ${className}`} style={{ borderColor: RULE }} />;

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `linear-gradient(135deg, ${tint(color, 14)}, ${PAPER_DEEP})` }}
  >
    <ImageIcon className="size-7" style={{ color: shade(color, 55), opacity: 0.55 }} strokeWidth={1.25} />
  </div>
);

// A photograph "tipped in" with a thin printed border on a paper mount.
const Plate = ({ src, alt, color, className = "" }: { src?: string; alt: string; color: string; className?: string }) => (
  <div className="border p-1.5" style={{ borderColor: RULE, backgroundColor: "#fbf7ec" }}>
    {src ? (
      <img src={src} alt={alt} className={`w-full object-cover ${className}`} />
    ) : (
      <Placeholder color={color} className={`w-full ${className}`} />
    )}
  </div>
);

const ActionButton = ({
  interactive,
  color,
  children,
  className = "",
}: {
  interactive: boolean;
  color: string;
  children: ReactNode;
  className?: string;
}) => {
  const classes = `inline-flex items-center justify-center border-2 border-double px-7 py-3 text-sm font-medium tracking-[0.16em] uppercase text-white ${className}`;
  const style: CSSProperties = { backgroundColor: color, borderColor: tint(color, 35) };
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

const Section = ({
  id,
  numeral,
  label,
  title,
  subtitle,
  accent,
  tone,
  children,
}: {
  id: string;
  numeral: string;
  label: string;
  title: string;
  subtitle?: string;
  accent: string;
  tone?: string;
  children?: ReactNode;
}) => (
  <section id={id} style={tone ? { backgroundColor: tone } : undefined}>
    <div className={`${WRAP} ${PAD} py-14 @3xl:py-24`}>
      <header className="mx-auto max-w-3xl text-center">
        <div className="flex items-center justify-center gap-4">
          <span className="h-px w-10" style={{ backgroundColor: RULE }} />
          <span className="text-2xl italic" style={{ color: accent }}>
            {numeral}.
          </span>
          <span className="h-px w-10" style={{ backgroundColor: RULE }} />
        </div>
        <SmallCaps className="mt-3 block">{label}</SmallCaps>
        <h2 className="mt-4 text-4xl leading-tight font-medium wrap-break-word @2xl:text-5xl">{title}</h2>
        {subtitle && (
          <p className="mt-4 text-lg leading-relaxed wrap-break-word italic @2xl:text-xl" style={{ color: MUTED }}>
            {subtitle}
          </p>
        )}
      </header>
      {children && <div className="mt-10 @2xl:mt-14">{children}</div>}
    </div>
  </section>
);

export const ParchmentTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, admissions, faq, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const accent = shade(primary, 62);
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
  const numeral = (key: string) => ROMAN[order.indexOf(key)] ?? String(order.indexOf(key) + 1);

  const navLinks = [
    about.visible && { label: "About", href: "#about" },
    members.length > 0 && { label: "Faculty", href: "#team" },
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
    contact.address && { label: "Address", body: <>{contact.address}</> },
    phones.length > 0 && { label: "Telephone", body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { label: "Correspondence", body: <>{contact.email}</> },
    hours.length > 0 && { label: "Office hours", body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { label: string; body: ReactNode }[];

  const heroButton = hero.buttonText && (
    <div className="mt-8">
      <ActionButton interactive={interactive} color={accent}>
        {hero.buttonText}
      </ActionButton>
    </div>
  );

  const heroTitle = (
    <>
      <SmallCaps color={accent}>{schoolIdentity.motto || "Litterae et Lux"}</SmallCaps>
      <h1 className="mt-5 text-5xl leading-[1.02] font-medium tracking-tight wrap-break-word @2xl:text-7xl">
        {hero.headline || "Welcome to our school"}
      </h1>
      {hero.subtitle && (
        <p className="mt-6 max-w-xl text-lg leading-relaxed wrap-break-word italic @2xl:text-2xl" style={{ color: MUTED }}>
          {hero.subtitle}
        </p>
      )}
      {heroButton}
    </>
  );

  return (
    <div className={`${garamond.className} w-full text-lg antialiased`} style={{ ...GRAIN, color: INK }}>
      {/* Navbar */}
      <header>
        <div className={`${WRAP} ${PAD} pt-4`}>
          <div className="flex items-center justify-between gap-4 pb-4">
            <div className="flex min-w-0 items-center gap-3">
              {schoolIdentity.logoUrl ? (
                <img
                  src={schoolIdentity.logoUrl}
                  alt="logo"
                  className="size-9 shrink-0 rounded-full border object-cover"
                  style={{ borderColor: RULE }}
                />
              ) : (
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-double text-lg font-medium text-white"
                  style={{ backgroundColor: accent, borderColor: tint(accent, 35) }}
                >
                  {name.charAt(0)}
                </span>
              )}
              <span className="truncate text-xl font-medium tracking-wide @2xl:text-2xl">{name}</span>
            </div>
            <nav className="hidden items-center gap-5 @4xl:flex @6xl:gap-7">
              {navLinks.map(link =>
                interactive ? (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-[0.8125rem] tracking-[0.18em] uppercase hover:underline"
                    style={{ color: MUTED }}
                  >
                    {link.label}
                  </a>
                ) : (
                  <span key={link.href} className="text-[0.8125rem] tracking-[0.18em] uppercase" style={{ color: MUTED }}>
                    {link.label}
                  </span>
                ),
              )}
            </nav>
            <div className="hidden shrink-0 @xl:block">
              <ActionButton interactive={interactive} color={accent} className="px-5 py-2 text-xs">
                {hero.buttonText || "Parent login"}
              </ActionButton>
            </div>
          </div>
          <DoubleRule />
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section>
            <div className={`${WRAP} ${PAD} py-12 @3xl:py-20`}>
              <div className="mx-auto max-w-3xl text-center">
                <div className="flex flex-col items-center [&_h1]:text-balance [&_p]:mx-auto">{heroTitle}</div>
              </div>
              <div className="mt-12 @3xl:mt-16">
                <Plate src={hero.backgroundImageUrl} alt="hero" color={primary} className="h-64 @2xl:h-120" />
                <p className="mt-3 text-center text-sm italic" style={{ color: MUTED }}>
                  Plate I. {name}
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section>
            <div
              className={`${WRAP} ${PAD} grid grid-cols-1 items-center gap-x-14 gap-y-10 py-12 @2xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @3xl:py-20`}
            >
              <div className="min-w-0">{heroTitle}</div>
              <div className="min-w-0">
                <Plate src={hero.backgroundImageUrl} alt="hero" color={primary} className="aspect-4/5" />
                <p className="mt-3 text-center text-sm italic" style={{ color: MUTED }}>
                  Plate I. {name}
                </p>
              </div>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <Section id="about" numeral={numeral("about")} label="About" title={about.title || "About Us"} accent={accent} tone={PAPER_DEEP}>
          {about.text && (
            <p
              className="mx-auto max-w-2xl text-lg leading-[1.8] wrap-break-word first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-[4.5rem] first-letter:leading-[0.8] first-letter:font-medium first-letter:text-(--accent) @2xl:text-xl"
              style={{ "--accent": accent, color: INK } as CSSProperties}
            >
              {about.text}
            </p>
          )}
          {about.stats.length > 0 && (
            <dl
              className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-px border @3xl:grid-cols-4"
              style={{ borderColor: RULE, backgroundColor: RULE }}
            >
              {about.stats.map(stat => (
                <div key={stat.id} className="flex flex-col items-center px-3 py-6 text-center" style={{ backgroundColor: PAPER }}>
                  <dd className="order-1 text-4xl font-medium wrap-break-word tabular-nums @2xl:text-5xl" style={{ color: accent }}>
                    {stat.value || "0"}
                  </dd>
                  <dt className="order-2 mt-2">
                    <SmallCaps className="wrap-break-word">{stat.label || "Label"}</SmallCaps>
                  </dt>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section
          id="team"
          numeral={numeral("team")}
          label="The Faculty"
          title={team.title || "Meet Our Team"}
          subtitle={team.subtitle}
          accent={accent}
        >
          <ul className="grid grid-cols-1 gap-x-8 gap-y-10 @xl:grid-cols-2 @4xl:grid-cols-3">
            {members.map(member => (
              <li key={member.id} className="min-w-0 text-center">
                <div className="mx-auto w-40">
                  {member.photoUrl ? (
                    <Plate src={member.photoUrl} alt={member.name} color={primary} className="aspect-4/5" />
                  ) : (
                    <div className="border p-1.5" style={{ borderColor: RULE, backgroundColor: "#fbf7ec" }}>
                      <div
                        className="flex aspect-4/5 w-full items-center justify-center text-4xl italic"
                        style={{ backgroundColor: tint(primary, 14), color: accent }}
                      >
                        {initials(member.name)}
                      </div>
                    </div>
                  )}
                </div>
                <h3 className="mt-4 text-2xl font-medium wrap-break-word">{member.name || "Team Member"}</h3>
                {member.role && (
                  <p className="mt-1 text-base wrap-break-word italic" style={{ color: accent }}>
                    {member.role}
                  </p>
                )}
                {member.bio && (
                  <p className="mx-auto mt-3 line-clamp-4 max-w-sm text-base leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                    {member.bio}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <Section
          id="gallery"
          numeral={numeral("gallery")}
          label="Plates"
          title={gallery.title || "Gallery"}
          subtitle={gallery.subtitle}
          accent={accent}
          tone={PAPER_DEEP}
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 @xl:grid-cols-2 @3xl:grid-cols-3">
            {gallery.images.map((image, i) => (
              <figure key={image.id} className="min-w-0">
                <Plate src={image.url} alt={image.title || "gallery"} color={primary} className="aspect-4/3" />
                <figcaption className="mt-3 text-center text-base wrap-break-word italic" style={{ color: MUTED }}>
                  Plate {ROMAN[i] ?? i + 1}.{image.title ? ` ${image.title}` : ""}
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
          numeral={numeral("testimonials")}
          label="Testimonials"
          title={testimonials.title || "What Parents Say"}
          subtitle={testimonials.subtitle}
          accent={accent}
        >
          <div className="mx-auto max-w-3xl space-y-12">
            {quotes.map(item => (
              <figure key={item.id} className="text-center">
                <span className="block h-10 text-7xl leading-none" style={{ color: tint(primary, 55) }} aria-hidden="true">
                  “
                </span>
                <blockquote className="text-2xl leading-snug wrap-break-word italic @2xl:text-3xl">{item.quote}</blockquote>
                <figcaption className="mt-6 flex items-center justify-center gap-3">
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.author}
                      className="size-10 shrink-0 rounded-full border object-cover"
                      style={{ borderColor: RULE }}
                    />
                  ) : (
                    <span
                      className="flex size-10 shrink-0 items-center justify-center rounded-full border text-sm"
                      style={{ borderColor: RULE, backgroundColor: tint(primary, 14), color: accent }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0 text-left">
                    <span className="block text-base font-medium wrap-break-word">— {item.author || "Parent"}</span>
                    {item.role && <SmallCaps className="block text-[0.6875rem]! wrap-break-word">{item.role}</SmallCaps>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* News */}
      {news.visible && (
        <Section
          id="news"
          numeral={numeral("news")}
          label="Gazette"
          title={news.title || "Latest News & Updates"}
          subtitle={news.subtitle}
          accent={accent}
          tone={PAPER_DEEP}
        >
          <div className="grid grid-cols-1 gap-x-8 gap-y-10 @3xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
            {news.items.map(item => (
              <article key={item.id} className="min-w-0 border-t-4 border-double pt-5" style={{ borderColor: RULE }}>
                <Plate src={item.imageUrl} alt={item.title} color={primary} className="aspect-16/10" />
                {item.date && (
                  <p className="mt-4 text-sm italic" style={{ color: accent }}>
                    {item.date}
                  </p>
                )}
                <h3 className="mt-1 text-2xl leading-snug font-medium wrap-break-word">{item.title || "News Item"}</h3>
                {item.body && (
                  <p className="mt-2 line-clamp-4 text-base leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                    {item.body}
                  </p>
                )}
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <Section
          id="events"
          numeral={numeral("events")}
          label="Calendar"
          title={events.title || "Upcoming Events"}
          subtitle={events.subtitle}
          accent={accent}
        >
          <ul className="mx-auto max-w-4xl">
            {eventList.map(item => {
              const date = eventDate(item.date);
              return (
                <li
                  key={item.id}
                  className="flex min-w-0 gap-5 border-t-4 border-double py-6 last:border-b-4 @2xl:gap-8"
                  style={{ borderColor: RULE }}
                >
                  {(date.day || date.long) && (
                    <div
                      className="flex w-20 shrink-0 flex-col items-center justify-center self-start border px-1 py-2 text-center @2xl:w-24"
                      style={{ borderColor: RULE, backgroundColor: "#fbf7ec" }}
                    >
                      {date.day ? (
                        <>
                          <span className="text-4xl leading-none font-medium tabular-nums @2xl:text-5xl" style={{ color: accent }}>
                            {date.day}
                          </span>
                          <SmallCaps className="mt-1 block">{date.month}</SmallCaps>
                          <span className="text-sm italic tabular-nums" style={{ color: MUTED }}>
                            {date.year}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm leading-snug wrap-break-word italic" style={{ color: accent }}>
                          {date.long}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-2xl leading-snug font-medium wrap-break-word">{item.title}</h3>
                    {(item.time || item.location) && (
                      <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-base italic" style={{ color: MUTED }}>
                        {item.time && (
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <Clock className="size-4 shrink-0" style={{ color: accent }} />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-4 shrink-0" style={{ color: accent }} />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-3 text-base leading-relaxed wrap-break-word whitespace-pre-line" style={{ color: MUTED }}>
                        {item.description}
                      </p>
                    )}
                  </div>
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
          numeral={numeral("admissions")}
          label="Admissions"
          title={admissions.title || "Admissions"}
          subtitle={admissions.description}
          accent={accent}
          tone={eventList.length > 0 ? PAPER_DEEP : undefined}
        >
          <div className="mx-auto max-w-4xl">
            {requirements.length > 0 && (
              <div className="mb-12 border-4 border-double p-6 @2xl:p-10" style={{ borderColor: RULE }}>
                <SmallCaps color={accent} className="block text-center">
                  Requirements for Entry
                </SmallCaps>
                <ol className="mt-6 grid grid-cols-1 gap-x-10 gap-y-3 @2xl:grid-cols-2">
                  {requirements.map((req, i) => (
                    <li key={i} className="flex gap-3 text-lg">
                      <span className="w-8 shrink-0 italic" style={{ color: accent }}>
                        {(ROMAN[i] ?? String(i + 1)).toLowerCase()}.
                      </span>
                      <span className="min-w-0 wrap-break-word">{req}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {classRows.length > 0 && (
              <table className="w-full table-fixed text-left">
                <thead>
                  <tr className="border-y-4 border-double" style={{ borderColor: RULE }}>
                    <th className="w-[44%] py-3 font-normal">
                      <SmallCaps>Class</SmallCaps>
                    </th>
                    <th className="py-3 font-normal">
                      <SmallCaps>Ages</SmallCaps>
                    </th>
                    <th className="w-[26%] py-3 text-right font-normal">
                      <SmallCaps>Places</SmallCaps>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {classRows.map(row => (
                    <tr key={row.id} className="border-b" style={{ borderColor: RULE }}>
                      <td className="py-4 pr-3 align-top text-xl font-medium wrap-break-word">{row.name || "Class"}</td>
                      <td className="py-4 pr-3 align-top wrap-break-word italic" style={{ color: MUTED }}>
                        {row.ageRange || "-"}
                      </td>
                      <td className="py-4 text-right align-top tabular-nums">{row.spots || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {admissions.buttonText && (
              <div className="mt-10 text-center">
                <ActionButton interactive={interactive} color={accent}>
                  {admissions.buttonText}
                </ActionButton>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <Section
          id="faq"
          numeral={numeral("faq")}
          label="Questions"
          title={faq.title || "Frequently Asked Questions"}
          subtitle={faq.subtitle}
          accent={accent}
        >
          <div className="mx-auto max-w-3xl border-y-4 border-double" style={{ borderColor: RULE }}>
            {faqList.map((item, i) => (
              <details key={item.id} open={i === 0} className="group border-b last:border-b-0" style={{ borderColor: RULE }}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-xl font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <ChevronDown className="mt-1.5 size-5 shrink-0 transition-transform group-open:rotate-180" style={{ color: accent }} />
                </summary>
                {item.answer && (
                  <p className="pr-9 pb-6 text-lg leading-relaxed wrap-break-word whitespace-pre-line italic" style={{ color: MUTED }}>
                    {item.answer}
                  </p>
                )}
              </details>
            ))}
          </div>
        </Section>
      )}

      {/* Contact */}
      {contact.visible && (
        <Section
          id="contact"
          numeral={numeral("contact")}
          label="Correspondence"
          title={contact.title || "Contact Us"}
          accent={accent}
          tone={PAPER_DEEP}
        >
          {contactItems.length > 0 && (
            <dl className="mx-auto grid max-w-4xl grid-cols-1 gap-x-10 gap-y-8 text-center @xl:grid-cols-2">
              {contactItems.map(item => (
                <div key={item.label} className="min-w-0 border-t-4 border-double pt-4" style={{ borderColor: RULE }}>
                  <dt>
                    <SmallCaps color={accent}>{item.label}</SmallCaps>
                  </dt>
                  <dd className="mt-2 text-xl leading-snug wrap-break-word">{item.body}</dd>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer>
          <div className={`${WRAP} ${PAD} pb-8`}>
            <DoubleRule />
            <div className="mt-6 text-center">
              <div className="text-xl font-medium wrap-break-word">{name}</div>
              <p className="mt-2 text-sm wrap-break-word italic" style={{ color: MUTED }}>
                © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
