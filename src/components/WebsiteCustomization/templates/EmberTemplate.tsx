"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Check, Clock, ImageIcon, Mail, MapPin, Minus, Phone, Plus } from "lucide-react";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", display: "swap" });
const sans = DM_Sans({ subsets: ["latin"], display: "swap" });

const PAPER = "#FFF6EC";
const SAND = "#FBE6C6";
const INK = "#2B1A12";
const MUTED = "#6B5446";
const WARM = "#E4572E";
const GOLD = "#F7B42A";

const PAD = "px-5 @3xl:px-12";
const GALLERY_ASPECTS = ["aspect-4/5", "aspect-square", "aspect-3/4"];

const Placeholder = ({ color, className = "" }: { color: string; className?: string }) => (
  <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: tint(color, 22) }}>
    <ImageIcon className="size-8" style={{ color: tint(color, 55) }} />
  </div>
);

const Cta = ({
  interactive,
  background = INK,
  color = PAPER,
  children,
  className = "",
}: {
  interactive: boolean;
  background?: string;
  color?: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const classes = `inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold tracking-wide @2xl:px-8 @2xl:py-4 ${className}`;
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

const Kicker = ({ children, color, rule = WARM }: { children: React.ReactNode; color: string; rule?: string }) => (
  <span className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] uppercase" style={{ color }}>
    <span className="h-0.5 w-8 shrink-0" style={{ backgroundColor: rule }} />
    {children}
  </span>
);

const SectionHead = ({ kicker, title, subtitle, deep }: { kicker: string; title: string; subtitle?: string; deep: string }) => (
  <div className="mb-10 flex flex-col items-start gap-4 border-b-2 pb-6 @2xl:mb-14 @2xl:pb-8" style={{ borderColor: INK }}>
    <Kicker color={deep}>{kicker}</Kicker>
    <h2 className={`${serif.className} text-4xl leading-[1.02] wrap-break-word @2xl:text-6xl`}>{title}</h2>
    {subtitle && (
      <p className="max-w-2xl text-base leading-relaxed @2xl:text-lg" style={{ color: MUTED }}>
        {subtitle}
      </p>
    )}
  </div>
);

const SideLabel = ({ children, color }: { children: React.ReactNode; color: string }) => (
  <span
    className="absolute top-24 left-6 hidden rotate-180 text-xs font-bold tracking-[0.35em] whitespace-nowrap uppercase [writing-mode:vertical-rl] @3xl:block"
    style={{ color }}
  >
    {children}
  </span>
);

const ContactRow = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
  <div
    className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4 border-t-2 py-5 @xl:grid-cols-[2.25rem_6rem_minmax(0,1fr)] @2xl:py-6"
    style={{ borderColor: INK }}
  >
    <span className="flex size-9 items-center justify-center rounded-full" style={{ backgroundColor: GOLD, color: INK }}>
      {icon}
    </span>
    <span className="self-center text-xs font-bold tracking-[0.2em] uppercase @xl:self-start @xl:pt-2.5" style={{ color: MUTED }}>
      {label}
    </span>
    <div className="col-span-2 text-base leading-relaxed font-medium wrap-break-word @xl:col-span-1 @2xl:text-lg">{children}</div>
  </div>
);

