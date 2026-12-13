"use client";

/* eslint-disable @next/next/no-img-element */
import { Anchor, ArrowRight, ChevronDown, Clock, ImageIcon, Mail, MapPin, Phone } from "lucide-react";
import { Josefin_Sans, Nunito_Sans } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const josefin = Josefin_Sans({ subsets: ["latin"], display: "swap" });
const nunito = Nunito_Sans({ subsets: ["latin"], display: "swap" });

const NAVY = "#0b2545";
const SIGNAL = "#c8202f";
const WRAP = "mx-auto w-full max-w-360";
const PAD = "px-5 @3xl:px-12";
const STRIPES = "repeating-linear-gradient(135deg, rgba(255,255,255,0.05) 0 12px, transparent 12px 24px)";

const AnchorMark = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    <circle cx="12" cy="5" r="2.2" />
    <path d="M12 7.2V21M8 11h8M4 14c0 4 3.5 7 8 7s8-3 8-7M4 14l-1.5 2M20 14l1.5 2" />
  </svg>
);

const Compass = ({ className = "", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} style={style} aria-hidden>
    <circle cx="50" cy="50" r="44" />
    <circle cx="50" cy="50" r="34" strokeDasharray="2 4" />
    <path d="M50 6v14M50 80v14M6 50h14M80 50h14" />
    <path d="M50 22l7 28-7 28-7-28z" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

const Wave = ({ fill, className = "" }: { fill: string; className?: string }) => (
  <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={`block h-8 w-full @2xl:h-14 ${className}`} aria-hidden>
    <path d="M0 40c120 36 240 36 360 8s240-44 360-24 240 52 360 40 240-44 360-28V80H0z" fill={fill} />
  </svg>
);

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `linear-gradient(135deg, ${tint(color, 22)}, ${tint(color, 6)})` }}
  >
    <ImageIcon className="size-7" style={{ color: shade(color, 60) }} strokeWidth={1.5} />
  </div>
);

const Rope = ({ color }: { color: string }) => <div className="h-0 w-full border-t-2 border-dashed" style={{ borderColor: tint(color, 45) }} />;

const Ribbon = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span
    className={`inline-flex max-w-full items-center gap-1.5 rounded-sm px-3 py-1 text-[0.6875rem] font-bold tracking-[0.16em] text-white uppercase ${className}`}
    style={{ backgroundColor: SIGNAL }}
  >
    <span className="truncate">{children}</span>
  </span>
);

