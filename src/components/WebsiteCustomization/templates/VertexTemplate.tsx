"use client";

/* eslint-disable @next/next/no-img-element */
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  ImageIcon,
  LucideIcon,
  Mail,
  MapPin,
  Phone,
  Quote,
  Users,
} from "lucide-react";
import { DM_Sans } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });

const ACCENT = "#f59e0b";
const ACCENT_INK = "#1c1917";
const WRAP = "mx-auto w-full max-w-360";
const PAD = "px-5 @3xl:px-12";
const STAT_ICONS: LucideIcon[] = [GraduationCap, Users, Award, BookOpen];

// Angled edges. The cut is a fixed length so the slant looks the same at every width.
const SLANT_BOTH = "polygon(0 2.5rem, 100% 0, 100% calc(100% - 2.5rem), 0 100%)";
const SLANT_TOP = "polygon(0 2.5rem, 100% 0, 100% 100%, 0 100%)";
const SLANT_BOTTOM = "polygon(0 0, 100% 0, 100% 100%, 0 calc(100% - 3rem))";
const SLANT_IMAGE = "polygon(0 0, 100% 0, 100% calc(100% - 2rem), 0 100%)";

const Placeholder = ({ color, className = "", style }: { color: string; className?: string; style?: React.CSSProperties }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `linear-gradient(135deg, ${tint(color, 14)}, ${tint(color, 32)})`, ...style }}
  >
    <ImageIcon className="size-7" style={{ color: shade(color, 60) }} strokeWidth={1.5} />
  </div>
);

