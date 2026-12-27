"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowRight, ChevronDown, Clock, ImageIcon, Mail, MapPin, Phone } from "lucide-react";
import { Source_Serif_4 } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const serif = Source_Serif_4({ subsets: ["latin"], display: "swap" });

const INK = "#14161c";
const HEADING = `${serif.className} font-semibold tracking-tight`;

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: tint(color, 10) }}>
    <ImageIcon className="size-7" style={{ color: tint(color, 40) }} />
  </div>
);

const Cta = ({
  interactive,
  background,
  color = "#fff",
  children,
  className = "",
}: {
  interactive: boolean;
  background: string;
  color?: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const classes = `inline-flex items-center gap-2 px-5 py-3 text-xs font-bold tracking-[0.12em] uppercase @2xl:px-7 @2xl:py-4 @2xl:text-sm ${className}`;
  const style = { backgroundColor: background, color };
  const content = (
    <>
      {children}
      <ArrowRight className="size-4" />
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

const SectionHead = ({ label, title, subtitle, color }: { label: string; title: string; subtitle?: string; color: string }) => (
  <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
    <div className="flex items-center gap-3">
      <span className="h-1 w-10" style={{ backgroundColor: color }} />
      <span className="text-xs font-bold tracking-[0.18em] text-zinc-600 uppercase">{label}</span>
    </div>
    <h2 className={`${HEADING} text-3xl leading-tight wrap-break-word @2xl:text-5xl`}>{title}</h2>
    {subtitle && <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 @2xl:text-lg">{subtitle}</p>}
  </div>
);

const ContactItem = ({ icon, label, color, children }: { icon: React.ReactNode; label: string; color: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-3 border-t-2 p-5 @2xl:p-6" style={{ borderColor: color }}>
    <span style={{ color }}>{icon}</span>
    <div className="text-xs font-bold tracking-[0.16em] text-zinc-600 uppercase">{label}</div>
    <div className="text-sm font-medium wrap-break-word @2xl:text-base" style={{ color: INK }}>
      {children}
    </div>
  </div>
);

export const CampusTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events: eventsConfig, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const events = eventItems(config);
  const faqs = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const deep = shade(primary, 42);
  const soft = tint(primary, 6);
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

  const phones = contact.phones.filter(p => p.value);
  const hours = contact.officeHours.filter(h => h.value);
  const requirements = admissions.requirements
    .split(",")
    .map(part => part.trim())
    .filter(Boolean);
  const classRows = admissions.classes.filter(c => c.name || c.ageRange || c.spots);
  const factStats = about.visible ? about.stats.slice(0, 4) : [];
  const moreStats = about.visible ? about.stats.slice(4) : [];
  const showFacts = hero.visible && factStats.length > 0;
  const [featured, ...restNews] = news.items;

  const heroImage = hero.backgroundImageUrl ? (
    <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
  ) : (
    <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: tint(primary, 18) }}>
      <ImageIcon className="size-10 text-white/60" />
    </div>
  );

  const heroText = (
    <div className="flex flex-col items-start gap-4 @2xl:gap-6">
      <span className="text-xs font-bold tracking-[0.2em] text-white/75 uppercase">{schoolIdentity.motto || "Excellence in education"}</span>
      <h1 className={`${HEADING} text-4xl leading-[1.05] wrap-break-word @2xl:text-6xl @4xl:text-7xl`}>{hero.headline || "Welcome to our school"}</h1>
      {hero.subtitle && <p className="max-w-xl text-sm leading-relaxed text-white/85 @2xl:text-lg">{hero.subtitle}</p>}
      {hero.buttonText && (
        <Cta interactive={interactive} background="#fff" color={INK} className="mt-1">
          {hero.buttonText}
        </Cta>
      )}
    </div>
  );

  return (
    <div className="w-full overflow-hidden bg-white" style={{ color: INK }}>
      {/* Utility bar */}
      <div className="px-5 py-2 text-xs font-medium text-white @3xl:px-12" style={{ backgroundColor: shade(primary, 72) }}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <span className="min-w-0 truncate">{schoolIdentity.motto || "Excellence in education"}</span>
          <div className="hidden items-center gap-5 @xl:flex">
            {phones[0] && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-3" />
                {phones[0].value}
              </span>
            )}
            {contact.email && (
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Mail className="size-3 shrink-0" />
                {contact.email}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Navbar */}
      <header className="flex items-stretch justify-between gap-3 border-b border-zinc-200 px-5 @3xl:px-12">
        <div className="flex min-w-0 items-center gap-3 py-4">
          {schoolIdentity.logoUrl ? (
            <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 object-cover" />
          ) : (
            <div className={`${HEADING} flex size-10 shrink-0 items-center justify-center text-xl text-white`} style={{ backgroundColor: primary }}>
              {name.charAt(0)}
            </div>
          )}
          <span className={`${HEADING} truncate text-base @2xl:text-xl`}>{name}</span>
        </div>
        <nav className="hidden items-stretch gap-4 text-sm font-semibold text-zinc-600 @4xl:flex">
          {navLinks.map((link, i) => {
            const classes = `flex items-center border-b-[3px] ${i === 0 ? "" : "border-transparent"}`;
            const style = i === 0 ? { borderColor: primary, color: INK } : undefined;
            return interactive ? (
              <a key={link.href} href={link.href} className={`${classes} hover:text-black`} style={style}>
                {link.label}
              </a>
            ) : (
              <span key={link.href} className={classes} style={style}>
                {link.label}
              </span>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center">
          <div className="hidden @xl:block">
            <Cta interactive={interactive} background={primary} className="px-5! py-2.5! text-xs!">
              {hero.buttonText || "Apply Now"}
            </Cta>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative flex min-h-96 items-center @2xl:min-h-140">
            {heroImage}
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(90deg, ${deep} 15%, color-mix(in srgb, ${deep} 45%, transparent) 100%)` }}
            />
            <div className={`relative w-full px-5 py-12 text-white @3xl:px-12 ${showFacts ? "pb-20 @2xl:pb-28" : ""}`}>
              <div className="max-w-2xl">{heroText}</div>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 @3xl:grid-cols-[1.1fr_1fr]">
            <div
              className={`flex items-center px-5 py-12 text-white @3xl:px-12 @3xl:py-20 ${showFacts ? "pb-20 @3xl:pb-28" : ""}`}
              style={{ backgroundColor: deep }}
            >
              {heroText}
            </div>
            <div className="relative h-64 @3xl:h-auto @3xl:min-h-130">{heroImage}</div>
          </section>
        ))}

      {/* Quick facts strip */}
      {showFacts && (
        <section className="relative z-10 -mt-10 px-5 @2xl:-mt-14 @3xl:px-12">
          <div className="grid grid-cols-2 gap-px border border-zinc-200 bg-zinc-200 shadow-xl shadow-black/10 @2xl:grid-cols-4">
            {factStats.map(stat => (
              <div key={stat.id} className="bg-white p-4 @2xl:p-7">
                <div className={`${HEADING} text-3xl wrap-break-word @2xl:text-5xl`} style={{ color: primary }}>
                  {stat.value || "0"}
                </div>
                <div className="mt-1 text-xs font-bold tracking-[0.12em] text-zinc-600 uppercase">{stat.label || "Label"}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* About */}
      {about.visible && (
        <section id="about" className="px-5 py-12 @3xl:px-12 @3xl:py-24">
          <div className={`grid grid-cols-1 gap-8 @2xl:gap-14 ${schoolIdentity.motto || moreStats.length > 0 ? "@3xl:grid-cols-[1.5fr_1fr]" : ""}`}>
            <div>
              <SectionHead label="About" title={about.title || "About Us"} color={primary} />
              {about.text && (
                <p className="-mt-2 text-base leading-relaxed whitespace-pre-line text-zinc-600 @2xl:text-lg @2xl:leading-8">{about.text}</p>
              )}
            </div>
            {(schoolIdentity.motto || moreStats.length > 0) && (
              <aside className="flex flex-col justify-center gap-6 border-l-4 p-6 @2xl:p-8" style={{ borderColor: primary, backgroundColor: soft }}>
                {schoolIdentity.motto && (
                  <blockquote className={`${serif.className} text-xl leading-snug font-medium wrap-break-word italic @2xl:text-3xl`}>
                    “{schoolIdentity.motto}”
                  </blockquote>
                )}
                {moreStats.map(stat => (
                  <div key={stat.id} className="border-t border-zinc-300 pt-4">
                    <div className={`${HEADING} text-3xl @2xl:text-4xl`} style={{ color: primary }}>
                      {stat.value || "0"}
                    </div>
                    <div className="text-xs font-bold tracking-[0.12em] text-zinc-600 uppercase">{stat.label || "Label"}</div>
                  </div>
                ))}
              </aside>
            )}
          </div>
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className="px-5 pb-12 @3xl:px-12 @3xl:pb-24">
          <SectionHead label="Faculty & leadership" title={team.title || "Meet Our Team"} subtitle={team.subtitle} color={primary} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 @2xl:grid-cols-3 @2xl:gap-x-6 @4xl:grid-cols-4">
            {members.map(member => (
              <div key={member.id} className="flex flex-col">
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="aspect-square w-full object-cover" />
                ) : (
                  <div
                    className={`${HEADING} flex aspect-square w-full items-center justify-center text-4xl text-white`}
                    style={{ backgroundColor: deep }}
                  >
                    {initials(member.name)}
                  </div>
                )}
                <div className="mt-3 flex flex-1 flex-col gap-1 border-t-2 pt-3" style={{ borderColor: primary }}>
                  <div className={`${HEADING} text-base wrap-break-word @2xl:text-xl`}>{member.name || "Team Member"}</div>
                  {member.role && <div className="text-xs font-bold tracking-[0.1em] text-zinc-600 uppercase">{member.role}</div>}
                  {member.bio && <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-zinc-600 @2xl:text-sm">{member.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.visible && gallery.images.length > 0 && (
        <section id="gallery" className="px-5 pb-12 @3xl:px-12 @3xl:pb-24">
          <SectionHead label="Campus life" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} color={primary} />
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @2xl:gap-4 @4xl:grid-cols-4">
            {gallery.images.map(image => (
              <figure key={image.id} className="flex flex-col">
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="aspect-4/3 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-4/3 w-full" />
                )}
                {image.title && (
                  <figcaption className="border-b border-zinc-200 py-2 text-xs font-semibold wrap-break-word @2xl:text-sm">{image.title}</figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {quotes.length > 0 && (
        <section id="testimonials" className="px-5 py-12 @3xl:px-12 @3xl:py-20" style={{ backgroundColor: soft }}>
          <SectionHead label="Voices" title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} color={primary} />
          <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-3 @2xl:gap-8">
            {quotes.map(item => (
              <figure key={item.id} className="flex flex-col border-l-4 bg-white p-6 @2xl:p-8" style={{ borderColor: primary }}>
                <blockquote className={`${serif.className} flex-1 text-lg leading-relaxed wrap-break-word @2xl:text-xl`}>“{item.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-zinc-200 pt-4">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-11 shrink-0 object-cover" />
                  ) : (
                    <span
                      className="flex size-11 shrink-0 items-center justify-center text-sm font-bold text-white"
                      style={{ backgroundColor: deep }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-bold wrap-break-word">{item.author || "Parent"}</span>
                    {item.role && <span className="block text-xs text-zinc-600">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && featured && (
        <section id="news" className="px-5 py-12 @3xl:px-12 @3xl:py-24">
          <SectionHead label="Newsroom" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} color={primary} />
          <div className={`grid grid-cols-1 gap-8 @2xl:gap-12 ${restNews.length > 0 ? "@3xl:grid-cols-[1.4fr_1fr]" : ""}`}>
            <article className="flex flex-col gap-4">
              {featured.imageUrl ? (
                <img src={featured.imageUrl} alt={featured.title} className="aspect-16/10 w-full object-cover" />
              ) : (
                <Placeholder color={primary} className="aspect-16/10 w-full" />
              )}
              {featured.date && (
                <span className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: primary }}>
                  {featured.date}
                </span>
              )}
              <h3 className={`${HEADING} text-2xl leading-tight wrap-break-word @2xl:text-4xl`}>{featured.title || "News Item"}</h3>
              {featured.body && <p className="line-clamp-4 text-sm leading-relaxed text-zinc-600 @2xl:text-base">{featured.body}</p>}
            </article>
            {restNews.length > 0 && (
              <div className="flex flex-col border-t-2" style={{ borderColor: INK }}>
                {restNews.map(item => (
                  <article key={item.id} className="flex gap-4 border-b border-zinc-200 py-5">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="size-20 shrink-0 object-cover @2xl:size-24" />
                    ) : (
                      <Placeholder color={primary} className="size-20 shrink-0 @2xl:size-24" />
                    )}
                    <div className="flex min-w-0 flex-col gap-1">
                      {item.date && (
                        <span className="text-xs font-bold tracking-[0.14em] uppercase" style={{ color: primary }}>
                          {item.date}
                        </span>
                      )}
                      <h3 className={`${HEADING} text-base leading-snug wrap-break-word @2xl:text-lg`}>{item.title || "News Item"}</h3>
                      {item.body && <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 @2xl:text-sm">{item.body}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Events */}
      {events.length > 0 && (
        <section id="events" className="px-5 py-12 @3xl:px-12 @3xl:py-20" style={{ backgroundColor: soft }}>
          <SectionHead label="Calendar" title={eventsConfig.title || "Upcoming Events"} subtitle={eventsConfig.subtitle} color={primary} />
          <div className="grid grid-cols-1 gap-x-12 @3xl:grid-cols-2">
            {events.map(event => {
              const date = eventDate(event.date);
              return (
                <article key={event.id} className="flex gap-5 border-t-2 py-6" style={{ borderColor: INK }}>
                  {date.day ? (
                    <div className="flex w-14 shrink-0 flex-col items-center text-center @2xl:w-16">
                      <span className={`${HEADING} text-4xl leading-none @2xl:text-5xl`} style={{ color: deep }}>
                        {date.day}
                      </span>
                      <span className="mt-1 text-xs font-bold tracking-[0.14em] text-zinc-600 uppercase">{date.month}</span>
                      {date.year && <span className="text-xs font-semibold text-zinc-600">{date.year}</span>}
                    </div>
                  ) : (
                    date.long && (
                      <span className="w-14 shrink-0 text-xs font-bold tracking-[0.14em] wrap-break-word uppercase @2xl:w-16" style={{ color: deep }}>
                        {date.long}
                      </span>
                    )
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <h3 className={`${HEADING} text-lg leading-snug wrap-break-word @2xl:text-2xl`}>{event.title}</h3>
                    {(event.time || event.location) && (
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold text-zinc-600 @2xl:text-sm">
                        {event.time && (
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <Clock className="size-3.5 shrink-0" style={{ color: deep }} />
                            <span className="min-w-0 wrap-break-word">{event.time}</span>
                          </span>
                        )}
                        {event.location && (
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-3.5 shrink-0" style={{ color: deep }} />
                            <span className="min-w-0 wrap-break-word">{event.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {event.description && <p className="text-sm leading-relaxed wrap-break-word text-zinc-600 @2xl:text-base">{event.description}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className="px-5 py-12 @3xl:px-12 @3xl:py-20" style={{ backgroundColor: deep }}>
          <div className="flex flex-col items-start gap-4 text-white @2xl:max-w-2xl @2xl:gap-5">
            <span className="text-xs font-bold tracking-[0.2em] text-white/70 uppercase">Admissions</span>
            <h2 className={`${HEADING} text-3xl leading-tight wrap-break-word @2xl:text-5xl`}>{admissions.title || "Admissions"}</h2>
            {admissions.description && <p className="text-sm leading-relaxed text-white/85 @2xl:text-lg">{admissions.description}</p>}
          </div>

          {(requirements.length > 0 || classRows.length > 0) && (
            <div
              className={`mt-10 grid grid-cols-1 gap-8 @2xl:mt-14 @2xl:gap-12 ${requirements.length > 0 && classRows.length > 0 ? "@3xl:grid-cols-2" : ""}`}
            >
              {requirements.length > 0 && (
                <ol className="flex flex-col border-t border-white/30 text-white">
                  {requirements.map((req, i) => (
                    <li key={i} className="flex items-baseline gap-4 border-b border-white/30 py-4">
                      <span className={`${serif.className} w-8 shrink-0 text-2xl font-semibold text-white/60 @2xl:text-3xl`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-medium wrap-break-word @2xl:text-base">{req}</span>
                    </li>
                  ))}
                </ol>
              )}
              {classRows.length > 0 && (
                <div className="bg-white" style={{ color: INK }}>
                  <div
                    className="grid grid-cols-[1fr_auto_auto] gap-x-4 px-4 py-3 text-xs font-bold tracking-[0.14em] text-white uppercase @2xl:px-6"
                    style={{ backgroundColor: primary }}
                  >
                    <span>Class</span>
                    <span>Age</span>
                    <span className="w-14 text-right">Spots</span>
                  </div>
                  {classRows.map(row => (
                    <div
                      key={row.id}
                      className="grid grid-cols-[1fr_auto_auto] items-baseline gap-x-4 border-b border-zinc-200 px-4 py-3.5 text-sm @2xl:px-6"
                    >
                      <span className={`${HEADING} text-base wrap-break-word @2xl:text-lg`}>{row.name || "Class"}</span>
                      <span className="text-zinc-600">{row.ageRange || "-"}</span>
                      <span className="w-14 text-right font-bold" style={{ color: primary }}>
                        {row.spots || "-"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {admissions.buttonText && (
            <div className="mt-10">
              <Cta interactive={interactive} background="#fff" color={INK}>
                {admissions.buttonText}
              </Cta>
            </div>
          )}
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section id="faq" className="px-5 py-12 @3xl:px-12 @3xl:py-24">
          <SectionHead label="Help" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} color={primary} />
          <div className="flex max-w-3xl flex-col border-t-2" style={{ borderColor: INK }}>
            {faqs.map((item, i) => (
              <details key={item.id} open={i === 0} className="group border-b border-zinc-200">
                <summary
                  className={`${HEADING} flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 @2xl:text-xl [&::-webkit-details-marker]:hidden`}
                >
                  <span className="min-w-0 wrap-break-word">{item.question}</span>
                  <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" style={{ color: deep }} />
                </summary>
                {item.answer && (
                  <p className="pr-9 pb-6 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:text-base">{item.answer}</p>
                )}
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className="px-5 py-12 @3xl:px-12 @3xl:py-24">
          <SectionHead label="Get in touch" title={contact.title || "Contact Us"} color={primary} />
          <div className="grid grid-cols-1 gap-x-6 gap-y-2 @xl:grid-cols-2 @4xl:grid-cols-4">
            {contact.address && (
              <ContactItem icon={<MapPin className="size-5" />} label="Visit" color={primary}>
                {contact.address}
              </ContactItem>
            )}
            {phones.length > 0 && (
              <ContactItem icon={<Phone className="size-5" />} label="Call" color={primary}>
                {phones.map(p => (
                  <div key={p.id}>{p.value}</div>
                ))}
              </ContactItem>
            )}
            {contact.email && (
              <ContactItem icon={<Mail className="size-5" />} label="Email" color={primary}>
                {contact.email}
              </ContactItem>
            )}
            {hours.length > 0 && (
              <ContactItem icon={<Clock className="size-5" />} label="Office hours" color={primary}>
                {hours.map(h => (
                  <div key={h.id}>{h.value}</div>
                ))}
              </ContactItem>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className="px-5 py-8 text-xs text-white/75 @2xl:px-12 @2xl:text-sm" style={{ backgroundColor: INK }}>
          <div
            className="flex flex-col gap-1 border-t-4 pt-6 @2xl:flex-row @2xl:items-baseline @2xl:justify-between"
            style={{ borderColor: primary }}
          >
            <span className={`${HEADING} text-lg text-white @2xl:text-2xl`}>{name}</span>
            <span>
              © {FALLBACK_YEAR} {footer.text || name}. All rights reserved.
            </span>
          </div>
        </footer>
      )}
    </div>
  );
};