const ActionButton = ({
  interactive,
  children,
  className = "",
  style,
}: {
  interactive: boolean;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) => {
  const classes = `inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-bold tracking-wide ${className}`;
  const content = (
    <>
      <span className="wrap-break-word">{children}</span>
      <ArrowRight className="size-4 shrink-0" />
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
  label,
  title,
  subtitle,
  primary,
  className = "",
  children,
}: {
  id: string;
  label: string;
  title: string;
  subtitle?: string;
  primary: string;
  className?: string;
  children?: React.ReactNode;
}) => (
  <section id={id} className={className}>
    <div className={`${WRAP} ${PAD} py-14 @3xl:py-20`}>
      <div className="flex flex-col items-center text-center">
        <Ribbon>{label}</Ribbon>
        <h2 className="mt-4 max-w-3xl text-3xl leading-tight font-bold wrap-break-word @2xl:text-5xl" style={{ color: NAVY }}>
          {title}
        </h2>
        {subtitle && <p className="mt-3 max-w-2xl text-base leading-relaxed wrap-break-word text-slate-700 @2xl:text-lg">{subtitle}</p>}
        <div className="mt-6 flex w-full max-w-sm items-center gap-3" style={{ color: primary }}>
          <div className="min-w-0 flex-1">
            <Rope color={primary} />
          </div>
          <AnchorMark className="size-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <Rope color={primary} />
          </div>
        </div>
      </div>
      {children && <div className="mt-10 @2xl:mt-14">{children}</div>}
    </div>
  </section>
);

const CardHeader = ({ children, primary }: { children: React.ReactNode; primary: string }) => (
  <div
    className="px-4 py-2.5 text-sm font-bold tracking-wide text-white"
    style={{ backgroundColor: NAVY, backgroundImage: STRIPES, borderBottom: `3px solid ${primary}` }}
  >
    {children}
  </div>
);

export const HarborTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, admissions, faq, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const admissionsTone = eventList.length > 0 ? "" : "bg-slate-50";
  const primary = theme.primaryColor || "#1d6fa5";
  const name = schoolIdentity.name || "Your School";
  const accentDeep = shade(primary, 70);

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

  const heroStyle = { backgroundColor: NAVY, backgroundImage: STRIPES };

  return (
    <div className={`${nunito.className} w-full bg-white text-slate-800 antialiased`}>
      {/* Navbar */}
      <header className="border-b-4 bg-white" style={{ borderColor: primary }}>
        <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-3 @3xl:py-4`}>
          <div className="flex min-w-0 items-center gap-3">
            {schoolIdentity.logoUrl ? (
              <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 rounded-md object-cover" />
            ) : (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md text-white" style={{ backgroundColor: NAVY }}>
                <Anchor className="size-5" />
              </span>
            )}
            <span className={`${josefin.className} truncate text-lg font-bold @2xl:text-xl`} style={{ color: NAVY }}>
              {name}
            </span>
          </div>
          <nav className="hidden items-center gap-4 text-sm font-semibold @4xl:flex @6xl:gap-6" style={{ color: NAVY }}>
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
            <ActionButton interactive={interactive} className="text-white" style={{ backgroundColor: NAVY }}>
              {hero.buttonText || "Parent login"}
            </ActionButton>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative overflow-hidden" style={heroStyle}>
            {hero.backgroundImageUrl && <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />}
            <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(180deg, ${NAVY}e6, ${NAVY}b3), ${STRIPES}` }} />
            <Compass className="absolute -top-8 -right-8 size-48 text-white opacity-15 @2xl:size-80" />
            <div className={`${WRAP} ${PAD} relative pt-16 pb-24 text-center @2xl:pt-24 @2xl:pb-36`}>
              <Ribbon>{schoolIdentity.motto || "Set sail for success"}</Ribbon>
              <h1
                className={`${josefin.className} mx-auto mt-6 max-w-4xl text-4xl leading-[1.05] font-bold wrap-break-word text-white @2xl:text-7xl`}
              >
                {hero.headline || "Welcome to our school"}
              </h1>
              {hero.subtitle && (
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed wrap-break-word text-white/90 @2xl:text-xl">{hero.subtitle}</p>
              )}
              {hero.buttonText && (
                <div className="mt-8">
                  <ActionButton interactive={interactive} className="px-7 py-3.5 text-white shadow-lg" style={{ backgroundColor: SIGNAL }}>
                    {hero.buttonText}
                  </ActionButton>
                </div>
              )}
            </div>
            <Wave fill="#ffffff" className="absolute bottom-0 left-0" />
          </section>
        ) : (
          <section className="relative overflow-hidden" style={heroStyle}>
            <Compass className="absolute -bottom-10 -left-10 size-48 text-white opacity-10 @2xl:size-80" />
            <div
              className={`${WRAP} ${PAD} relative grid grid-cols-1 items-center gap-10 pt-12 pb-24 @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @3xl:gap-14 @3xl:pt-20 @3xl:pb-32`}
            >
              <div className="min-w-0">
                <Ribbon>{schoolIdentity.motto || "Set sail for success"}</Ribbon>
                <h1 className={`${josefin.className} mt-5 text-4xl leading-[1.05] font-bold wrap-break-word text-white @2xl:text-6xl`}>
                  {hero.headline || "Welcome to our school"}
                </h1>
                {hero.subtitle && (
                  <p className="mt-5 max-w-xl text-base leading-relaxed wrap-break-word text-white/90 @2xl:text-lg">{hero.subtitle}</p>
                )}
                {hero.buttonText && (
                  <div className="mt-8">
                    <ActionButton interactive={interactive} className="px-7 py-3.5 text-white shadow-lg" style={{ backgroundColor: SIGNAL }}>
                      {hero.buttonText}
                    </ActionButton>
                  </div>
                )}
              </div>
              <div
                className="min-w-0 rounded-lg border-4 border-white p-0 shadow-2xl"
                style={{ outline: `3px dashed ${tint(primary, 60)}`, outlineOffset: "6px" }}
              >
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="aspect-4/3 w-full rounded-sm object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full rounded-sm" />
                )}
              </div>
            </div>
            <Wave fill="#ffffff" className="absolute bottom-0 left-0" />
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <Section id="about" label="Ship's log" title={about.title || "About Us"} primary={primary}>
          {about.text && (
            <p className="mx-auto max-w-3xl text-center text-base leading-relaxed wrap-break-word text-slate-700 @2xl:text-lg">{about.text}</p>
          )}
          {about.stats.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 gap-4 @3xl:grid-cols-4">
              {about.stats.map(stat => (
                <div key={stat.id} className="min-w-0 overflow-hidden rounded-lg border border-slate-200 text-center shadow-sm">
                  <div className="h-1.5" style={{ backgroundColor: primary }} />
                  <div className="px-3 py-6" style={{ backgroundColor: tint(primary, 7) }}>
                    <dd className={`${josefin.className} text-4xl font-bold wrap-break-word tabular-nums @2xl:text-5xl`} style={{ color: NAVY }}>
                      {stat.value || "0"}
                    </dd>
                    <dt className="mt-1 text-sm font-semibold wrap-break-word text-slate-700">{stat.label || "Label"}</dt>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section id="team" label="The crew" title={team.title || "Meet Our Team"} subtitle={team.subtitle} primary={primary} className="bg-slate-50">
          <div className="grid grid-cols-1 gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
            {members.map(member => (
              <article key={member.id} className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                <CardHeader primary={primary}>
                  <span className="block truncate">{member.role || "Crew"}</span>
                </CardHeader>
                <div className="flex items-start gap-4 p-5">
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="size-20 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div
                      className={`${josefin.className} flex size-20 shrink-0 items-center justify-center rounded-lg text-2xl font-bold`}
                      style={{ backgroundColor: tint(primary, 14), color: NAVY }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className={`${josefin.className} text-lg font-bold wrap-break-word`} style={{ color: NAVY }}>
                      {member.name || "Team Member"}
                    </h3>
                    {member.bio && <p className="mt-1.5 line-clamp-4 text-sm leading-relaxed wrap-break-word text-slate-700">{member.bio}</p>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <Section id="gallery" label="Snapshots" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} primary={primary}>
          <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-3 @3xl:gap-5">
            {gallery.images.map(image => (
              <figure key={image.id} className="min-w-0 overflow-hidden rounded-lg border-4 border-white bg-white shadow-md ring-1 ring-slate-200">
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="aspect-4/3 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full" />
                )}
                {image.title && (
                  <figcaption className="px-3 py-2 text-sm font-semibold wrap-break-word" style={{ color: NAVY }}>
                    {image.title}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" style={{ backgroundColor: NAVY, backgroundImage: STRIPES }}>
          <div className={`${WRAP} ${PAD} py-14 @3xl:py-20`}>
            <div className="flex flex-col items-center text-center">
              <Ribbon>Parent voices</Ribbon>
              <h2 className="mt-4 max-w-3xl text-3xl leading-tight font-bold wrap-break-word text-white @2xl:text-5xl">
                {testimonials.title || "What Parents Say"}
              </h2>
              {testimonials.subtitle && (
                <p className="mt-3 max-w-2xl text-base leading-relaxed wrap-break-word text-white/85 @2xl:text-lg">{testimonials.subtitle}</p>
              )}
            </div>
            <div className="mt-10 grid grid-cols-1 gap-6 @2xl:grid-cols-2 @4xl:grid-cols-3">
              {quotes.map(item => (
                <figure
                  key={item.id}
                  className="flex min-w-0 flex-col rounded-lg bg-white p-6 shadow-lg"
                  style={{ borderTop: `5px solid ${primary}` }}
                >
                  <blockquote className="flex-1 text-base leading-relaxed wrap-break-word text-slate-800">&ldquo;{item.quote}&rdquo;</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t-2 border-dashed border-slate-200 pt-4">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span
                        className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                        style={{ backgroundColor: tint(primary, 16), color: NAVY }}
                      >
                        {initials(item.author)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-bold wrap-break-word" style={{ color: NAVY }}>
                        {item.author || "Parent"}
                      </span>
                      {item.role && <span className="block text-xs wrap-break-word text-slate-600">{item.role}</span>}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && (
        <Section id="news" label="Dispatches" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} primary={primary}>
          <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-2 @4xl:grid-cols-3">
            {news.items.map(item => (
              <article key={item.id} className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="aspect-16/10 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-16/10 w-full" />
                )}
                <div className="p-5">
                  {item.date && <Ribbon className="mb-3">{item.date}</Ribbon>}
                  <h3 className={`${josefin.className} text-lg leading-snug font-bold wrap-break-word @2xl:text-xl`} style={{ color: NAVY }}>
                    {item.title || "News Item"}
                  </h3>
                  {item.body && <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word text-slate-700">{item.body}</p>}
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <Section
          id="events"
          label="Port calendar"
          title={events.title || "Upcoming Events"}
          subtitle={events.subtitle}
          primary={primary}
          className="bg-slate-50"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 @3xl:grid-cols-2">
            {eventList.map((item, i) => {
              const date = eventDate(item.date);
              return (
                <article
                  key={item.id}
                  className={`flex min-w-0 gap-4 overflow-hidden rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${
                    eventList.length % 2 === 1 && i === eventList.length - 1 ? "@3xl:col-span-2 @3xl:mx-auto @3xl:w-1/2" : ""
                  }`}
                  style={{ borderLeft: `5px solid ${primary}` }}
                >
                  {(date.day || date.long) && (
                    <div
                      className="flex w-18 shrink-0 flex-col items-center justify-center self-start rounded-md px-1 py-2 text-center text-white"
                      style={{ backgroundColor: NAVY, backgroundImage: STRIPES }}
                    >
                      {date.day ? (
                        <>
                          <span className={`${josefin.className} text-3xl leading-none font-bold tabular-nums`}>{date.day}</span>
                          <span className="mt-1 text-xs font-bold tracking-wider uppercase">{date.month}</span>
                          <span className="text-[0.6875rem] text-white/85 tabular-nums">{date.year}</span>
                        </>
                      ) : (
                        <span className="text-xs leading-snug font-bold wrap-break-word">{date.long}</span>
                      )}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className={`${josefin.className} text-lg leading-snug font-bold wrap-break-word @2xl:text-xl`} style={{ color: NAVY }}>
                      {item.title}
                    </h3>
                    {(item.time || item.location) && (
                      <div className="mt-2 flex flex-col gap-1 text-sm text-slate-700">
                        {item.time && (
                          <span className="flex min-w-0 items-start gap-2">
                            <Clock className="mt-0.5 size-4 shrink-0" style={{ color: accentDeep }} />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-start gap-2">
                            <MapPin className="mt-0.5 size-4 shrink-0" style={{ color: accentDeep }} />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-slate-700">{item.description}</p>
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
        <Section
          id="admissions"
          label="Come aboard"
          title={admissions.title || "Admissions"}
          subtitle={admissions.description}
          primary={primary}
          className={admissionsTone}
        >
          <div className="grid grid-cols-1 items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            {requirements.length > 0 && (
              <div className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                <CardHeader primary={primary}>Boarding checklist</CardHeader>
                <ol className="p-5">
                  {requirements.map((req, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 border-b-2 border-dashed border-slate-200 py-3 text-sm last:border-b-0 @2xl:text-base"
                    >
                      <span
                        className="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: accentDeep }}
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0 wrap-break-word">{req}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {classRows.length > 0 && (
              <div className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                <CardHeader primary={primary}>Classes open</CardHeader>
                <table className="w-full table-fixed text-left text-sm @2xl:text-base">
                  <thead>
                    <tr className="text-xs tracking-wider uppercase" style={{ backgroundColor: tint(primary, 10), color: NAVY }}>
                      <th className="w-[42%] px-4 py-2.5 font-bold">Class</th>
                      <th className="px-2 py-2.5 font-bold">Ages</th>
                      <th className="w-[24%] px-4 py-2.5 text-right font-bold">Places</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classRows.map(row => (
                      <tr key={row.id} className="border-t border-slate-200">
                        <td className="px-4 py-3 align-top font-bold wrap-break-word" style={{ color: NAVY }}>
                          {row.name || "Class"}
                        </td>
                        <td className="px-2 py-3 align-top wrap-break-word text-slate-700">{row.ageRange || "-"}</td>
                        <td className="px-4 py-3 text-right align-top tabular-nums">{row.spots || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {admissions.buttonText && (
            <div className="mt-10 text-center">
              <ActionButton interactive={interactive} className="px-7 py-3.5 text-white shadow-md" style={{ backgroundColor: NAVY }}>
                {admissions.buttonText}
              </ActionButton>
            </div>
          )}
        </Section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <Section
          id="faq"
          label="Ask the captain"
          title={faq.title || "Frequently Asked Questions"}
          subtitle={faq.subtitle}
          primary={primary}
          className={admissionsTone ? "" : "bg-slate-50"}
        >
          <div className="mx-auto max-w-3xl space-y-3">
            {faqList.map((item, i) => (
              <details key={item.id} open={i === 0} className="group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                <summary
                  className={`${josefin.className} flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 text-base font-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current @2xl:text-lg [&::-webkit-details-marker]:hidden`}
                  style={{ color: NAVY }}
                >
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <ChevronDown className="mt-1 size-5 shrink-0 transition-transform group-open:rotate-180" style={{ color: accentDeep }} />
                </summary>
                {item.answer && (
                  <p className="border-t-2 border-dashed border-slate-200 px-5 py-4 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-slate-700 @2xl:text-base">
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
        <Section id="contact" label="Send a signal" title={contact.title || "Contact Us"} primary={primary}>
          {contactItems.length > 0 && (
            <dl className="grid grid-cols-1 gap-4 @xl:grid-cols-2">
              {contactItems.map(item => (
                <div
                  key={item.label}
                  className="flex min-w-0 items-start gap-4 rounded-lg border border-slate-200 p-5 shadow-sm"
                  style={{ borderLeft: `5px solid ${primary}` }}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: NAVY }}>
                    <item.icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-bold tracking-wider text-slate-600 uppercase">{item.label}</dt>
                    <dd className="mt-1 text-base wrap-break-word @2xl:text-lg" style={{ color: NAVY }}>
                      {item.body}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer style={{ backgroundColor: NAVY, backgroundImage: STRIPES }}>
          <Wave fill="#ffffff" className="-scale-y-100" />
          <div className={`${WRAP} ${PAD} flex flex-col items-center gap-3 pt-4 pb-8 text-center`}>
            <AnchorMark className="size-7 text-white" />
            <div className={`${josefin.className} text-lg font-bold wrap-break-word text-white`}>{name}</div>
            <div className="w-full max-w-xs border-t-2 border-dashed border-white/30" />
            <div className="text-xs wrap-break-word text-white/80 @2xl:text-sm">
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
