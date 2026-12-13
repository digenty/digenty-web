"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, Clock, ImageIcon, MapPin, Minus, Plus } from "lucide-react";
import { Inter_Tight } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const interTight = Inter_Tight({ subsets: ["latin"], display: "swap" });

const INK = "#0a0a0a";
const RULE = "border-zinc-200";
const WRAP = "mx-auto w-full max-w-360";
const PAD = "px-5 @3xl:px-12";
const H2 = "text-3xl leading-[1.05] font-light tracking-tighter @2xl:text-5xl";

const Meta = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span className={`text-[0.6875rem] font-medium tracking-[0.14em] text-zinc-500 uppercase ${className}`}>{children}</span>
);

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: tint(color, 8) }}>
    <ImageIcon className="size-6" style={{ color: tint(color, 38) }} strokeWidth={1.25} />
  </div>
);

// Underlined text link with an arrow. Renders a real link only on the public site.
const TextLink = ({ interactive, children, className = "" }: { interactive: boolean; children: React.ReactNode; className?: string }) => {
  const classes = `inline-flex items-center gap-2 border-b border-current pb-0.5 text-sm font-medium ${className}`;
  const content = (
    <>
      {children}
      <ArrowRight className="size-3.5" />
    </>
  );
  return interactive ? (
    <a href={PARENT_LOGIN_HREF} className={classes}>
      {content}
    </a>
  ) : (
    <button type="button" className={classes}>
      {content}
    </button>
  );
};

// Every section shares one 12-column frame: number and label in the left margin, content on the right.
const Section = ({
  id,
  num,
  label,
  title,
  subtitle,
  primary,
  className = "",
  children,
}: {
  id: string;
  num: string;
  label: string;
  title: string;
  subtitle?: string;
  primary: string;
  className?: string;
  children?: React.ReactNode;
}) => (
  <section id={id} className={`border-t ${RULE} ${className}`}>
    <div className={`${WRAP} ${PAD} grid grid-cols-1 gap-x-8 gap-y-6 py-14 @2xl:grid-cols-12 @3xl:py-24`}>
      <div className="flex items-center gap-3 @2xl:col-span-3 @2xl:items-start @2xl:pt-3">
        <span className="h-0.5 w-5 shrink-0 @2xl:mt-1.5" style={{ backgroundColor: primary }} />
        <Meta className="tabular-nums">
          {num} <span className="mx-1 text-zinc-300">/</span> {label}
        </Meta>
      </div>
      <div className="min-w-0 @2xl:col-span-9">
        <h2 className={`${H2} max-w-3xl wrap-break-word`}>{title}</h2>
        {subtitle && <p className="mt-4 max-w-xl text-base leading-relaxed wrap-break-word text-zinc-600 @2xl:text-lg">{subtitle}</p>}
        {children && <div className="mt-10 @2xl:mt-14">{children}</div>}
      </div>
    </div>
  </section>
);

