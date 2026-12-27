"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, ImageIcon, Mail, MapPin, Phone, Clock, Plus } from "lucide-react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { CSSProperties, ReactNode } from "react";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

const VIOLET = "#8b5cf6";
const TEAL = "#2dd4bf";
const PINK = "#f472b6";
const INK = "#1e1b3a";
const MUTED = "#4b4868";
const WRAP = "mx-auto w-full max-w-360 px-5 @3xl:px-12";
const GLASS = "border border-white/80 bg-white/70 shadow-[0_8px_40px_-12px_rgba(76,29,149,0.18)] backdrop-blur-xl";

// A blurred, soft colour blob that makes up the aurora backdrop.
const Blob = ({ color, className }: { color: string; className: string }) => (
  <div aria-hidden className={`pointer-events-none absolute rounded-full blur-3xl ${className}`} style={{ backgroundColor: color }} />
);

const gradientText = (primary: string): CSSProperties => ({
  backgroundImage: `linear-gradient(100deg, ${shade(primary, 80)}, #6d28d9 55%, #0f766e)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
});

const gradientFill = (primary: string): CSSProperties => ({
  backgroundImage: `linear-gradient(120deg, ${shade(primary, 78)}, ${shade(primary, 55)})`,
});

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `linear-gradient(135deg, ${tint(color, 22)}, ${tint(VIOLET, 20)} 55%, ${tint(PINK, 22)})` }}
  >
    <ImageIcon className="size-7 text-white/90" strokeWidth={1.5} />
  </div>
);

const PillButton = ({ interactive, primary, children }: { interactive: boolean; primary: string; children: ReactNode }) => {
  const classes =
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 @2xl:px-8 @2xl:py-3.5";
  const content = (
    <>
      <span className="wrap-break-word">{children}</span>
      <ArrowRight className="size-4 shrink-0" />
    </>
  );
  return interactive ? (
    <a href={PARENT_LOGIN_HREF} className={classes} style={gradientFill(primary)}>
      {content}
    </a>
  ) : (
    <button type="button" className={classes} style={gradientFill(primary)}>
      {content}
    </button>
  );
};

const Chip = ({ children, primary }: { children: ReactNode; primary: string }) => (
  <span
    className="inline-flex max-w-full items-center rounded-full border border-white/80 bg-white/70 px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur"
    style={{ color: shade(primary, 75) }}
  >
    <span className="truncate">{children}</span>
  </span>
);

const Section = ({
  id,
  eyebrow,
  title,
  subtitle,
  primary,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  primary: string;
  children?: ReactNode;
}) => (
  <section id={id} className="relative py-14 @3xl:py-24">
    <div className={WRAP}>
      <div className="mx-auto max-w-2xl text-center">
        <Chip primary={primary}>{eyebrow}</Chip>
        <h2 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight wrap-break-word @2xl:text-5xl" style={gradientText(primary)}>
          {title}
        </h2>
        {subtitle && (
          <p className="mt-4 text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: MUTED }}>
            {subtitle}
          </p>
        )}
      </div>
      {children && <div className="mt-10 @2xl:mt-14">{children}</div>}
    </div>
  </section>
);

export const AuroraTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const name = schoolIdentity.name || "Your School";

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
  ].filter(Boolean) as { label: string; icon: typeof MapPin; body: ReactNode }[];

  const heroButton = hero.buttonText && (
    <div className="mt-8">
      <PillButton interactive={interactive} primary={primary}>
        {hero.buttonText}
      </PillButton>
    </div>
  );

  return (
    <div className={`${jakarta.className} relative w-full overflow-hidden bg-[#fbfaff] antialiased`} style={{ color: INK }}>
      {/* Aurora backdrop */}
      <Blob color={tint(VIOLET, 38)} className="-top-24 -left-24 size-96 opacity-60" />
      <Blob color={tint(TEAL, 42)} className="top-40 -right-32 size-112 opacity-50" />
      <Blob color={tint(PINK, 38)} className="top-[42rem] -left-32 size-96 opacity-40" />
      <Blob color={tint(primary, 40)} className="top-[70rem] -right-24 size-112 opacity-40" />

      <div className="relative">
        {/* Navbar */}
        <header className="px-3 pt-3 @3xl:px-8 @3xl:pt-5">
          <div className={`${GLASS} mx-auto flex w-full max-w-360 items-center justify-between gap-4 rounded-full py-2.5 pr-3 pl-4 @3xl:pl-6`}>
            <div className="flex min-w-0 items-center gap-3">
              {schoolIdentity.logoUrl ? (
                <img src={schoolIdentity.logoUrl} alt="logo" className="size-9 shrink-0 rounded-full object-cover" />
              ) : (
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={gradientFill(primary)}
                >
                  {name.charAt(0)}
                </span>
              )}
              <span className="truncate text-sm font-bold tracking-tight @2xl:text-base">{name}</span>
            </div>
            <nav className="hidden items-center gap-6 text-sm font-medium @4xl:flex" style={{ color: MUTED }}>
              {navLinks.map(link =>
                interactive ? (
                  <a key={link.href} href={link.href} className="hover:text-violet-700">
                    {link.label}
                  </a>
                ) : (
                  <span key={link.href}>{link.label}</span>
                ),
              )}
            </nav>
            <div className="hidden shrink-0 @xl:block">
              <PillButton interactive={interactive} primary={primary}>
                {hero.buttonText || "Parent login"}
              </PillButton>
            </div>
          </div>
        </header>

        {/* Hero */}
        {hero.visible &&
          (hero.layout === "full-image" ? (
            <section className="relative px-3 pt-6 pb-10 @3xl:px-8 @3xl:pt-10 @3xl:pb-20">
              <div className="relative mx-auto flex min-h-120 w-full max-w-360 items-center justify-center overflow-hidden rounded-3xl p-5 @2xl:min-h-152 @2xl:rounded-[2.5rem] @3xl:p-12">
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="absolute inset-0 size-full" />
                )}
                <div className={`${GLASS} relative w-full max-w-2xl min-w-0 rounded-3xl bg-white/80 p-6 text-center @2xl:p-12`}>
                  <Chip primary={primary}>{schoolIdentity.motto || "Where learning glows"}</Chip>
                  <h1
                    className="mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight wrap-break-word @2xl:text-6xl"
                    style={gradientText(primary)}
                  >
                    {hero.headline || "Welcome to our school"}
                  </h1>
                  {hero.subtitle && (
                    <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: MUTED }}>
                      {hero.subtitle}
                    </p>
                  )}
                  {heroButton}
                </div>
              </div>
            </section>
          ) : (
            <section className="relative">
              <div
                className={`${WRAP} grid grid-cols-1 items-center gap-10 py-12 @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @2xl:gap-12 @3xl:py-24`}
              >
                <div className="min-w-0">
                  <Chip primary={primary}>{schoolIdentity.motto || "Where learning glows"}</Chip>
                  <h1
                    className="mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight wrap-break-word @2xl:text-6xl @3xl:text-7xl"
                    style={gradientText(primary)}
                  >
                    {hero.headline || "Welcome to our school"}
                  </h1>
                  {hero.subtitle && (
                    <p className="mt-5 max-w-lg text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: MUTED }}>
                      {hero.subtitle}
                    </p>
                  )}
                  {heroButton}
                </div>
                <div className="relative min-w-0">
                  <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2.5rem] opacity-60 blur-xl" style={gradientFill(primary)} />
                  {hero.backgroundImageUrl ? (
                    <img
                      src={hero.backgroundImageUrl}
                      alt="hero"
                      className="relative aspect-4/5 w-full rounded-[2.5rem] border-4 border-white object-cover"
                    />
                  ) : (
                    <Placeholder color={primary} className="relative aspect-4/5 w-full rounded-[2.5rem] border-4 border-white" />
                  )}
                </div>
              </div>
            </section>
          ))}

        {/* About */}
        {about.visible && (
          <Section id="about" eyebrow="About" title={about.title || "About Us"} primary={primary}>
            <div className="mx-auto max-w-3xl">
              {about.text && (
                <div className={`${GLASS} rounded-3xl p-6 @2xl:p-10`}>
                  <p className="text-base leading-relaxed wrap-break-word @2xl:text-lg @2xl:leading-relaxed" style={{ color: MUTED }}>
                    {about.text}
                  </p>
                </div>
              )}
            </div>
            {about.stats.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-3 @2xl:mt-10 @2xl:gap-5 @3xl:grid-cols-4">
                {about.stats.map(stat => (
                  <div key={stat.id} className={`${GLASS} min-w-0 rounded-3xl p-5 text-center @2xl:p-7`}>
                    <dd className="text-3xl font-extrabold tracking-tight wrap-break-word tabular-nums @2xl:text-5xl" style={gradientText(primary)}>
                      {stat.value || "0"}
                    </dd>
                    <dt className="mt-2 text-sm font-medium wrap-break-word" style={{ color: MUTED }}>
                      {stat.label || "Label"}
                    </dt>
                  </div>
                ))}
              </dl>
            )}
          </Section>
        )}

        {/* Team */}
        {members.length > 0 && (
          <Section id="team" eyebrow="Team" title={team.title || "Meet Our Team"} subtitle={team.subtitle} primary={primary}>
            <ul className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @3xl:grid-cols-3 @3xl:gap-6">
              {members.map(member => (
                <li key={member.id} className={`${GLASS} flex min-w-0 flex-col items-center rounded-3xl p-6 text-center`}>
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="size-24 rounded-full border-4 border-white object-cover shadow-lg" />
                  ) : (
                    <div
                      className="flex size-24 items-center justify-center rounded-full border-4 border-white text-2xl font-bold text-white shadow-lg"
                      style={gradientFill(primary)}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                  <div className="mt-4 max-w-full text-lg font-bold tracking-tight wrap-break-word">{member.name || "Team Member"}</div>
                  {member.role && (
                    <div className="mt-1 max-w-full text-sm font-semibold wrap-break-word" style={{ color: shade(primary, 75) }}>
                      {member.role}
                    </div>
                  )}
                  {member.bio && (
                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                      {member.bio}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Gallery */}
        {gallery.visible && gallery.images.length > 0 && (
          <Section id="gallery" eyebrow="Gallery" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} primary={primary}>
            <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-3 @3xl:gap-5">
              {gallery.images.map(image => (
                <figure
                  key={image.id}
                  className="min-w-0 rounded-3xl border border-white/80 bg-white/70 p-2 shadow-lg shadow-violet-200/40 backdrop-blur-xl"
                >
                  {image.url ? (
                    <img src={image.url} alt={image.title || "gallery"} className="aspect-4/3 w-full rounded-2xl object-cover" />
                  ) : (
                    <Placeholder color={primary} className="aspect-4/3 w-full rounded-2xl" />
                  )}
                  {image.title && <figcaption className="px-2 pt-2 pb-1 text-sm font-semibold wrap-break-word">{image.title}</figcaption>}
                </figure>
              ))}
            </div>
          </Section>
        )}

        {/* Testimonials */}
        {quotes.length > 0 && (
          <Section
            id="testimonials"
            eyebrow="Voices"
            title={testimonials.title || "What Parents Say"}
            subtitle={testimonials.subtitle}
            primary={primary}
          >
            <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2 @3xl:gap-6">
              {quotes.map(item => (
                <figure key={item.id} className={`${GLASS} flex min-w-0 flex-col justify-between gap-6 rounded-3xl p-6 @2xl:p-8`}>
                  <blockquote className="text-base leading-relaxed font-medium wrap-break-word @2xl:text-lg">“{item.quote}”</blockquote>
                  <figcaption className="flex min-w-0 items-center gap-3">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full border-2 border-white object-cover" />
                    ) : (
                      <span
                        className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={gradientFill(primary)}
                      >
                        {initials(item.author)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-bold wrap-break-word">{item.author || "Parent"}</span>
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
          </Section>
        )}

        {/* News */}
        {news.visible && news.items.length > 0 && (
          <Section id="news" eyebrow="News" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} primary={primary}>
            <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @3xl:gap-6 @4xl:grid-cols-3">
              {news.items.map(item => (
                <article
                  key={item.id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/75 shadow-lg shadow-violet-200/40 backdrop-blur-xl"
                >
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="aspect-16/10 w-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="aspect-16/10 w-full" />
                  )}
                  <div className="min-w-0 p-5 @2xl:p-6">
                    {item.date && <Chip primary={primary}>{item.date}</Chip>}
                    <h3 className="mt-3 text-lg leading-snug font-bold tracking-tight wrap-break-word">{item.title || "News Item"}</h3>
                    {item.body && (
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                        {item.body}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </Section>
        )}

        {/* Events */}
        {eventList.length > 0 && (
          <Section id="events" eyebrow="Events" title={events.title || "Upcoming Events"} subtitle={events.subtitle} primary={primary}>
            <div className="flex flex-wrap justify-center gap-4">
              {eventList.map(item => {
                const date = eventDate(item.date);
                return (
                  <article
                    key={item.id}
                    className={`${GLASS} flex w-full min-w-0 items-start gap-4 rounded-3xl p-5 @2xl:w-[calc((100%-1rem)/2)] @2xl:p-6 @4xl:w-[calc((100%-2rem)/3)]`}
                  >
                    {date.day && (
                      <div
                        className="flex w-14 shrink-0 flex-col items-center justify-center rounded-2xl py-2.5 text-center text-white shadow-lg shadow-violet-500/25"
                        style={gradientFill(primary)}
                      >
                        <span className="text-2xl leading-none font-extrabold tabular-nums">{date.day}</span>
                        <span className="mt-1 text-xs font-bold tracking-wide uppercase">{date.month}</span>
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      {!date.day && date.long && <Chip primary={primary}>{date.long}</Chip>}
                      {date.day && date.year && (
                        <div className="text-xs font-semibold tracking-wide" style={{ color: shade(primary, 75) }}>
                          {date.year}
                        </div>
                      )}
                      <h3 className="text-lg leading-snug font-bold tracking-tight wrap-break-word">{item.title}</h3>
                      {(item.time || item.location) && (
                        <div className="mt-2 flex flex-col gap-1 text-sm font-medium" style={{ color: MUTED }}>
                          {item.time && (
                            <span className="flex min-w-0 items-start gap-1.5">
                              <Clock className="mt-0.5 size-4 shrink-0" />
                              <span className="wrap-break-word">{item.time}</span>
                            </span>
                          )}
                          {item.location && (
                            <span className="flex min-w-0 items-start gap-1.5">
                              <MapPin className="mt-0.5 size-4 shrink-0" />
                              <span className="wrap-break-word">{item.location}</span>
                            </span>
                          )}
                        </div>
                      )}
                      {item.description && (
                        <p className="mt-2 text-sm leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </Section>
        )}

        {/* Admissions */}
        {admissions.visible && (
          <Section id="admissions" eyebrow="Admissions" title={admissions.title || "Admissions"} subtitle={admissions.description} primary={primary}>
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] @3xl:gap-6">
              {requirements.length > 0 && (
                <div className={`${GLASS} min-w-0 rounded-3xl p-6 @2xl:p-8`}>
                  <h3 className="text-lg font-bold">Requirements</h3>
                  <ol className="mt-4 space-y-3">
                    {requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm @2xl:text-base">
                        <span
                          className="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={gradientFill(primary)}
                        >
                          {i + 1}
                        </span>
                        <span className="min-w-0 pt-0.5 wrap-break-word" style={{ color: MUTED }}>
                          {req}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {classRows.length > 0 && (
                <div className={`${GLASS} min-w-0 rounded-3xl p-3 @2xl:p-4`}>
                  <table className="w-full table-fixed text-left text-sm @2xl:text-base">
                    <thead>
                      <tr className="text-xs font-bold tracking-wide uppercase" style={{ color: shade(primary, 75) }}>
                        <th className="w-[44%] px-3 pt-2 pb-3">Class</th>
                        <th className="px-3 pt-2 pb-3">Ages</th>
                        <th className="w-[24%] px-3 pt-2 pb-3 text-right">Places</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classRows.map((row, i) => (
                        <tr key={row.id} className={i % 2 === 0 ? "bg-violet-50/70" : ""}>
                          <td className="rounded-l-2xl px-3 py-3 font-semibold wrap-break-word">{row.name || "Class"}</td>
                          <td className="px-3 py-3 wrap-break-word" style={{ color: MUTED }}>
                            {row.ageRange || "-"}
                          </td>
                          <td className="rounded-r-2xl px-3 py-3 text-right tabular-nums">{row.spots || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            {admissions.buttonText && (
              <div className="mt-8 flex justify-center">
                <PillButton interactive={interactive} primary={primary}>
                  {admissions.buttonText}
                </PillButton>
              </div>
            )}
          </Section>
        )}

        {/* FAQ */}
        {faqList.length > 0 && (
          <Section id="faq" eyebrow="FAQ" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} primary={primary}>
            <div className="mx-auto flex max-w-3xl flex-col gap-3">
              {faqList.map((item, i) => (
                <details key={item.id} open={i === 0} className={`${GLASS} group min-w-0 rounded-3xl`}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 @2xl:px-7 @2xl:py-5 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 text-base font-bold tracking-tight wrap-break-word @2xl:text-lg">{item.question}</span>
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-white transition-transform group-open:rotate-45"
                      style={gradientFill(primary)}
                    >
                      <Plus className="size-4" strokeWidth={2.5} />
                    </span>
                  </summary>
                  {item.answer && (
                    <div
                      className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line @2xl:px-7 @2xl:pb-6 @2xl:text-base"
                      style={{ color: MUTED }}
                    >
                      {item.answer}
                    </div>
                  )}
                </details>
              ))}
            </div>
          </Section>
        )}

        {/* Contact */}
        {contact.visible && (
          <Section id="contact" eyebrow="Contact" title={contact.title || "Contact Us"} primary={primary}>
            {contactItems.length > 0 && (
              <dl className="mx-auto grid max-w-4xl grid-cols-1 gap-3 @xl:grid-cols-2 @3xl:gap-5">
                {contactItems.map(item => (
                  <div key={item.label} className={`${GLASS} flex min-w-0 items-start gap-4 rounded-3xl p-5 @2xl:p-6`}>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl text-white" style={gradientFill(primary)}>
                      <item.icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs font-bold tracking-wide uppercase" style={{ color: shade(primary, 75) }}>
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-base font-medium wrap-break-word">{item.body}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}
          </Section>
        )}

        {/* Footer */}
        {footer.visible && (
          <footer className="px-3 pt-6 pb-4 @3xl:px-8 @3xl:pb-6">
            <div
              className={`${GLASS} mx-auto flex w-full max-w-360 flex-col items-center justify-between gap-2 rounded-3xl px-6 py-6 text-center @2xl:flex-row @2xl:text-left`}
            >
              <div className="text-base font-bold wrap-break-word" style={gradientText(primary)}>
                {name}
              </div>
              <div className="text-xs wrap-break-word @2xl:text-sm" style={{ color: MUTED }}>
                © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};
