"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, Check, Clock, ImageIcon, Mail, MapPin, Minus, Phone, Plus } from "lucide-react";
import { Barlow_Condensed } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700", "800"], display: "swap" });

const INK = "#0b0b10";
const LIME = "#C6F432";

// Hero edge: a diagonal cut at the bottom, with a lime slash showing along it.
const CUT = "calc(100% - 3rem)";
const clip = (inset: string) => `polygon(0 0, 100% 0, 100% calc(100% - ${inset}), 0 calc(${CUT} - ${inset}))`;

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div
    className={`flex items-center justify-center ${className}`}
    style={{ backgroundImage: `repeating-linear-gradient(135deg, ${tint(color, 12)} 0 14px, ${tint(color, 18)} 14px 28px)` }}
  >
    <ImageIcon className="size-7" style={{ color: tint(color, 45) }} />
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
  const classes = `inline-flex -skew-x-6 items-center px-6 py-3 text-sm font-extrabold tracking-wider uppercase @2xl:px-8 @2xl:py-4 @2xl:text-lg ${className}`;
  const style = { backgroundColor: background, color };
  const content = (
    <span className="inline-flex skew-x-6 items-center gap-2">
      {children}
      <ArrowRight className="size-4 @2xl:size-5" />
    </span>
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

const Kicker = ({ children, bar, dark = false }: { children: React.ReactNode; bar: string; dark?: boolean }) => (
  <span
    className={`flex items-center gap-3 text-sm font-bold tracking-[0.22em] uppercase @2xl:text-base ${dark ? "text-white/80" : "text-zinc-600"}`}
  >
    <span className="block h-1.5 w-10 -skew-x-[20deg] @2xl:w-14" style={{ backgroundColor: bar }} />
    {children}
  </span>
);

const SectionHead = ({
  kicker,
  title,
  subtitle,
  bar,
  dark = false,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  bar: string;
  dark?: boolean;
}) => (
  <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
    <Kicker bar={bar} dark={dark}>
      {kicker}
    </Kicker>
    <h2 className="text-5xl leading-[0.9] font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-7xl">{title}</h2>
    {subtitle && <p className={`max-w-2xl text-lg font-medium @2xl:text-2xl ${dark ? "text-white/80" : "text-zinc-600"}`}>{subtitle}</p>}
  </div>
);

const ContactItem = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
  <div className="flex gap-4 border-t-4 bg-zinc-50 p-5 @2xl:p-6" style={{ borderColor: INK }}>
    <span className="flex size-11 shrink-0 items-center justify-center" style={{ backgroundColor: INK, color: LIME }}>
      {icon}
    </span>
    <div className="min-w-0">
      <div className="text-sm font-bold tracking-[0.2em] text-zinc-600 uppercase">{label}</div>
      <div className="mt-1 text-xl leading-snug font-semibold wrap-break-word @2xl:text-2xl">{children}</div>
    </div>
  </div>
);

