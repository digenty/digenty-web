"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Clock, ImageIcon, Mail, MapPin, Phone, Plus } from "lucide-react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

const INK = "#0d0d12";

// A bento pattern for the gallery. With four photos it fills a 4x2 block exactly; with more it keeps repeating.
const BENTO = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-2 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-2",
  "col-span-2 row-span-1",
];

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
  const classes = `inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold @2xl:px-7 @2xl:py-3.5 @2xl:text-base ${className}`;
  const style = { backgroundColor: background, color };
  const content = (
    <>
      {children}
      <ArrowUpRight className="size-4" />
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

const Kicker = ({ children, color }: { children: React.ReactNode; color: string }) => (
  <span className="text-xs font-bold tracking-[0.16em] uppercase @2xl:text-sm" style={{ color }}>
    {children}
  </span>
);

const ContactItem = ({ icon, label, color, children }: { icon: React.ReactNode; label: string; color: string; children: React.ReactNode }) => (
  <div className="rounded-3xl p-5 @2xl:p-6" style={{ backgroundColor: tint(color, 7) }}>
    <span className="flex size-10 items-center justify-center rounded-full text-white" style={{ backgroundColor: color }}>
      {icon}
    </span>
    <div className="mt-4 text-xs font-bold tracking-[0.14em] text-zinc-600 uppercase">{label}</div>
    <div className="mt-1 text-sm font-semibold wrap-break-word @2xl:text-base" style={{ color: INK }}>
      {children}
    </div>
  </div>
);

const EventCard = ({
  event,
  primary,
  soft,
  className = "",
}: {
  event: ReturnType<typeof eventItems>[number];
  primary: string;
  soft: string;
  className?: string;
}) => {
  const date = eventDate(event.date);
  return (
    <article className={`flex min-w-0 items-start gap-4 rounded-3xl p-4 @2xl:gap-5 @2xl:p-6 ${className}`} style={{ backgroundColor: soft }}>
      {date.day && (
        <div
          className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl text-white @2xl:size-20"
          style={{ backgroundColor: primary }}
        >
          <span className="text-2xl leading-none font-extrabold tracking-tight @2xl:text-3xl">{date.day}</span>
          <span className="mt-1 text-xs font-bold tracking-[0.14em] uppercase">{date.month}</span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        {!date.day && date.long && <span className="text-xs font-bold tracking-[0.14em] wrap-break-word text-zinc-700 uppercase">{date.long}</span>}
        {date.day && date.year && <span className="text-xs font-bold tracking-[0.14em] text-zinc-600 uppercase">{date.year}</span>}
        <h3 className="text-lg font-extrabold tracking-tight wrap-anywhere @2xl:text-xl">{event.title}</h3>
        {(event.time || event.location) && (
          <div className="flex flex-col gap-1 text-sm font-medium text-zinc-600">
            {event.time && (
              <span className="flex min-w-0 items-center gap-1.5">
                <Clock className="size-4 shrink-0" style={{ color: primary }} />
                <span className="min-w-0 wrap-break-word">{event.time}</span>
              </span>
            )}
            {event.location && (
              <span className="flex min-w-0 items-center gap-1.5">
                <MapPin className="size-4 shrink-0" style={{ color: primary }} />
                <span className="min-w-0 wrap-break-word">{event.location}</span>
              </span>
            )}
          </div>
        )}
        {event.description && (
          <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:text-base">{event.description}</p>
        )}
      </div>
    </article>
  );
};

const FaqRow = ({ item, open, primary, soft }: { item: ReturnType<typeof faqItems>[number]; open: boolean; primary: string; soft: string }) => (
  <details open={open} className="group rounded-3xl" style={{ backgroundColor: soft }}>
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 @2xl:p-6 [&::-webkit-details-marker]:hidden">
      <span className="min-w-0 text-base font-bold wrap-break-word @2xl:text-lg">{item.question}</span>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: primary }}>
        <Plus className="size-4 transition-transform group-open:rotate-45" />
      </span>
    </summary>
    {item.answer && (
      <p className="px-5 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-600 @2xl:px-6 @2xl:pb-6 @2xl:text-base">
        {item.answer}
      </p>
    )}
  </details>
);

export const HorizonTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, admissions, faq, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const gradient = `linear-gradient(135deg, ${primary}, ${shade(primary, 55)})`;
  const soft = tint(primary, 7);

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

  const h = "font-extrabold tracking-tight";

  return (
    <div className={`${jakarta.className} w-full bg-white`} style={{ color: INK }}>
      {/* Navbar */}
      <header className="flex items-center justify-between gap-3 px-5 py-4 @3xl:px-12 @3xl:py-5">
        <div className="flex min-w-0 items-center gap-2.5">
          {schoolIdentity.logoUrl ? (
            <img src={schoolIdentity.logoUrl} alt="logo" className="size-9 shrink-0 rounded-xl object-cover" />
          ) : (
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white"
              style={{ background: gradient }}
            >
              {(schoolIdentity.name || "S").charAt(0)}
            </div>
          )}
          <span className="truncate text-sm font-extrabold tracking-tight @2xl:text-lg">{schoolIdentity.name || "Your School"}</span>
        </div>
        <nav className="hidden items-center gap-1 rounded-full p-1 text-sm font-semibold text-zinc-600 @4xl:flex" style={{ backgroundColor: soft }}>
          {navLinks.map(link =>
            interactive ? (
              <a key={link.href} href={link.href} className="rounded-full px-4 py-2 hover:bg-white">
                {link.label}
              </a>
            ) : (
              <span key={link.href} className="rounded-full px-4 py-2">
                {link.label}
              </span>
            ),
          )}
        </nav>
        <div className="flex shrink-0 items-center gap-4">
          {interactive ? (
            <a href={PARENT_LOGIN_HREF} className="hidden text-sm font-semibold text-zinc-600 @2xl:inline">
              Parent Login
            </a>
          ) : (
            <span className="hidden text-sm font-semibold text-zinc-600 @2xl:inline">Parent Login</span>
          )}
          <div className="hidden @xl:block">
            <Cta interactive={interactive} background={INK} className="px-5! py-2.5! text-sm!">
              {hero.buttonText || "Apply Now"}
            </Cta>
          </div>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="px-3 @3xl:px-8">
            <div className="relative flex min-h-80 items-end overflow-hidden rounded-3xl @2xl:min-h-135 @2xl:rounded-[2.5rem]">
              {hero.backgroundImageUrl ? (
                <img src={hero.backgroundImageUrl} alt="hero" className="absolute inset-0 size-full object-cover" />
              ) : (
                <div className="absolute inset-0" style={{ background: gradient }} />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/45 to-black/25" />
              <div className="relative flex max-w-3xl flex-col items-start gap-4 p-6 text-white @2xl:gap-6 @2xl:p-14">
                <h1 className={`${h} text-3xl leading-[1.05] @2xl:text-7xl`}>{hero.headline || "Welcome to our school"}</h1>
                {hero.subtitle && <p className="max-w-xl text-sm leading-relaxed text-white/85 @2xl:text-lg">{hero.subtitle}</p>}
                {hero.buttonText && (
                  <Cta interactive={interactive} background="#fff" color={INK}>
                    {hero.buttonText}
                  </Cta>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="px-5 pt-6 @3xl:px-12 @3xl:pt-12">
            <div className="flex flex-col items-start gap-4 @2xl:max-w-4xl @2xl:gap-6">
              <Kicker color={primary}>{schoolIdentity.motto || "Learn without limits"}</Kicker>
              <h1 className={`${h} text-4xl leading-[1.04] @2xl:text-8xl`}>{hero.headline || "Welcome to our school"}</h1>
              {hero.subtitle && <p className="max-w-2xl text-base leading-relaxed text-zinc-600 @2xl:text-xl">{hero.subtitle}</p>}
              {hero.buttonText && (
                <Cta interactive={interactive} background={primary} className="mt-1">
                  {hero.buttonText}
                </Cta>
              )}
            </div>
            <div className="mt-8 overflow-hidden rounded-3xl @2xl:mt-14 @2xl:rounded-[2.5rem]">
              {hero.backgroundImageUrl ? (
                <img src={hero.backgroundImageUrl} alt="hero" className="h-56 w-full object-cover @2xl:h-130" />
              ) : (
                <div className="flex h-56 w-full items-center justify-center @2xl:h-130" style={{ background: gradient }}>
                  <ImageIcon className="size-10 text-white/40" />
                </div>
              )}
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about" className="px-5 py-12 @3xl:px-12 @3xl:py-24">
          <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-[1fr_1.4fr] @2xl:gap-16">
            <div className="flex flex-col items-start gap-3">
              <Kicker color={primary}>About us</Kicker>
              <h2 className={`${h} text-3xl leading-tight @2xl:text-5xl`}>{about.title || "About Us"}</h2>
            </div>
            {about.text && <p className="text-base leading-relaxed text-zinc-600 @2xl:text-xl @2xl:leading-relaxed">{about.text}</p>}
          </div>
          {about.stats.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 border-t border-zinc-200 pt-8 @2xl:mt-16 @2xl:grid-cols-4 @2xl:pt-12">
              {about.stats.map(stat => (
                <div key={stat.id}>
                  <div className={`${h} text-4xl @2xl:text-6xl`} style={{ color: primary }}>
                    {stat.value || "0"}
                  </div>
                  <div className="mt-1 text-sm font-medium text-zinc-600 @2xl:text-base">{stat.label || "Label"}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className="px-5 pb-12 @3xl:px-12 @3xl:pb-24">
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Kicker color={primary}>Our people</Kicker>
            <h2 className={`${h} text-3xl @2xl:text-5xl`}>{team.title || "Meet Our Team"}</h2>
            {team.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{team.subtitle}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4 @2xl:gap-5">
            {members.map(member => (
              <div key={member.id} className="rounded-3xl p-2.5 @2xl:p-3" style={{ backgroundColor: soft }}>
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="aspect-square w-full rounded-2xl object-cover" />
                ) : (
                  <div
                    className="flex aspect-square w-full items-center justify-center rounded-2xl text-4xl font-extrabold text-white"
                    style={{ background: gradient }}
                  >
                    {initials(member.name)}
                  </div>
                )}
                <div className="px-1.5 pt-3 pb-1.5">
                  <div className="text-sm font-bold @2xl:text-lg">{member.name || "Team Member"}</div>
                  {member.role && (
                    <div className="text-xs font-semibold @2xl:text-sm" style={{ color: primary }}>
                      {member.role}
                    </div>
                  )}
                  {member.bio && <p className="mt-1.5 line-clamp-3 text-xs text-zinc-600 @2xl:text-sm">{member.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery: bento */}
      {gallery.visible && (
        <section id="gallery" className="px-5 pb-12 @3xl:px-12 @3xl:pb-24">
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Kicker color={primary}>Life at school</Kicker>
            <h2 className={`${h} text-3xl @2xl:text-5xl`}>{gallery.title || "Gallery"}</h2>
            {gallery.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{gallery.subtitle}</p>}
          </div>
          <div className="grid grid-flow-dense auto-rows-[7rem] grid-cols-2 gap-3 @2xl:auto-rows-[11rem] @2xl:grid-cols-4 @2xl:gap-4">
            {gallery.images.map((image, i) => (
              <div key={image.id} className={`relative overflow-hidden rounded-2xl @2xl:rounded-3xl ${BENTO[i % BENTO.length]}`}>
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="size-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="size-full" />
                )}
                {image.title && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold shadow-sm @2xl:bottom-3 @2xl:left-3">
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
        <section
          id="testimonials"
          className="mx-3 rounded-3xl px-5 py-12 @3xl:mx-8 @3xl:rounded-[2.5rem] @3xl:px-12 @3xl:py-20"
          style={{ backgroundColor: soft }}
        >
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Kicker color={primary}>Loved by families</Kicker>
            <h2 className={`${h} text-3xl @2xl:text-5xl`}>{testimonials.title || "What Parents Say"}</h2>
            {testimonials.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{testimonials.subtitle}</p>}
          </div>
          <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-3 @2xl:gap-5">
            {quotes.map(item => (
              <figure key={item.id} className="flex flex-col rounded-3xl bg-white p-6 @2xl:p-7">
                <blockquote className="flex-1 text-base leading-relaxed font-medium @2xl:text-lg">“{item.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.author} className="size-11 rounded-full object-cover" />
                  ) : (
                    <span
                      className="flex size-11 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ background: gradient }}
                    >
                      {initials(item.author)}
                    </span>
                  )}
                  <span>
                    <span className="block text-sm font-bold">{item.author || "Parent"}</span>
                    {item.role && <span className="block text-xs text-zinc-600">{item.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && (
        <section id="news" className="px-5 py-12 @3xl:px-12 @3xl:py-24">
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Kicker color={primary}>Newsroom</Kicker>
            <h2 className={`${h} text-3xl @2xl:text-5xl`}>{news.title || "Latest News & Updates"}</h2>
            {news.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{news.subtitle}</p>}
          </div>
          <div className="grid grid-cols-1 gap-6 @md:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-8">
            {news.items.map(item => (
              <article key={item.id} className="flex flex-col gap-4">
                <div className="overflow-hidden rounded-3xl">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-48 w-full object-cover @2xl:h-56" />
                  ) : (
                    <Placeholder color={primary} className="h-48 w-full @2xl:h-56" />
                  )}
                </div>
                <div className="flex flex-col items-start gap-2 px-1">
                  {item.date && (
                    <span className="text-xs font-bold tracking-[0.14em] uppercase" style={{ color: primary }}>
                      {item.date}
                    </span>
                  )}
                  <h3 className="text-lg font-extrabold tracking-tight wrap-anywhere @2xl:text-2xl">{item.title || "News Item"}</h3>
                  {item.body && <p className="line-clamp-3 text-sm leading-relaxed wrap-anywhere text-zinc-600 @2xl:text-base">{item.body}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <section id="events" className="px-5 pb-12 @3xl:px-12 @3xl:pb-24">
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Kicker color={primary}>What&apos;s on</Kicker>
            <h2 className={`${h} text-3xl @2xl:text-5xl`}>{events.title || "Upcoming Events"}</h2>
            {events.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{events.subtitle}</p>}
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @2xl:grid-cols-2 @2xl:gap-5">
            {eventList.map(event => (
              <EventCard key={event.id} event={event} primary={primary} soft={soft} className="@2xl:last:odd:col-span-2" />
            ))}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className="px-3 pb-12 @3xl:px-8 @3xl:pb-24">
          <div className="rounded-3xl px-5 py-10 text-white @2xl:rounded-[2.5rem] @3xl:px-14 @3xl:py-16" style={{ background: gradient }}>
            <div className="flex flex-col items-start gap-4 @2xl:max-w-2xl @2xl:gap-5">
              <span className="text-xs font-bold tracking-[0.16em] text-white/70 uppercase @2xl:text-sm">Admissions</span>
              <h2 className={`${h} text-3xl leading-tight @2xl:text-6xl`}>{admissions.title || "Admissions"}</h2>
              {admissions.description && <p className="text-sm leading-relaxed text-white/85 @2xl:text-lg">{admissions.description}</p>}
            </div>

            {admissions.requirements && (
              <div className="mt-8 flex flex-wrap gap-2">
                {admissions.requirements
                  .split(",")
                  .map(part => part.trim())
                  .filter(Boolean)
                  .map((req, i) => (
                    <span key={i} className="rounded-full bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur-sm">
                      {req}
                    </span>
                  ))}
              </div>
            )}

            {admissions.classes.some(c => c.name || c.ageRange || c.spots) && (
              <div className="mt-8 grid grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-4">
                {admissions.classes
                  .filter(c => c.name || c.ageRange || c.spots)
                  .map(row => (
                    <div key={row.id} className="flex items-end justify-between gap-3 rounded-3xl bg-white p-5" style={{ color: INK }}>
                      <div>
                        <div className="text-lg font-extrabold tracking-tight">{row.name || "Class"}</div>
                        {row.ageRange && <div className="text-sm text-zinc-600">Ages {row.ageRange}</div>}
                      </div>
                      {row.spots && (
                        <div className="rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: soft, color: primary }}>
                          {row.spots} spots
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {admissions.buttonText && (
              <div className="mt-8">
                <Cta interactive={interactive} background="#fff" color={INK}>
                  {admissions.buttonText}
                </Cta>
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <section id="faq" className="px-5 pb-12 @3xl:px-12 @3xl:pb-24">
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Kicker color={primary}>Good to know</Kicker>
            <h2 className={`${h} text-3xl @2xl:text-5xl`}>{faq.title || "Frequently Asked Questions"}</h2>
            {faq.subtitle && <p className="text-sm text-zinc-600 @2xl:text-lg">{faq.subtitle}</p>}
          </div>
          <div className="flex max-w-4xl flex-col gap-3">
            {faqList.map((item, i) => (
              <FaqRow key={item.id} item={item} open={i === 0} primary={primary} soft={soft} />
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className="px-5 pb-12 @3xl:px-12 @3xl:pb-24">
          <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
            <Kicker color={primary}>Say hello</Kicker>
            <h2 className={`${h} text-3xl @2xl:text-5xl`}>{contact.title || "Contact Us"}</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:gap-4">
            {contact.address && (
              <ContactItem icon={<MapPin className="size-5" />} label="Visit" color={primary}>
                {contact.address}
              </ContactItem>
            )}
            {contact.phones.some(p => p.value) && (
              <ContactItem icon={<Phone className="size-5" />} label="Call" color={primary}>
                {contact.phones
                  .filter(p => p.value)
                  .map(p => (
                    <div key={p.id}>{p.value}</div>
                  ))}
              </ContactItem>
            )}
            {contact.email && (
              <ContactItem icon={<Mail className="size-5" />} label="Email" color={primary}>
                {contact.email}
              </ContactItem>
            )}
            {contact.officeHours.some(h => h.value) && (
              <ContactItem icon={<Clock className="size-5" />} label="Hours" color={primary}>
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
        <footer className="px-5 py-8 text-center text-xs text-white/70 @2xl:px-12 @2xl:text-sm" style={{ backgroundColor: INK }}>
          <div className="mb-2 text-lg font-extrabold tracking-tight text-white @2xl:text-2xl">{schoolIdentity.name || "Your School"}</div>©{" "}
          {FALLBACK_YEAR} {footer.text || schoolIdentity.name || "Your School"}. All rights reserved.
        </footer>
      )}
    </div>
  );
};