export const SereneTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const name = schoolIdentity.name || "Your School";

  // Numbers follow what is actually on screen, so the sequence never skips.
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
  const num = (key: string) => String(order.indexOf(key) + 1).padStart(2, "0");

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
    contact.address && { label: "Address", body: <>{contact.address}</> },
    phones.length > 0 && {
      label: "Telephone",
      body: phones.map(p => <div key={p.id}>{p.value}</div>),
    },
    contact.email && { label: "Email", body: <>{contact.email}</> },
    hours.length > 0 && {
      label: "Office hours",
      body: hours.map(h => <div key={h.id}>{h.value}</div>),
    },
  ].filter(Boolean) as { label: string; body: React.ReactNode }[];

  const heroImage = (className: string) =>
    hero.backgroundImageUrl ? (
      <img src={hero.backgroundImageUrl} alt="hero" className={`w-full rounded-xs object-cover ${className}`} />
    ) : (
      <Placeholder color={primary} className={`w-full rounded-xs ${className}`} />
    );

  const heroButton = hero.buttonText && (
    <div className="mt-8">
      {interactive ? (
        <a
          href={PARENT_LOGIN_HREF}
          className="inline-flex items-center gap-3 rounded-xs bg-[#0a0a0a] px-6 py-3.5 text-sm font-medium text-white @2xl:px-8 @2xl:py-4"
        >
          {hero.buttonText}
          <ArrowRight className="size-4" />
        </a>
      ) : (
        <button
          type="button"
          className="inline-flex items-center gap-3 rounded-xs bg-[#0a0a0a] px-6 py-3.5 text-sm font-medium text-white @2xl:px-8 @2xl:py-4"
        >
          {hero.buttonText}
          <ArrowRight className="size-4" />
        </button>
      )}
    </div>
  );

  return (
    <div className={`${interTight.className} w-full bg-white antialiased`} style={{ color: INK }}>
      {/* Navbar */}
      <header className={`border-b ${RULE}`}>
        <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-4 @3xl:py-5`}>
          <div className="flex min-w-0 items-center gap-3">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-7 shrink-0 rounded-xs object-cover" />
            ) : (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-xs bg-[#0a0a0a] text-sm font-medium text-white">
                {name.charAt(0)}
              </span>
            )}
            <span className="truncate text-sm font-medium tracking-tight @2xl:text-base">{name}</span>
          </div>
          <nav className="hidden items-center gap-6 text-[0.8125rem] text-zinc-600 @4xl:flex">
            {navLinks.map(link =>
              interactive ? (
                <a key={link.href} href={link.href} className="hover:text-black">
                  {link.label}
                </a>
              ) : (
                <span key={link.href}>{link.label}</span>
              ),
            )}
          </nav>
          <div className="hidden shrink-0 @xl:block">
            <TextLink interactive={interactive}>{hero.buttonText || "Parent login"}</TextLink>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section>
            <div className={`${WRAP} ${PAD} pt-12 @3xl:pt-24`}>
              <div className="flex items-center gap-3">
                <span className="size-2 shrink-0" style={{ backgroundColor: primary }} />
                <Meta>{schoolIdentity.motto || "Established in learning"}</Meta>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 @2xl:mt-12 @2xl:grid-cols-12">
                <h1 className="text-5xl leading-[0.98] font-light tracking-[-0.045em] wrap-break-word @2xl:col-span-9 @2xl:text-8xl">
                  {hero.headline || "Welcome to our school"}
                </h1>
                <div className="flex flex-col justify-end @2xl:col-span-3 @2xl:col-start-10">
                  {hero.subtitle && <p className="text-base leading-relaxed wrap-break-word text-zinc-600">{hero.subtitle}</p>}
                  {heroButton}
                </div>
              </div>
            </div>
            <div className={`${WRAP} ${PAD} mt-12 pb-14 @3xl:mt-20 @3xl:pb-24`}>{heroImage("h-64 @2xl:h-136")}</div>
          </section>
        ) : (
          <section>
            <div className={`${WRAP} ${PAD} grid grid-cols-1 gap-x-8 gap-y-10 py-12 @2xl:grid-cols-12 @3xl:py-24`}>
              <div className="flex flex-col justify-between gap-10 @2xl:col-span-7 @2xl:min-h-136">
                <div className="flex items-center gap-3">
                  <span className="size-2 shrink-0" style={{ backgroundColor: primary }} />
                  <Meta>{schoolIdentity.motto || "Established in learning"}</Meta>
                </div>
                <div>
                  <h1 className="text-5xl leading-[0.98] font-light tracking-[-0.045em] wrap-break-word @2xl:text-7xl @3xl:text-8xl">
                    {hero.headline || "Welcome to our school"}
                  </h1>
                  {hero.subtitle && <p className="mt-6 max-w-md text-base leading-relaxed wrap-break-word text-zinc-600">{hero.subtitle}</p>}
                  {heroButton}
                </div>
              </div>
              <div className="@2xl:col-span-5">{heroImage("aspect-4/5 @2xl:h-full @2xl:min-h-136")}</div>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <Section id="about" num={num("about")} label="About" title={about.title || "About Us"} primary={primary}>
          {about.text && (
            <p className="max-w-2xl text-base leading-relaxed wrap-break-word text-zinc-600 @2xl:text-xl @2xl:leading-relaxed">{about.text}</p>
          )}
          {about.stats.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 @2xl:mt-16 @3xl:grid-cols-4">
              {about.stats.map(stat => (
                <div key={stat.id} className={`border-t ${RULE} pt-4`}>
                  <dt className="order-2 mt-2 text-sm wrap-break-word text-zinc-600">{stat.label || "Label"}</dt>
                  <dd className="text-4xl font-light tracking-tighter wrap-break-word tabular-nums @2xl:text-6xl">{stat.value || "0"}</dd>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section id="team" num={num("team")} label="Team" title={team.title || "Meet Our Team"} subtitle={team.subtitle} primary={primary}>
          <ul className={`border-b ${RULE}`}>
            {members.map(member => (
              <li
                key={member.id}
                className={`grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-3 border-t ${RULE} py-5 @2xl:grid-cols-[6rem_1fr_1fr] @2xl:gap-x-8 @2xl:py-6`}
              >
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="size-18 rounded-xs object-cover @2xl:size-24" />
                ) : (
                  <div
                    className="flex size-18 items-center justify-center rounded-xs text-xl font-light text-zinc-600 @2xl:size-24 @2xl:text-2xl"
                    style={{ backgroundColor: tint(primary, 8) }}
                  >
                    {initials(member.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-lg font-medium tracking-tight wrap-break-word @2xl:text-xl">{member.name || "Team Member"}</div>
                  {member.role && <Meta className="mt-1.5 block">{member.role}</Meta>}
                </div>
                {member.bio && (
                  <p className="col-span-2 line-clamp-4 text-sm leading-relaxed wrap-break-word text-zinc-600 @2xl:col-span-1 @2xl:text-base">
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
        <Section id="gallery" num={num("gallery")} label="Gallery" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} primary={primary}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 @3xl:grid-cols-3 @3xl:gap-x-6 @3xl:gap-y-10">
            {gallery.images.map((image, i) => (
              <figure key={image.id}>
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="aspect-4/3 w-full rounded-xs object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full rounded-xs" />
                )}
                <figcaption className="mt-3 flex items-baseline gap-3">
                  <Meta className="tabular-nums">{String(i + 1).padStart(2, "0")}</Meta>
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
          num={num("testimonials")}
          label="Voices"
          title={testimonials.title || "What Parents Say"}
          subtitle={testimonials.subtitle}
          primary={primary}
        >
          <div className={`border-b ${RULE}`}>
            {quotes.map(item => (
              <figure key={item.id} className={`grid grid-cols-1 gap-x-8 gap-y-6 border-t ${RULE} py-8 @2xl:grid-cols-[1fr_2.2fr] @2xl:py-10`}>
                <figcaption className="flex items-center gap-3 @2xl:items-start">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-10 shrink-0 rounded-xs object-cover" />
                  ) : (
                    <span
                      className="flex size-10 shrink-0 items-center justify-center rounded-xs text-xs font-medium text-zinc-700"
                      style={{ backgroundColor: tint(primary, 10) }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-medium wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && <Meta className="mt-1 block">{item.role}</Meta>}
                  </span>
                </figcaption>
                <blockquote className="text-xl leading-snug font-light tracking-tight wrap-break-word @2xl:text-3xl">{item.quote}</blockquote>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* News */}
      {news.visible && (
        <Section id="news" num={num("news")} label="News" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} primary={primary}>
          <ul className={`border-b ${RULE}`}>
            {news.items.map(item => (
              <li key={item.id}>
                <article className={`grid grid-cols-[6.5rem_1fr] gap-x-5 border-t ${RULE} py-5 @2xl:grid-cols-[14rem_1fr] @2xl:gap-x-8 @2xl:py-7`}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="aspect-4/3 w-full rounded-xs object-cover" />
                  ) : (
                    <Placeholder color={primary} className="aspect-4/3 w-full rounded-xs" />
                  )}
                  <div className="min-w-0">
                    {item.date && <Meta className="tabular-nums">{item.date}</Meta>}
                    <h3 className="mt-2 text-lg leading-snug font-medium tracking-tight wrap-break-word @2xl:text-2xl">
                      {item.title || "News Item"}
                    </h3>
                    {item.body && (
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word text-zinc-600 @2xl:text-base">{item.body}</p>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <Section
          id="events"
          num={num("events")}
          label="Events"
          title={events.title || "Upcoming Events"}
          subtitle={events.subtitle}
          primary={primary}
        >
          <ul className={`border-b ${RULE}`}>
            {eventList.map(item => {
              const date = eventDate(item.date);
              return (
                <li key={item.id}>
                  <article
                    className={`grid gap-x-5 border-t ${RULE} py-5 @2xl:gap-x-8 @2xl:py-7 ${
                      date.day ? "grid-cols-[4rem_minmax(0,1fr)] @2xl:grid-cols-[8rem_minmax(0,1fr)]" : "grid-cols-1"
                    }`}
                  >
                    {date.day && (
                      <div>
                        <div className="text-4xl leading-none font-light tracking-tighter tabular-nums @2xl:text-6xl">{date.day}</div>
                        <Meta className="mt-2 block tabular-nums">
                          {date.month} {date.year}
                        </Meta>
                      </div>
                    )}
                    <div className="min-w-0">
                      {!date.day && date.long && <Meta className="block wrap-break-word">{date.long}</Meta>}
                      <h3 className="text-lg leading-snug font-medium tracking-tight wrap-break-word @2xl:text-2xl">{item.title}</h3>
                      {(item.time || item.location) && (
                        <div className="mt-3 flex flex-col gap-1.5 text-sm text-zinc-600 @2xl:flex-row @2xl:flex-wrap @2xl:gap-x-6">
                          {item.time && (
                            <span className="flex items-start gap-2">
                              <Clock className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                              <span className="min-w-0 wrap-break-word">{item.time}</span>
                            </span>
                          )}
                          {item.location && (
                            <span className="flex items-start gap-2">
                              <MapPin className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                              <span className="min-w-0 wrap-break-word">{item.location}</span>
                            </span>
                          )}
                        </div>
                      )}
                      {item.description && (
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:text-base">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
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
          num={num("admissions")}
          label="Admissions"
          title={admissions.title || "Admissions"}
          subtitle={admissions.description}
          primary={primary}
          className="bg-[#fafafa]"
        >
          {requirements.length > 0 && (
            <div className="mb-12 @2xl:mb-16">
              <Meta>Requirements</Meta>
              <ol className="mt-4 grid grid-cols-1 gap-x-8 @2xl:grid-cols-2">
                {requirements.map((req, i) => (
                  <li key={i} className={`flex gap-4 border-t ${RULE} py-3 text-sm @2xl:text-base`}>
                    <span className="w-6 shrink-0 text-zinc-500 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 wrap-break-word">{req}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {classRows.length > 0 && (
            <table className="w-full table-fixed text-left text-sm @2xl:text-base">
              <thead>
                <tr className={`border-b ${RULE}`}>
                  <th className="w-[44%] pb-3 font-normal">
                    <Meta>Class</Meta>
                  </th>
                  <th className="pb-3 font-normal">
                    <Meta>Ages</Meta>
                  </th>
                  <th className="w-[26%] pb-3 text-right font-normal">
                    <Meta>Places</Meta>
                  </th>
                </tr>
              </thead>
              <tbody>
                {classRows.map(row => (
                  <tr key={row.id} className={`border-b ${RULE}`}>
                    <td className="py-4 pr-3 align-top font-medium wrap-break-word @2xl:text-lg">{row.name || "Class"}</td>
                    <td className="py-4 pr-3 align-top wrap-break-word text-zinc-600">{row.ageRange || "-"}</td>
                    <td className="py-4 text-right align-top tabular-nums">{row.spots || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {admissions.buttonText && (
            <div className="mt-10">
              <TextLink interactive={interactive}>{admissions.buttonText}</TextLink>
            </div>
          )}
        </Section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <Section id="faq" num={num("faq")} label="FAQ" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} primary={primary}>
          <div className={`border-b ${RULE}`}>
            {faqList.map((item, i) => (
              <details key={item.id} open={i === 0} className={`group border-t ${RULE}`}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 @2xl:py-6 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 text-lg leading-snug font-medium tracking-tight wrap-break-word @2xl:text-2xl">{item.question}</span>
                  <span className="mt-0.5 shrink-0 text-zinc-600">
                    <Plus className="size-5 group-open:hidden" strokeWidth={1.25} />
                    <Minus className="hidden size-5 group-open:block" strokeWidth={1.25} />
                  </span>
                </summary>
                {item.answer && (
                  <p className="max-w-2xl pr-10 pb-6 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:pb-8 @2xl:text-base">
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
        <Section id="contact" num={num("contact")} label="Contact" title={contact.title || "Contact Us"} primary={primary}>
          {contactItems.length > 0 && (
            <dl className="grid grid-cols-1 gap-x-8 @xl:grid-cols-2">
              {contactItems.map(item => (
                <div key={item.label} className={`border-t ${RULE} py-5 @2xl:py-6`}>
                  <dt>
                    <Meta>{item.label}</Meta>
                  </dt>
                  <dd className="mt-3 text-lg leading-snug tracking-tight wrap-break-word @2xl:text-xl">{item.body}</dd>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className={`border-t ${RULE}`}>
          <div className={`${WRAP} ${PAD} grid grid-cols-1 gap-x-8 gap-y-3 py-8 @2xl:grid-cols-12 @2xl:py-10`}>
            <div className="text-lg font-light tracking-tight wrap-break-word @2xl:col-span-3 @2xl:text-xl">{name}</div>
            <div className="text-xs wrap-break-word text-zinc-500 @2xl:col-span-9 @2xl:pt-1.5 @2xl:text-sm">
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