export const SummitTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const dark = shade(primary, 30);
  const darker = shade(primary, 16);
  const soft = tint(primary, 8);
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

  const header = (
    <header className="flex items-center justify-between gap-3 px-5 py-4 text-white @3xl:px-12 @3xl:py-6">
      <div className="flex min-w-0 items-center gap-3">
        {schoolIdentity.logoUrl ? (
          <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 object-cover" />
        ) : (
          <div
            className="flex size-10 shrink-0 -skew-x-6 items-center justify-center text-2xl font-extrabold"
            style={{ backgroundColor: LIME, color: INK }}
          >
            <span className="skew-x-6">{name.charAt(0)}</span>
          </div>
        )}
        <span className="truncate text-xl font-extrabold tracking-wide uppercase @2xl:text-2xl">{name}</span>
      </div>
      <nav className="hidden items-center gap-5 text-base font-bold tracking-widest text-white/85 uppercase @4xl:flex">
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
        <Cta interactive={interactive} background={LIME} className="px-5! py-2.5! text-sm!">
          {hero.buttonText || "Apply Now"}
        </Cta>
      </div>
    </header>
  );

  const headline = hero.headline || "Welcome to our school";

  return (
    <div className={`${barlow.className} w-full bg-white text-lg`} style={{ color: INK }}>
      {/* Navbar + hero share one dark block with a diagonal cut */}
      {hero.visible ? (
        <div style={{ backgroundColor: LIME, clipPath: clip("0rem") }}>
          <div style={{ backgroundColor: dark, clipPath: clip("0.6rem") }} className="text-white">
            {header}
            {hero.layout === "full-image" ? (
              <section className="relative flex min-h-96 items-end overflow-hidden @2xl:min-h-160">
                {hero.backgroundImageUrl ? (
                  <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{ backgroundImage: `repeating-linear-gradient(135deg, ${dark} 0 24px, ${darker} 24px 48px)` }}
                  />
                )}
                <div
                  className="absolute inset-0"
                  style={{ backgroundImage: `linear-gradient(to top, ${darker}, color-mix(in srgb, ${darker} 45%, transparent))` }}
                />
                <div className="relative flex max-w-4xl flex-col items-start gap-5 px-5 pt-16 pb-24 @2xl:gap-7 @2xl:pb-40 @3xl:px-12">
                  <Kicker bar={LIME} dark>
                    {schoolIdentity.motto || "Train. Learn. Win."}
                  </Kicker>
                  <h1 className="text-6xl leading-[0.85] font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-9xl">{headline}</h1>
                  {hero.subtitle && <p className="max-w-xl text-lg leading-snug font-medium text-white/90 @2xl:text-2xl">{hero.subtitle}</p>}
                  {hero.buttonText && (
                    <Cta interactive={interactive} background={LIME} className="mt-1">
                      {hero.buttonText}
                    </Cta>
                  )}
                </div>
              </section>
            ) : (
              <section className="grid grid-cols-1 items-center gap-8 px-5 pt-6 pb-24 @2xl:gap-12 @2xl:pb-36 @3xl:grid-cols-[1.1fr_1fr] @3xl:px-12">
                <div className="flex flex-col items-start gap-5 @2xl:gap-7">
                  <Kicker bar={LIME} dark>
                    {schoolIdentity.motto || "Train. Learn. Win."}
                  </Kicker>
                  <h1 className="text-6xl leading-[0.85] font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-9xl">{headline}</h1>
                  {hero.subtitle && <p className="max-w-xl text-lg leading-snug font-medium text-white/90 @2xl:text-2xl">{hero.subtitle}</p>}
                  {hero.buttonText && (
                    <Cta interactive={interactive} background={LIME} className="mt-1">
                      {hero.buttonText}
                    </Cta>
                  )}
                </div>
                <div className="h-64 overflow-hidden @2xl:h-112" style={{ clipPath: "polygon(12% 0, 100% 0, 88% 100%, 0 100%)" }}>
                  {hero.backgroundImageUrl ? (
                    <img src={hero.backgroundImageUrl} alt="hero" className="size-full object-cover" />
                  ) : (
                    <Placeholder color={primary} className="size-full" />
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      ) : (
        <div style={{ backgroundColor: dark }}>{header}</div>
      )}

      {/* About */}
      {about.visible && (
        <section id="about" className="px-5 py-14 @3xl:px-12 @3xl:py-24">
          <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-[1fr_1.2fr] @2xl:gap-16">
            <div className="flex flex-col items-start gap-3">
              <Kicker bar={primary}>About us</Kicker>
              <h2 className="text-5xl leading-[0.9] font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-7xl">
                {about.title || "About Us"}
              </h2>
            </div>
            {about.text && (
              <p
                className="border-l-4 pl-5 text-xl leading-snug font-medium text-zinc-700 @2xl:text-3xl @2xl:leading-tight"
                style={{ borderColor: primary }}
              >
                {about.text}
              </p>
            )}
          </div>
        </section>
      )}
      {about.visible && about.stats.length > 0 && (
        <section className="px-5 py-12 text-white @3xl:px-12 @3xl:py-16" style={{ backgroundColor: INK }}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 @3xl:grid-cols-4">
            {about.stats.map(stat => (
              <div key={stat.id} className="min-w-0">
                <div
                  className="text-6xl leading-none font-extrabold whitespace-nowrap @2xl:text-8xl @4xl:text-9xl"
                  style={{ color: "transparent", WebkitTextStroke: `2px ${LIME}` }}
                >
                  {stat.value || "0"}
                </div>
                <div className="mt-2 flex items-center gap-2 text-base font-bold tracking-[0.18em] uppercase @2xl:text-lg">
                  <span className="block h-1 w-6 shrink-0" style={{ backgroundColor: LIME }} />
                  {stat.label || "Label"}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className="px-5 py-14 @3xl:px-12 @3xl:py-24">
          <SectionHead kicker="The coaches" title={team.title || "Meet Our Team"} subtitle={team.subtitle} bar={primary} />
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4 @2xl:gap-5">
            {members.map(member => (
              <div key={member.id} className="flex flex-col border-b-8 bg-zinc-50" style={{ borderColor: primary }}>
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="aspect-4/5 w-full object-cover" />
                ) : (
                  <div
                    className="flex aspect-4/5 w-full items-center justify-center text-6xl font-extrabold text-white"
                    style={{ backgroundColor: dark }}
                  >
                    <span style={{ color: LIME }}>{initials(member.name)}</span>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-3 @2xl:p-4">
                  <div className="text-xl leading-none font-extrabold tracking-wide wrap-break-word uppercase @2xl:text-3xl">
                    {member.name || "Team Member"}
                  </div>
                  {member.role && (
                    <div className="mt-1.5 text-sm font-bold tracking-widest text-zinc-600 uppercase @2xl:text-base">{member.role}</div>
                  )}
                  {member.bio && <p className="mt-2 line-clamp-3 text-base leading-snug text-zinc-700">{member.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery: dark, edge to edge */}
      {gallery.visible && (
        <section id="gallery" className="py-14 text-white @3xl:py-24" style={{ backgroundColor: INK }}>
          <div className="px-5 @3xl:px-12">
            <SectionHead kicker="Game day" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} bar={LIME} dark />
          </div>
          <div className="grid grid-cols-2 gap-0.5 @2xl:grid-cols-3 @4xl:grid-cols-4">
            {gallery.images.map(image => (
              <div key={image.id} className="relative aspect-4/3 overflow-hidden">
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="size-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="size-full" />
                )}
                {image.title && (
                  <span
                    className="absolute inset-x-0 bottom-0 truncate border-l-8 px-3 py-2 text-sm font-bold tracking-widest uppercase @2xl:text-base"
                    style={{ backgroundColor: "rgba(11,11,16,0.88)", borderColor: LIME }}
                  >
                    {image.title}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" className="px-5 py-14 @3xl:px-12 @3xl:py-24" style={{ backgroundColor: soft }}>
          <SectionHead kicker="Fan mail" title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} bar={primary} />
          <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-3 @2xl:gap-5">
            {quotes.map(item => (
              <figure key={item.id} className="flex flex-col border-t-8 bg-white p-6 @2xl:p-7" style={{ borderColor: INK }}>
                <span className="block h-1.5 w-12 -skew-x-[20deg]" style={{ backgroundColor: LIME }} />
                <blockquote className="mt-4 flex-1 text-2xl leading-tight font-semibold wrap-break-word @2xl:text-3xl">“{item.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-12 object-cover" />
                  ) : (
                    <span className="flex size-12 items-center justify-center text-xl font-extrabold" style={{ backgroundColor: INK, color: LIME }}>
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-lg font-extrabold tracking-wider uppercase">{item.author || "Parent"}</span>
                    {item.role && <span className="block text-base text-zinc-600">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && (
        <section id="news" className="px-5 py-14 @3xl:px-12 @3xl:py-24">
          <SectionHead kicker="Match report" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} bar={primary} />
          <div className="grid grid-cols-1 gap-8 @md:grid-cols-2 @2xl:grid-cols-3">
            {news.items.map(item => (
              <article key={item.id} className="flex flex-col">
                <div className="relative overflow-hidden">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-48 w-full object-cover @2xl:h-60" />
                  ) : (
                    <Placeholder color={primary} className="h-48 w-full @2xl:h-60" />
                  )}
                  {item.date && (
                    <span
                      className="absolute bottom-0 left-0 -skew-x-6 px-4 py-1.5 text-sm font-extrabold tracking-widest uppercase"
                      style={{ backgroundColor: LIME, color: INK }}
                    >
                      <span className="inline-block skew-x-6">{item.date}</span>
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-3xl leading-none font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-4xl">
                  {item.title || "News Item"}
                </h3>
                {item.body && <p className="mt-2 line-clamp-3 text-lg leading-snug text-zinc-700">{item.body}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <section id="events" className="px-5 py-14 @3xl:px-12 @3xl:py-24" style={{ backgroundColor: soft }}>
          <SectionHead kicker="Fixtures" title={events.title || "Upcoming Events"} subtitle={events.subtitle} bar={primary} />
          <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @2xl:gap-5">
            {eventList.map(item => {
              const date = eventDate(item.date);
              return (
                <article
                  key={item.id}
                  className="flex min-w-0 gap-4 border-t-8 bg-white p-4 @2xl:p-5 @2xl:[&:last-child:nth-child(odd)]:col-span-2"
                  style={{ borderColor: INK }}
                >
                  {date.day && (
                    <div
                      className="flex w-20 shrink-0 flex-col items-center justify-center self-start py-3 @2xl:w-24"
                      style={{ backgroundColor: INK, color: LIME }}
                    >
                      <span className="text-5xl leading-none font-extrabold @2xl:text-6xl">{date.day}</span>
                      <span className="mt-1 text-base font-bold tracking-[0.2em] uppercase">{date.month}</span>
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    {!date.day && date.long && <div className="mb-1 text-sm font-bold tracking-widest text-zinc-600 uppercase">{date.long}</div>}
                    <h3 className="text-3xl leading-none font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-4xl">{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="mt-3 flex flex-col gap-1 text-base font-semibold text-zinc-700">
                        {item.time && (
                          <span className="flex items-start gap-2">
                            <Clock className="mt-0.5 size-4 shrink-0" style={{ color: dark }} />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex items-start gap-2">
                            <MapPin className="mt-0.5 size-4 shrink-0" style={{ color: dark }} />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-3 text-lg leading-snug wrap-break-word whitespace-pre-line text-zinc-700">{item.description}</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section
          id="admissions"
          className="px-5 py-14 text-white @3xl:px-12 @3xl:py-24"
          style={{ backgroundImage: `linear-gradient(135deg, ${dark}, ${darker})` }}
        >
          <div className="flex flex-col items-start gap-4 @2xl:max-w-3xl @2xl:gap-5">
            <Kicker bar={LIME} dark>
              Join the squad
            </Kicker>
            <h2 className="text-5xl leading-[0.9] font-extrabold tracking-tight wrap-break-word uppercase @2xl:text-8xl">
              {admissions.title || "Admissions"}
            </h2>
            {admissions.description && <p className="text-lg leading-snug font-medium text-white/90 @2xl:text-2xl">{admissions.description}</p>}
          </div>

          {requirements.length > 0 && (
            <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 @xl:grid-cols-2 @3xl:grid-cols-3">
              {requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-3 text-lg font-semibold @2xl:text-xl">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center" style={{ backgroundColor: LIME, color: INK }}>
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                  <span className="min-w-0 wrap-break-word">{req}</span>
                </li>
              ))}
            </ul>
          )}

          {classRows.length > 0 && (
            <div className="mt-8 border-t-2 border-white/25">
              {classRows.map(row => (
                <div key={row.id} className="flex items-center justify-between gap-4 border-b-2 border-white/25 py-4">
                  <div className="min-w-0">
                    <div className="text-3xl leading-none font-extrabold tracking-wide wrap-break-word uppercase @2xl:text-4xl">
                      {row.name || "Class"}
                    </div>
                    {row.ageRange && <div className="mt-1 text-base font-semibold tracking-widest text-white/80 uppercase">Ages {row.ageRange}</div>}
                  </div>
                  {row.spots && (
                    <span
                      className="shrink-0 -skew-x-6 px-3 py-1 text-sm font-extrabold tracking-wider uppercase @2xl:text-base"
                      style={{ backgroundColor: LIME, color: INK }}
                    >
                      <span className="inline-block skew-x-6">{row.spots} spots</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {admissions.buttonText && (
            <div className="mt-10">
              <Cta interactive={interactive} background={LIME}>
                {admissions.buttonText}
              </Cta>
            </div>
          )}
        </section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <section id="faq" className="px-5 py-14 @3xl:px-12 @3xl:py-24">
          <SectionHead kicker="Good to know" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} bar={primary} />
          <div className="max-w-4xl border-t-4" style={{ borderColor: INK }}>
            {faqList.map((item, i) => (
              <details key={item.id} open={i === 0} className="group border-b-2 border-zinc-300">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 @2xl:py-5 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 text-2xl leading-tight font-extrabold tracking-wide wrap-break-word uppercase @2xl:text-3xl">
                    {item.question}
                  </span>
                  <span className="flex size-9 shrink-0 -skew-x-6 items-center justify-center" style={{ backgroundColor: INK, color: LIME }}>
                    <Plus className="size-5 group-open:hidden" strokeWidth={3} />
                    <Minus className="hidden size-5 group-open:block" strokeWidth={3} />
                  </span>
                </summary>
                {item.answer && (
                  <p
                    className="border-l-4 pb-5 pl-4 text-lg leading-snug wrap-break-word whitespace-pre-line text-zinc-700 @2xl:text-xl"
                    style={{ borderColor: primary }}
                  >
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
        <section id="contact" className="px-5 py-14 @3xl:px-12 @3xl:py-24">
          <SectionHead kicker="Get in touch" title={contact.title || "Contact Us"} bar={primary} />
          <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:gap-5">
            {contact.address && (
              <ContactItem icon={<MapPin className="size-5" />} label="Visit">
                {contact.address}
              </ContactItem>
            )}
            {contact.phones.some(p => p.value) && (
              <ContactItem icon={<Phone className="size-5" />} label="Call">
                {contact.phones
                  .filter(p => p.value)
                  .map(p => (
                    <div key={p.id}>{p.value}</div>
                  ))}
              </ContactItem>
            )}
            {contact.email && (
              <ContactItem icon={<Mail className="size-5" />} label="Email">
                {contact.email}
              </ContactItem>
            )}
            {contact.officeHours.some(h => h.value) && (
              <ContactItem icon={<Clock className="size-5" />} label="Hours">
                {contact.officeHours
                  .filter(h => h.value)
                  .map(h => (
                    <div key={h.id}>{h.value}</div>
                  ))}
              </ContactItem>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="border-t-8 px-5 py-8 text-base text-white/80 @2xl:px-12" style={{ backgroundColor: INK, borderColor: LIME }}>
          <div className="mb-1 text-3xl leading-none font-extrabold tracking-wide text-white uppercase @2xl:text-4xl">{name}</div>© {FALLBACK_YEAR}{" "}
          {footer.text || name}. All rights reserved.
        </footer>
      )}
    </div>
  );
};