export const EmberTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const deep = shade(primary, 62);
  const dark = `color-mix(in srgb, ${primary} 12%, #20130c)`;
  const schoolName = schoolIdentity.name || "Your School";
  const shapeColors = [primary, WARM, GOLD];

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
  const columns = [0, 1, 2].map(c => gallery.images.filter((_, i) => i % 3 === c));
  const [feature, ...sideNews] = news.items;
  const [mainQuote, ...otherQuotes] = quotes;

  const heroImage = (className: string) =>
    hero.backgroundImageUrl ? (
      <img src={hero.backgroundImageUrl} alt="hero" className={`w-full object-cover ${className}`} />
    ) : (
      <Placeholder color={primary} className={`w-full ${className}`} />
    );

  return (
    <div className={`${sans.className} w-full overflow-x-clip`} style={{ backgroundColor: PAPER, color: INK }}>
      {/* Navbar */}
      <header className={`flex items-center justify-between gap-3 border-b-2 py-4 @3xl:py-5 ${PAD}`} style={{ borderColor: INK }}>
        <div className="flex min-w-0 items-center gap-3">
          {schoolIdentity.logoUrl ? (
            <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <div
              className={`${serif.className} flex size-10 shrink-0 items-center justify-center rounded-full text-xl`}
              style={{ backgroundColor: primary, color: "#fff", boxShadow: `3px 3px 0 ${GOLD}` }}
            >
              <span className="drop-shadow-sm">{schoolName.charAt(0)}</span>
            </div>
          )}
          <span className={`${serif.className} truncate text-xl @2xl:text-2xl`}>{schoolName}</span>
        </div>
        <nav className="hidden items-center gap-7 text-xs font-bold tracking-[0.16em] uppercase @4xl:flex">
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
          <Cta interactive={interactive} className="px-5! py-2.5!">
            {hero.buttonText || "Apply Now"}
          </Cta>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className="relative px-5 pt-8 pb-14 @3xl:pr-12 @3xl:pb-24 @3xl:pl-24">
            <SideLabel color={deep}>{schoolIdentity.motto || "Learn without limits"}</SideLabel>
            <div className="relative">
              <div className="relative ml-auto @2xl:w-[88%]">
                <div
                  className="absolute inset-0 -translate-x-3 translate-y-3 rounded-tr-[4rem] @2xl:-translate-x-5 @2xl:translate-y-5"
                  style={{ backgroundColor: primary }}
                />
                <div className="relative overflow-hidden rounded-tr-[3rem] @2xl:rounded-tr-[5rem]">{heroImage("h-72 @2xl:h-136")}</div>
              </div>
              <div
                className="relative z-10 mx-2 -mt-12 border-2 p-6 @2xl:absolute @2xl:bottom-[-2.5rem] @2xl:left-0 @2xl:mx-0 @2xl:mt-0 @2xl:w-[58%] @2xl:p-10"
                style={{ backgroundColor: PAPER, borderColor: INK, boxShadow: `8px 8px 0 ${WARM}` }}
              >
                <Kicker color={deep}>{schoolIdentity.motto || "Learn without limits"}</Kicker>
                <h1 className={`${serif.className} mt-4 text-4xl leading-[0.98] wrap-break-word @2xl:text-6xl`}>
                  {hero.headline || "Welcome to our school"}
                </h1>
                {hero.subtitle && (
                  <p className="mt-4 text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: MUTED }}>
                    {hero.subtitle}
                  </p>
                )}
                {hero.buttonText && (
                  <div className="mt-6">
                    <Cta interactive={interactive}>{hero.buttonText}</Cta>
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="relative px-5 pt-10 pb-14 @3xl:pt-16 @3xl:pr-12 @3xl:pb-24 @3xl:pl-24">
            <SideLabel color={deep}>{schoolIdentity.motto || "Learn without limits"}</SideLabel>
            <div className="grid items-center gap-12 @3xl:grid-cols-[1.2fr_0.8fr] @3xl:gap-0">
              <div className="relative z-10 flex flex-col items-start gap-5 @3xl:-mr-20 @3xl:gap-7">
                <Kicker color={deep}>{schoolIdentity.motto || "Learn without limits"}</Kicker>
                <h1
                  className={`${serif.className} text-5xl leading-[0.94] wrap-break-word [text-shadow:0_0_22px_#FFF6EC] @2xl:text-6xl @4xl:text-8xl`}
                >
                  {hero.headline || "Welcome to our school"}
                </h1>
                {hero.subtitle && (
                  <p className="max-w-lg text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: MUTED }}>
                    {hero.subtitle}
                  </p>
                )}
                {hero.buttonText && (
                  <Cta interactive={interactive} className="mt-1">
                    {hero.buttonText}
                  </Cta>
                )}
              </div>
              <div className="relative mr-3 mb-3 @3xl:mr-5 @3xl:mb-5">
                <div
                  className="absolute inset-0 translate-x-3 translate-y-3 rounded-tl-[4rem] rounded-br-[4rem] @3xl:translate-x-5 @3xl:translate-y-5"
                  style={{ backgroundColor: primary }}
                />
                <div className="absolute -top-4 -left-4 size-16 rounded-full @3xl:size-24" style={{ backgroundColor: GOLD }} />
                <div className="relative overflow-hidden rounded-tl-[4rem] rounded-br-[4rem]">{heroImage("aspect-4/5")}</div>
              </div>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about" className={`pb-14 @3xl:pb-24 ${PAD}`}>
          <div className="grid grid-cols-1 gap-8 @2xl:grid-cols-[0.8fr_1.2fr] @2xl:gap-16">
            <div className="flex flex-col items-start gap-4">
              <Kicker color={deep}>Our story</Kicker>
              <h2 className={`${serif.className} text-4xl leading-[1.02] wrap-break-word @2xl:text-6xl`}>{about.title || "About Us"}</h2>
            </div>
            {about.text && (
              <p className="text-base leading-[1.8] wrap-break-word @2xl:text-lg @2xl:leading-[1.8]" style={{ color: MUTED }}>
                <span className={`${serif.className} float-left mt-1 mr-3 text-7xl leading-[0.8] @2xl:text-8xl`} style={{ color: WARM }}>
                  {about.text.charAt(0)}
                </span>
                {about.text.slice(1)}
              </p>
            )}
          </div>
          {about.stats.length > 0 && (
            <div className="mt-12 grid grid-cols-2 border-y-2 @2xl:mt-16 @2xl:auto-cols-fr @2xl:grid-flow-col" style={{ borderColor: INK }}>
              {about.stats.map(stat => (
                <div
                  key={stat.id}
                  className="min-w-0 border-l-2 border-black/15 py-6 pl-5 odd:border-l-0 @2xl:py-8 @2xl:first:border-l-0 @2xl:odd:border-l-2"
                >
                  <div className={`${serif.className} text-5xl leading-none @2xl:text-6xl @4xl:text-7xl`} style={{ color: WARM }}>
                    {stat.value || "0"}
                  </div>
                  <div className="mt-2 text-xs font-bold tracking-[0.16em] uppercase @2xl:text-sm" style={{ color: MUTED }}>
                    {stat.label || "Label"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className={`pb-14 @3xl:pb-24 ${PAD}`}>
          <SectionHead kicker="The people" title={team.title || "Meet Our Team"} subtitle={team.subtitle} deep={deep} />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 @2xl:grid-cols-3 @2xl:gap-x-8 @4xl:grid-cols-4">
            {members.map((member, i) => (
              <div key={member.id} className="flex flex-col">
                <div className="relative pr-3 pb-3 @2xl:pr-4 @2xl:pb-4">
                  <div
                    className="absolute top-3 right-0 bottom-0 left-3 rounded-t-full @2xl:top-4 @2xl:left-4"
                    style={{ backgroundColor: shapeColors[i % 3] }}
                  />
                  <div
                    className="absolute -top-2 -left-2 size-8 rounded-full @2xl:size-10"
                    style={{ backgroundColor: shapeColors[(i + 1) % 3], opacity: 0.9 }}
                  />
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="relative aspect-4/5 w-full rounded-t-full object-cover" />
                  ) : (
                    <div
                      className={`${serif.className} relative flex aspect-4/5 w-full items-center justify-center rounded-t-full text-5xl`}
                      style={{ backgroundColor: SAND, color: deep }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <div className={`${serif.className} text-xl leading-tight wrap-break-word @2xl:text-2xl`}>{member.name || "Team Member"}</div>
                  {member.role && (
                    <div className="mt-1 text-xs font-bold tracking-[0.14em] uppercase" style={{ color: deep }}>
                      {member.role}
                    </div>
                  )}
                  {member.bio && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed" style={{ color: MUTED }}>
                      {member.bio}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery: staggered columns */}
      {gallery.visible && (
        <section id="gallery" className={`pb-14 @3xl:pb-24 ${PAD}`}>
          <SectionHead kicker="Life at school" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} deep={deep} />
          <div className="grid grid-cols-3 items-start gap-2.5 pb-8 @2xl:gap-6 @2xl:pb-16">
            {columns.map((column, c) => (
              <div key={c} className={`flex flex-col gap-2.5 @2xl:gap-6 ${c === 1 ? "translate-y-8 @2xl:translate-y-16" : ""}`}>
                {column.map((image, r) => (
                  <figure key={image.id}>
                    <div
                      className={`overflow-hidden rounded-t-2xl rounded-br-2xl @2xl:rounded-t-3xl @2xl:rounded-br-3xl ${GALLERY_ASPECTS[(c + r) % 3]}`}
                    >
                      {image.url ? (
                        <img src={image.url} alt={image.title || "gallery"} className="size-full object-cover" />
                      ) : (
                        <Placeholder color={primary} className="size-full" />
                      )}
                    </div>
                    {image.title && (
                      <figcaption className={`${serif.className} mt-2 text-sm leading-tight wrap-break-word @2xl:text-lg`} style={{ color: MUTED }}>
                        {image.title}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {mainQuote && (
        <section id="testimonials" className={`relative overflow-hidden py-14 @3xl:py-24 ${PAD}`} style={{ backgroundColor: SAND }}>
          <div className="mb-8 flex flex-col items-start gap-4 @2xl:mb-12">
            <Kicker color={deep}>Kind words</Kicker>
            <h2 className={`${serif.className} text-4xl leading-[1.02] wrap-break-word @2xl:text-6xl`}>{testimonials.title || "What Parents Say"}</h2>
            {testimonials.subtitle && (
              <p className="max-w-2xl text-base @2xl:text-lg" style={{ color: MUTED }}>
                {testimonials.subtitle}
              </p>
            )}
          </div>
          <figure className="relative @3xl:pl-24">
            <span
              aria-hidden
              className={`${serif.className} pointer-events-none block h-20 text-[9rem] leading-[0.9] select-none @3xl:absolute @3xl:top-0 @3xl:left-0 @3xl:h-auto @3xl:text-[12rem]`}
              style={{ color: WARM }}
            >
              “
            </span>
            <blockquote className={`${serif.className} text-2xl leading-[1.25] wrap-break-word @2xl:text-4xl @2xl:leading-[1.2]`}>
              {mainQuote.quote}
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-4">
              {mainQuote.photoUrl ? (
                <img src={mainQuote.photoUrl} alt={mainQuote.author} className="size-14 rounded-full object-cover" />
              ) : (
                <span
                  className={`${serif.className} flex size-14 items-center justify-center rounded-full text-xl text-white`}
                  style={{ backgroundColor: deep }}
                >
                  {initials(mainQuote.author)}
                </span>
              )}
              <span>
                <span className="block text-base font-bold">{mainQuote.author || "Parent"}</span>
                {mainQuote.role && (
                  <span className="block text-sm" style={{ color: MUTED }}>
                    {mainQuote.role}
                  </span>
                )}
              </span>
            </figcaption>
          </figure>
          {otherQuotes.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 border-t-2 pt-8 @2xl:grid-cols-2 @3xl:ml-24" style={{ borderColor: INK }}>
              {otherQuotes.map(item => (
                <figure key={item.id}>
                  <blockquote className={`${serif.className} text-lg leading-snug wrap-break-word @2xl:text-xl`}>“{item.quote}”</blockquote>
                  <figcaption className="mt-3 text-sm font-bold">
                    {item.author || "Parent"}
                    {item.role && (
                      <span className="font-normal" style={{ color: MUTED }}>
                        {" "}
                        · {item.role}
                      </span>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </section>
      )}

      {/* News: magazine */}
      {news.visible && feature && (
        <section id="news" className={`py-14 @3xl:py-24 ${PAD}`}>
          <SectionHead kicker="The bulletin" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} deep={deep} />
          <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-[1.4fr_1fr] @3xl:gap-14">
            <article className="flex flex-col gap-5">
              <div className="overflow-hidden rounded-tl-[3rem]">
                {feature.imageUrl ? (
                  <img src={feature.imageUrl} alt={feature.title} className="aspect-3/2 w-full object-cover" />
                ) : (
                  <Placeholder color={primary} className="aspect-3/2 w-full" />
                )}
              </div>
              {feature.date && (
                <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: deep }}>
                  {feature.date}
                </span>
              )}
              <h3 className={`${serif.className} text-3xl leading-[1.05] wrap-break-word @2xl:text-5xl`}>{feature.title || "News Item"}</h3>
              {feature.body && (
                <p className="line-clamp-4 text-base leading-relaxed wrap-break-word @2xl:text-lg" style={{ color: MUTED }}>
                  {feature.body}
                </p>
              )}
            </article>
            {sideNews.length > 0 && (
              <div className="flex flex-col border-t-2 @3xl:border-t-0" style={{ borderColor: INK }}>
                {sideNews.map((item, i) => (
                  <article
                    key={item.id}
                    className="grid grid-cols-[3.5rem_1fr] gap-4 border-b-2 py-6 @2xl:grid-cols-[5rem_1fr] @3xl:first:pt-0"
                    style={{ borderColor: INK }}
                  >
                    <span className={`${serif.className} text-5xl leading-none @2xl:text-7xl`} style={{ color: i % 2 ? "#A86A00" : WARM }}>
                      {String(i + 2).padStart(2, "0")}
                    </span>
                    <div className="flex min-w-0 flex-col items-start gap-1.5">
                      {item.date && (
                        <span className="text-xs font-bold tracking-[0.18em] uppercase" style={{ color: deep }}>
                          {item.date}
                        </span>
                      )}
                      <h3 className={`${serif.className} text-xl leading-tight wrap-break-word @2xl:text-2xl`}>{item.title || "News Item"}</h3>
                      {item.body && (
                        <p className="line-clamp-2 text-sm leading-relaxed" style={{ color: MUTED }}>
                          {item.body}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <section id="events" className={`pb-14 @3xl:pb-24 ${news.visible && feature ? "" : "pt-14 @3xl:pt-24"} ${PAD}`}>
          <SectionHead kicker="What's on" title={events.title || "Upcoming Events"} subtitle={events.subtitle} deep={deep} />
          <div className="border-b-2" style={{ borderColor: INK }}>
            {eventList.map(item => {
              const date = eventDate(item.date);
              return (
                <article
                  key={item.id}
                  className={`grid gap-x-5 border-t-2 py-6 first:border-t-0 @2xl:gap-x-8 @2xl:py-8 ${
                    date.day ? "grid-cols-[4rem_minmax(0,1fr)] @2xl:grid-cols-[6rem_minmax(0,1fr)]" : "grid-cols-1"
                  }`}
                  style={{ borderColor: INK }}
                >
                  {date.day && (
                    <div className="flex flex-col items-start">
                      <span className={`${serif.className} text-5xl leading-none @2xl:text-7xl`} style={{ color: WARM }}>
                        {date.day}
                      </span>
                      <span className="mt-1 text-xs font-bold tracking-[0.18em] uppercase" style={{ color: deep }}>
                        {date.month} {date.year}
                      </span>
                    </div>
                  )}
                  <div className="flex min-w-0 flex-col items-start gap-2">
                    {!date.day && date.long && (
                      <span className="text-xs font-bold tracking-[0.18em] wrap-break-word uppercase" style={{ color: deep }}>
                        {date.long}
                      </span>
                    )}
                    <h3 className={`${serif.className} text-2xl leading-tight wrap-break-word @2xl:text-3xl`}>{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium" style={{ color: MUTED }}>
                        {item.time && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Clock className="size-4 shrink-0" />
                            <span className="wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <MapPin className="size-4 shrink-0" />
                            <span className="wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="text-base leading-relaxed wrap-break-word" style={{ color: MUTED }}>
                        {item.description}
                      </p>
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
        <section id="admissions" className="px-3 pb-14 @3xl:px-8 @3xl:pb-24">
          <div
            className="relative overflow-hidden rounded-tl-[3rem] rounded-br-[3rem] px-5 py-10 @3xl:rounded-tl-[5rem] @3xl:rounded-br-[5rem] @3xl:px-14 @3xl:py-16"
            style={{ backgroundColor: deep, color: PAPER }}
          >
            <div className="absolute -top-10 -right-10 size-32 rounded-full @2xl:size-52" style={{ backgroundColor: GOLD }} />
            <div className="relative grid grid-cols-1 gap-10 @3xl:grid-cols-[1fr_1fr] @3xl:gap-16">
              <div className="flex flex-col items-start gap-5">
                <Kicker color={GOLD} rule={GOLD}>
                  Admissions
                </Kicker>
                <h2 className={`${serif.className} text-4xl leading-[1.02] wrap-break-word @2xl:text-6xl`}>{admissions.title || "Admissions"}</h2>
                {admissions.description && (
                  <p className="text-base leading-relaxed wrap-break-word opacity-90 @2xl:text-lg">{admissions.description}</p>
                )}
                {requirements.length > 0 && (
                  <ul className="mt-2 flex flex-col gap-3">
                    {requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm font-medium wrap-break-word @2xl:text-base">
                        <span
                          className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: GOLD, color: INK }}
                        >
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                        {req}
                      </li>
                    ))}
                  </ul>
                )}
                {admissions.buttonText && (
                  <div className="mt-3">
                    <Cta interactive={interactive} background={GOLD} color={INK}>
                      {admissions.buttonText}
                    </Cta>
                  </div>
                )}
              </div>
              {classRows.length > 0 && (
                <div className="flex flex-col self-end">
                  {classRows.map(row => (
                    <div key={row.id} className="flex items-end justify-between gap-4 border-t border-white/30 py-5 last:border-b">
                      <div className="min-w-0">
                        <div className={`${serif.className} text-2xl leading-tight wrap-break-word @2xl:text-3xl`}>{row.name || "Class"}</div>
                        {row.ageRange && <div className="mt-1 text-sm opacity-80">Ages {row.ageRange}</div>}
                      </div>
                      {row.spots && (
                        <div className="shrink-0 rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: GOLD, color: INK }}>
                          {row.spots} spots
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <section id="faq" className={`pb-14 @3xl:pb-24 ${admissions.visible ? "" : "pt-14 @3xl:pt-24"} ${PAD}`}>
          <SectionHead kicker="Good to know" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} deep={deep} />
          <div className="border-b-2" style={{ borderColor: INK }}>
            {faqList.map((item, i) => (
              <details key={item.id} open={i === 0} className="group border-t-2 first:border-t-0" style={{ borderColor: INK }}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current @2xl:py-6 [&::-webkit-details-marker]:hidden">
                  <span className={`${serif.className} min-w-0 text-xl leading-snug wrap-break-word @2xl:text-3xl`}>{item.question}</span>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: GOLD, color: INK }}>
                    <Plus className="size-4 group-open:hidden" strokeWidth={3} />
                    <Minus className="hidden size-4 group-open:block" strokeWidth={3} />
                  </span>
                </summary>
                {item.answer && (
                  <div
                    className="pr-12 pb-6 text-base leading-relaxed wrap-break-word whitespace-pre-line @2xl:pr-16 @2xl:pb-8 @2xl:text-lg"
                    style={{ color: MUTED }}
                  >
                    {item.answer}
                  </div>
                )}
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className={`pb-14 @3xl:pb-24 ${PAD}`}>
          <div className="grid grid-cols-1 gap-8 @3xl:grid-cols-[0.8fr_1.2fr] @3xl:gap-16">
            <div className="flex flex-col items-start gap-4">
              <Kicker color={deep}>Come say hello</Kicker>
              <h2 className={`${serif.className} text-4xl leading-[1.02] wrap-break-word @2xl:text-6xl`}>{contact.title || "Contact Us"}</h2>
            </div>
            <div className="border-b-2" style={{ borderColor: INK }}>
              {contact.address && (
                <ContactRow icon={<MapPin className="size-4" />} label="Visit">
                  {contact.address}
                </ContactRow>
              )}
              {contact.phones.some(p => p.value) && (
                <ContactRow icon={<Phone className="size-4" />} label="Call">
                  {contact.phones
                    .filter(p => p.value)
                    .map(p => (
                      <div key={p.id}>{p.value}</div>
                    ))}
                </ContactRow>
              )}
              {contact.email && (
                <ContactRow icon={<Mail className="size-4" />} label="Email">
                  {contact.email}
                </ContactRow>
              )}
              {contact.officeHours.some(h => h.value) && (
                <ContactRow icon={<Clock className="size-4" />} label="Hours">
                  {contact.officeHours
                    .filter(h => h.value)
                    .map(h => (
                      <div key={h.id}>{h.value}</div>
                    ))}
                </ContactRow>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer className={`py-10 @2xl:py-14 ${PAD}`} style={{ backgroundColor: dark, color: PAPER }}>
          <div className="flex flex-col gap-6 @2xl:flex-row @2xl:items-end @2xl:justify-between">
            <div className="min-w-0">
              <div className={`${serif.className} text-3xl leading-tight wrap-break-word @2xl:text-5xl`}>{schoolName}</div>
              {schoolIdentity.motto && (
                <div className="mt-2 text-sm font-bold tracking-[0.2em] uppercase" style={{ color: GOLD }}>
                  {schoolIdentity.motto}
                </div>
              )}
            </div>
            <div className="text-xs wrap-break-word opacity-75 @2xl:text-right @2xl:text-sm">
              © {FALLBACK_YEAR} {footer.text || schoolName}. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