// The warm call-to-action. Renders a real link only on the public site.
const Cta = ({ interactive, children, className = "" }: { interactive: boolean; children: React.ReactNode; className?: string }) => {
  const classes = `inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-bold shadow-lg shadow-black/10 ${className}`;
  const style = { backgroundColor: ACCENT, color: ACCENT_INK };
  const content = (
    <>
      <span className="min-w-0 truncate">{children}</span>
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

const IconTile = ({ icon: Icon, primary, className = "" }: { icon: LucideIcon; primary: string; className?: string }) => (
  <span
    className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${className}`}
    style={{ backgroundColor: tint(primary, 14), color: shade(primary, 70) }}
  >
    <Icon className="size-5" />
  </span>
);

const SectionHead = ({ title, subtitle, dark = false, primary }: { title: string; subtitle?: string; dark?: boolean; primary: string }) => (
  <div className="mb-10 max-w-2xl @2xl:mb-14">
    <span className="mb-4 block h-1.5 w-14 -skew-x-[20deg] rounded-xs" style={{ backgroundColor: dark ? ACCENT : primary }} />
    <h2 className={`text-3xl leading-tight font-extrabold tracking-tight wrap-break-word @2xl:text-5xl ${dark ? "text-white" : "text-zinc-900"}`}>
      {title}
    </h2>
    {subtitle && (
      <p className={`mt-4 text-base leading-relaxed wrap-break-word @2xl:text-lg ${dark ? "text-white/80" : "text-zinc-600"}`}>{subtitle}</p>
    )}
  </div>
);

const Section = ({
  id,
  background,
  clipPath,
  className = "",
  children,
}: {
  id: string;
  background?: string;
  clipPath?: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <section id={id} className={`relative ${className}`} style={{ background, clipPath }}>
    <div className={`${WRAP} ${PAD}`}>{children}</div>
  </section>
);

export const VertexTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const dark = shade(primary, 60);
  const darker = shade(primary, 42);
  const name = schoolIdentity.name || "Your School";
  const motto = schoolIdentity.motto || "Excellence in every classroom";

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
  const stats = about.visible ? about.stats : [];

  const contactItems = [
    contact.address && { label: "Address", icon: MapPin, body: <>{contact.address}</> },
    phones.length > 0 && { label: "Telephone", icon: Phone, body: phones.map(p => <div key={p.id}>{p.value}</div>) },
    contact.email && { label: "Email", icon: Mail, body: <>{contact.email}</> },
    hours.length > 0 && { label: "Office hours", icon: Clock, body: hours.map(h => <div key={h.id}>{h.value}</div>) },
  ].filter(Boolean) as { label: string; icon: LucideIcon; body: React.ReactNode }[];

  const heroCopy = (
    <>
      <span
        className="inline-block max-w-full -skew-x-12 truncate px-4 py-1.5 text-xs font-bold tracking-widest uppercase"
        style={{ backgroundColor: ACCENT, color: ACCENT_INK }}
      >
        {motto}
      </span>
      <h1 className="mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight wrap-break-word text-white @2xl:text-6xl @4xl:text-7xl">
        {hero.headline || "Welcome to our school"}
      </h1>
      {hero.subtitle && <p className="mt-5 max-w-xl text-base leading-relaxed wrap-break-word text-white/85 @2xl:text-xl">{hero.subtitle}</p>}
      {hero.buttonText && (
        <div className="mt-8">
          <Cta interactive={interactive} className="max-w-full @2xl:px-8 @2xl:py-4 @2xl:text-base">
            {hero.buttonText}
          </Cta>
        </div>
      )}
    </>
  );

  return (
    <div className={`${dmSans.className} w-full overflow-x-clip bg-white text-zinc-900 antialiased`}>
      {/* Announcement strip + navbar */}
      <div className="sticky top-0 z-30 shadow-md">
        <div className="px-5 py-1.5 text-center text-xs font-medium tracking-wide text-white" style={{ backgroundColor: darker }}>
          <span className="block truncate">{motto}</span>
        </div>
        <header className="bg-white">
          <div className={`${WRAP} ${PAD} flex items-center justify-between gap-4 py-3`}>
            <div className="flex min-w-0 items-center gap-3">
              {schoolIdentity.logoUrl ? (
                <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 rounded-md object-cover" />
              ) : (
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-md text-lg font-extrabold text-white"
                  style={{ backgroundColor: dark }}
                >
                  {name.charAt(0)}
                </span>
              )}
              <span className="truncate text-base font-extrabold tracking-tight @2xl:text-lg">{name}</span>
            </div>
            <nav className="hidden items-center gap-5 text-sm font-semibold text-zinc-700 @4xl:flex">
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
              <Cta interactive={interactive} className="py-2.5">
                {hero.buttonText || "Parent login"}
              </Cta>
            </div>
          </div>
        </header>
      </div>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative" style={{ backgroundColor: dark, clipPath: SLANT_BOTTOM }}>
            {hero.backgroundImageUrl && <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: hero.backgroundImageUrl
                  ? `linear-gradient(105deg, ${dark} 30%, color-mix(in srgb, ${dark} 60%, transparent) 100%)`
                  : `linear-gradient(135deg, ${dark}, ${primary})`,
              }}
            />
            <div className={`${WRAP} ${PAD} relative min-w-0 pt-16 pb-28 @2xl:pt-24 @2xl:pb-40`}>
              <div className="max-w-3xl">{heroCopy}</div>
            </div>
          </section>
        ) : (
          <section className="relative" style={{ backgroundImage: `linear-gradient(135deg, ${dark}, ${darker})`, clipPath: SLANT_BOTTOM }}>
            <div
              className={`${WRAP} ${PAD} grid grid-cols-1 items-center gap-10 pt-14 pb-28 @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @3xl:gap-6 @3xl:pt-20 @3xl:pb-36`}
            >
              <div className="min-w-0">{heroCopy}</div>
              <div className="min-w-0">
                {hero.backgroundImageUrl ? (
                  <img
                    src={hero.backgroundImageUrl}
                    alt="hero"
                    className="aspect-4/3 w-full object-cover @3xl:aspect-4/5"
                    style={{ clipPath: SLANT_IMAGE }}
                  />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full @3xl:aspect-4/5" style={{ clipPath: SLANT_IMAGE }} />
                )}
              </div>
            </div>
          </section>
        ))}

      {/* Stat band overlapping the hero */}
      {stats.length > 0 && (
        <div className={`${WRAP} ${PAD} relative z-10 ${hero.visible ? "-mt-16 @2xl:-mt-24" : "mt-8"}`}>
          <dl
            className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-zinc-200 shadow-2xl shadow-black/15 @4xl:grid-cols-4"
            style={{ borderBottom: `4px solid ${ACCENT}` }}
          >
            {stats.map((stat, i) => (
              <div key={stat.id} className="flex min-w-0 items-center gap-3 bg-white p-4 @2xl:p-6">
                <IconTile icon={STAT_ICONS[i % STAT_ICONS.length]} primary={primary} className="hidden @4xl:flex" />
                <div className="min-w-0">
                  <dd
                    className="text-2xl leading-none font-extrabold tracking-tight whitespace-nowrap tabular-nums @2xl:text-4xl"
                    style={{ color: shade(primary, 75) }}
                  >
                    {stat.value || "0"}
                  </dd>
                  <dt className="mt-1.5 text-xs font-medium wrap-break-word text-zinc-600 @2xl:text-sm">{stat.label || "Label"}</dt>
                </div>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* About */}
      {about.visible && (
        <Section id="about" className="py-16 @3xl:py-24">
          <SectionHead title={about.title || "About Us"} primary={primary} />
          {about.text && (
            <p className="max-w-3xl text-base leading-relaxed wrap-break-word text-zinc-700 @2xl:text-xl @2xl:leading-relaxed">{about.text}</p>
          )}
        </Section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <Section id="team" background={tint(primary, 7)} clipPath={SLANT_BOTH} className="py-24 @3xl:py-32">
          <SectionHead title={team.title || "Meet Our Team"} subtitle={team.subtitle} primary={primary} />
          <ul className="grid grid-cols-1 gap-6 @md:grid-cols-[repeat(2,minmax(0,1fr))] @3xl:grid-cols-[repeat(3,minmax(0,1fr))]">
            {members.map(member => (
              <li key={member.id} className="min-w-0 overflow-hidden rounded-xl bg-white shadow-md shadow-black/5">
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="aspect-4/3 w-full object-cover" style={{ clipPath: SLANT_IMAGE }} />
                ) : (
                  <div
                    className="flex aspect-4/3 w-full items-center justify-center text-5xl font-extrabold"
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${tint(primary, 16)}, ${tint(primary, 34)})`,
                      color: shade(primary, 60),
                      clipPath: SLANT_IMAGE,
                    }}
                  >
                    {initials(member.name)}
                  </div>
                )}
                <div className="min-w-0 p-5">
                  <div className="text-lg font-bold wrap-break-word">{member.name || "Team Member"}</div>
                  {member.role && (
                    <div className="mt-1 text-xs font-bold tracking-wider wrap-break-word uppercase" style={{ color: shade(primary, 70) }}>
                      {member.role}
                    </div>
                  )}
                  {member.bio && <p className="mt-3 line-clamp-4 text-sm leading-relaxed wrap-break-word text-zinc-600">{member.bio}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <Section id="gallery" className="py-16 @3xl:py-24">
          <SectionHead title={gallery.title || "Gallery"} subtitle={gallery.subtitle} primary={primary} />
          <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 @3xl:grid-cols-[repeat(3,minmax(0,1fr))] @3xl:gap-5">
            {gallery.images.map(image => (
              <figure key={image.id} className="min-w-0">
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="aspect-4/3 w-full rounded-lg object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full rounded-lg" />
                )}
                {image.title && (
                  <figcaption className="mt-2 border-l-4 pl-3 text-sm font-semibold wrap-break-word text-zinc-700" style={{ borderColor: ACCENT }}>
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
        <Section id="testimonials" background={`linear-gradient(135deg, ${dark}, ${darker})`} clipPath={SLANT_BOTH} className="py-24 @3xl:py-32">
          <SectionHead title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} dark primary={primary} />
          <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[repeat(2,minmax(0,1fr))]">
            {quotes.map(item => (
              <figure key={item.id} className="flex min-w-0 flex-col rounded-xl bg-white p-6 text-zinc-900 shadow-xl shadow-black/20 @2xl:p-8">
                <Quote className="size-8" style={{ color: ACCENT }} fill={ACCENT} />
                <blockquote className="mt-4 flex-1 text-base leading-relaxed font-medium wrap-break-word @2xl:text-lg">{item.quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-zinc-200 pt-4">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                      style={{ backgroundColor: tint(primary, 16), color: shade(primary, 70) }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-bold wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && <span className="block text-xs wrap-break-word text-zinc-600">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* News */}
      {news.visible && (
        <Section id="news" className="py-16 @3xl:py-24">
          <SectionHead title={news.title || "Latest News & Updates"} subtitle={news.subtitle} primary={primary} />
          <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-[repeat(2,minmax(0,1fr))] @4xl:grid-cols-[repeat(3,minmax(0,1fr))]">
            {news.items.map(item => (
              <article key={item.id} className="min-w-0 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="aspect-16/10 w-full object-cover" style={{ clipPath: SLANT_IMAGE }} />
                ) : (
                  <Placeholder color={primary} className="aspect-16/10 w-full" style={{ clipPath: SLANT_IMAGE }} />
                )}
                <div className="min-w-0 p-5">
                  {item.date && (
                    <span
                      className="inline-block max-w-full truncate rounded-sm px-2 py-0.5 text-xs font-bold"
                      style={{ backgroundColor: ACCENT, color: ACCENT_INK }}
                    >
                      {item.date}
                    </span>
                  )}
                  <h3 className="mt-3 text-lg leading-snug font-bold wrap-break-word">{item.title || "News Item"}</h3>
                  {item.body && <p className="mt-2 line-clamp-3 text-sm leading-relaxed wrap-break-word text-zinc-600">{item.body}</p>}
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <Section id="events" background={`linear-gradient(135deg, ${dark}, ${darker})`} clipPath={SLANT_BOTH} className="py-24 @3xl:py-32">
          <SectionHead title={events.title || "Upcoming Events"} subtitle={events.subtitle} dark primary={primary} />
          <ul className="grid grid-cols-1 gap-6 @2xl:grid-cols-[repeat(2,minmax(0,1fr))]">
            {eventList.map((item, i) => {
              const date = eventDate(item.date);
              return (
                <li
                  key={item.id}
                  className={`flex min-w-0 items-start gap-4 rounded-xl bg-white p-5 text-zinc-900 shadow-xl shadow-black/20 @2xl:gap-5 @2xl:p-6 ${
                    eventList.length % 2 === 1 && i === eventList.length - 1 ? "@2xl:col-span-2" : ""
                  }`}
                >
                  {date.day ? (
                    <div
                      className="flex w-16 shrink-0 flex-col items-center rounded-lg py-2.5 @2xl:w-20 @2xl:py-3"
                      style={{ backgroundColor: ACCENT, color: ACCENT_INK }}
                    >
                      <span className="text-3xl leading-none font-extrabold tabular-nums @2xl:text-4xl">{date.day}</span>
                      <span className="mt-1 text-xs font-bold tracking-wider uppercase">{date.month}</span>
                    </div>
                  ) : (
                    date.long && (
                      <span
                        className="max-w-28 shrink-0 rounded-md px-2.5 py-1.5 text-xs font-bold wrap-break-word"
                        style={{ backgroundColor: ACCENT, color: ACCENT_INK }}
                      >
                        {date.long}
                      </span>
                    )
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg leading-snug font-bold wrap-break-word @2xl:text-xl">{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-zinc-700">
                        {item.time && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Clock className="size-4 shrink-0" style={{ color: shade(primary, 70) }} />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-4 shrink-0" style={{ color: shade(primary, 70) }} />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:text-base">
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
        <Section id="admissions" background={tint(primary, 7)} clipPath={SLANT_BOTH} className="py-24 @3xl:py-32">
          <SectionHead title={admissions.title || "Admissions"} subtitle={admissions.description} primary={primary} />
          <div className="grid grid-cols-1 gap-8 @3xl:grid-cols-[repeat(2,minmax(0,1fr))]">
            {requirements.length > 0 && (
              <div className="min-w-0 rounded-xl bg-white p-6 shadow-md shadow-black/5 @2xl:p-8">
                <h3 className="text-lg font-extrabold">Requirements</h3>
                <ul className="mt-4 space-y-3">
                  {requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm wrap-break-word text-zinc-700 @2xl:text-base">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0" style={{ color: shade(primary, 70) }} />
                      <span className="min-w-0">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {classRows.length > 0 && (
              <div className="grid min-w-0 grid-cols-1 content-start gap-3 @md:grid-cols-[repeat(2,minmax(0,1fr))] @3xl:grid-cols-1">
                {classRows.map(row => (
                  <div key={row.id} className="flex min-w-0 items-center gap-4 rounded-xl bg-white p-4 shadow-md shadow-black/5">
                    <IconTile icon={GraduationCap} primary={primary} />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold wrap-break-word">{row.name || "Class"}</div>
                      {row.ageRange && <div className="text-sm wrap-break-word text-zinc-600">Ages {row.ageRange}</div>}
                    </div>
                    {row.spots && (
                      <span className="shrink-0 rounded-md px-2.5 py-1 text-xs font-bold" style={{ backgroundColor: ACCENT, color: ACCENT_INK }}>
                        {row.spots} places
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {admissions.buttonText && (
            <div className="mt-10">
              <Cta interactive={interactive} className="max-w-full @2xl:px-8 @2xl:py-4">
                {admissions.buttonText}
              </Cta>
            </div>
          )}
        </Section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <Section id="faq" className="py-16 @3xl:py-24">
          <SectionHead title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} primary={primary} />
          <div className="max-w-4xl space-y-3">
            {faqList.map((item, i) => (
              <details
                key={item.id}
                open={i === 0}
                className="group min-w-0 overflow-hidden rounded-xl border border-l-4 border-zinc-200 border-l-transparent bg-white shadow-sm open:border-l-amber-500"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-base font-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900 focus-visible:outline-solid @2xl:text-lg [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <ChevronDown className="size-5 shrink-0 text-zinc-700 transition-transform group-open:rotate-180" />
                </summary>
                {item.answer && (
                  <p className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:text-base">{item.answer}</p>
                )}
              </details>
            ))}
          </div>
        </Section>
      )}

      {/* Contact */}
      {contact.visible && (
        <Section id="contact" className="py-16 @3xl:py-24">
          <SectionHead title={contact.title || "Contact Us"} primary={primary} />
          {contactItems.length > 0 && (
            <dl className="grid grid-cols-1 gap-4 @xl:grid-cols-[repeat(2,minmax(0,1fr))] @4xl:grid-cols-[repeat(4,minmax(0,1fr))]">
              {contactItems.map(item => (
                <div key={item.label} className="min-w-0 rounded-xl border border-zinc-200 p-5">
                  <IconTile icon={item.icon} primary={primary} />
                  <dt className="mt-4 text-xs font-bold tracking-wider text-zinc-600 uppercase">{item.label}</dt>
                  <dd className="mt-1.5 text-base leading-snug font-semibold wrap-break-word">{item.body}</dd>
                </div>
              ))}
            </dl>
          )}
        </Section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="px-5 pt-16 pb-8 text-white @3xl:px-12" style={{ backgroundColor: darker, clipPath: SLANT_TOP }}>
          <div className={`${WRAP} flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between`}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="h-6 w-1.5 shrink-0 -skew-x-12" style={{ backgroundColor: ACCENT }} />
              <span className="min-w-0 text-lg font-extrabold wrap-break-word">{name}</span>
            </div>
            <div className="min-w-0 text-sm wrap-break-word text-white/80">
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
