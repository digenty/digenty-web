"use client";

/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Clock, ImageIcon, Mail, MapPin, Minus, Phone, Plus, Quote } from "lucide-react";
import { Outfit } from "next/font/google";
import { FALLBACK_YEAR, PARENT_LOGIN_HREF, eventDate, eventItems, faqItems, initials, shade, teamMembers, testimonialItems, tint } from "./shared";
import { TemplateProps } from "./types";

const outfit = Outfit({ subsets: ["latin"], display: "swap" });

const INK = "#14121f";
const CREAM = "#fff8ec";
const CORAL = "#FF5C5C";
const SUN = "#FFB703";
const TEAL = "#2EC4B6";
const VIOLET = "#5B3FE0";

interface Swatch {
  bg: string;
  fg: string;
  /** Colour for decorative shapes that sit on this swatch. */
  accent: string;
}

// Every swatch keeps its text at WCAG AA: dark ink on the light colours, white on the deep ones.
const swatches = (primary: string): Swatch[] => [
  { bg: CORAL, fg: INK, accent: INK },
  { bg: SUN, fg: INK, accent: CORAL },
  { bg: TEAL, fg: INK, accent: CREAM },
  { bg: VIOLET, fg: "#fff", accent: SUN },
  { bg: shade(primary, 60), fg: "#fff", accent: SUN },
  { bg: tint(primary, 16), fg: INK, accent: primary },
];

type ShapeKind = "circle" | "half" | "triangle" | "diamond" | "ring" | "squiggle";

const Shape = ({ kind, color, className = "" }: { kind: ShapeKind; color: string; className?: string }) => {
  const base = `pointer-events-none absolute ${className}`;
  switch (kind) {
    case "circle":
      return <span aria-hidden className={`${base} rounded-full`} style={{ backgroundColor: color }} />;
    case "half":
      return <span aria-hidden className={`${base} rounded-t-full`} style={{ backgroundColor: color }} />;
    case "triangle":
      return <span aria-hidden className={base} style={{ backgroundColor: color, clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }} />;
    case "diamond":
      return <span aria-hidden className={`${base} rotate-45 rounded-lg`} style={{ backgroundColor: color }} />;
    case "ring":
      return <span aria-hidden className={`${base} rounded-full border-[6px]`} style={{ borderColor: color }} />;
    default:
      return (
        <svg aria-hidden viewBox="0 0 80 24" fill="none" className={base} stroke={color} strokeWidth="5" strokeLinecap="round">
          <path d="M4 12c8-12 12-12 18 0s10 12 18 0 12-12 18 0 10 12 16 0" />
        </svg>
      );
  }
};

const Tile = ({ swatch, className = "", children }: { swatch: Swatch; className?: string; children: React.ReactNode }) => (
  <div className={`relative overflow-hidden rounded-3xl @2xl:rounded-[2rem] ${className}`} style={{ backgroundColor: swatch.bg, color: swatch.fg }}>
    {children}
  </div>
);

const Placeholder = ({ swatch, className = "" }: { swatch: Swatch; className?: string }) => (
  <div className={`relative flex items-center justify-center overflow-hidden ${className}`} style={{ backgroundColor: swatch.bg }}>
    <Shape kind="circle" color={swatch.accent} className="-right-4 -bottom-4 size-16 opacity-40" />
    <ImageIcon className="relative size-8" style={{ color: swatch.fg, opacity: 0.7 }} />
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
  const classes = `inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold @2xl:px-7 @2xl:py-4 @2xl:text-base ${className}`;
  const style = { backgroundColor: background, color };
  const content = (
    <>
      {children}
      <ArrowUpRight className="size-4 @2xl:size-5" />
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

const SectionHead = ({ kicker, title, subtitle, swatch }: { kicker: string; title: string; subtitle?: string; swatch: Swatch }) => (
  <div className="mb-8 flex flex-col items-start gap-3 @2xl:mb-12">
    <span
      className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold tracking-widest uppercase"
      style={{ backgroundColor: swatch.bg, color: swatch.fg }}
    >
      <span className="size-2 rounded-full" style={{ backgroundColor: swatch.fg }} />
      {kicker}
    </span>
    <h2 className="text-3xl leading-[1.05] font-extrabold tracking-tight wrap-break-word @2xl:text-6xl">{title}</h2>
    {subtitle && <p className="max-w-2xl text-sm leading-relaxed wrap-break-word text-zinc-700 @2xl:text-lg">{subtitle}</p>}
  </div>
);

const ContactTile = ({ icon, label, swatch, children }: { icon: React.ReactNode; label: string; swatch: Swatch; children: React.ReactNode }) => (
  <Tile swatch={swatch} className="p-5 @2xl:p-7">
    <Shape kind="circle" color={swatch.accent} className="-top-6 -right-6 size-20 opacity-30" />
    <span className="relative flex size-11 items-center justify-center rounded-2xl" style={{ backgroundColor: swatch.fg, color: swatch.bg }}>
      {icon}
    </span>
    <div className="relative mt-5 text-xs font-bold tracking-widest uppercase opacity-80">{label}</div>
    <div className="relative mt-1 text-base font-semibold wrap-break-word @2xl:text-lg">{children}</div>
  </Tile>
);

const GALLERY_SPANS = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-2",
  "col-span-1 row-span-1",
  "col-span-2 row-span-1",
  "col-span-1 row-span-1",
];
const GALLERY_RADII = ["rounded-3xl", "rounded-[2.5rem]", "rounded-t-[999px] rounded-b-3xl", "rounded-3xl", "rounded-[2rem]", "rounded-full"];

export const MosaicTemplate = ({ config, interactive = false }: TemplateProps) => {
  const { schoolIdentity, theme, hero, about, team, gallery, testimonials, news, events, faq, admissions, contact, footer } = config;
  const members = teamMembers(config);
  const quotes = testimonialItems(config);
  const eventList = eventItems(config);
  const faqList = faqItems(config);
  const primary = theme.primaryColor || "#437dfc";
  const pal = swatches(primary);
  const [coral, sun, teal, violet, brand, brandSoft] = pal;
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

  const wrap = "px-4 @3xl:px-10";
  const section = `${wrap} pb-14 @3xl:pb-24`;
  const heroImage = (className: string) =>
    hero.backgroundImageUrl ? (
      <img src={hero.backgroundImageUrl} alt="hero" className={`size-full object-cover ${className}`} />
    ) : (
      <Placeholder swatch={brandSoft} className={`size-full ${className}`} />
    );

  const headline = (
    <>
      <h1 className="text-4xl leading-[0.98] font-extrabold tracking-tight wrap-break-word @2xl:text-7xl">
        {hero.headline || "Welcome to our school"}
      </h1>
      {hero.subtitle && <p className="max-w-xl text-sm leading-relaxed wrap-break-word opacity-90 @2xl:text-lg">{hero.subtitle}</p>}
      {hero.buttonText && (
        <Cta interactive={interactive} background={INK} className="mt-1">
          {hero.buttonText}
        </Cta>
      )}
    </>
  );

  return (
    <div className={`${outfit.className} w-full overflow-hidden`} style={{ backgroundColor: CREAM, color: INK }}>
      {/* Navbar */}
      <header className={`${wrap} flex items-center justify-between gap-3 py-4 @3xl:py-6`}>
        <div className="flex min-w-0 items-center gap-2.5">
          {schoolIdentity.logoUrl ? (
            <img src={schoolIdentity.logoUrl} alt="logo" className="size-10 shrink-0 rounded-2xl object-cover" />
          ) : (
            <div
              className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-lg font-extrabold text-white"
              style={{ backgroundColor: brand.bg }}
            >
              <Shape kind="circle" color={SUN} className="-right-2 -bottom-2 size-5" />
              <span className="relative">{name.charAt(0)}</span>
            </div>
          )}
          <span className="truncate text-base font-extrabold tracking-tight @2xl:text-xl">{name}</span>
        </div>
        <nav className="hidden items-center gap-1 rounded-2xl bg-white p-1.5 text-sm font-semibold @4xl:flex">
          {navLinks.map((link, i) =>
            interactive ? (
              <a
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-2 hover:bg-(--hover)"
                style={{ "--hover": pal[i % pal.length].bg } as React.CSSProperties}
              >
                {link.label}
              </a>
            ) : (
              <span key={link.href} className="rounded-xl px-3 py-2">
                {link.label}
              </span>
            ),
          )}
        </nav>
        <div className="hidden shrink-0 @xl:block">
          <Cta interactive={interactive} background={INK} className="px-5! py-2.5! text-sm!">
            {hero.buttonText || "Apply Now"}
          </Cta>
        </div>
      </header>

      {/* Hero */}
      {hero.visible &&
        (hero.layout === "full-image" ? (
          <section className={`${wrap} pb-14 @3xl:pb-24`}>
            <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4 @2xl:gap-4">
              <div className="relative col-span-2 min-h-96 overflow-hidden rounded-3xl @2xl:col-span-4 @2xl:min-h-150 @2xl:rounded-[2.5rem]">
                <div className="absolute inset-0">{heroImage("")}</div>
                <Tile
                  swatch={brand}
                  className="absolute inset-x-3 bottom-3 flex flex-col items-start gap-4 p-6 @2xl:inset-x-auto @2xl:bottom-6 @2xl:left-6 @2xl:w-[60%] @2xl:max-w-2xl @2xl:gap-5 @2xl:p-10"
                >
                  <Shape kind="half" color={SUN} className="-top-1 right-6 h-8 w-16 rotate-180 @2xl:h-12 @2xl:w-24" />
                  <span className="relative text-xs font-bold tracking-widest uppercase opacity-80">
                    {schoolIdentity.motto || "Learn without limits"}
                  </span>
                  <div className="relative flex flex-col items-start gap-4 @2xl:gap-5">{headline}</div>
                </Tile>
                <Shape kind="circle" color={CORAL} className="top-5 right-5 size-14 @2xl:top-8 @2xl:right-8 @2xl:size-24" />
                <Shape kind="triangle" color={SUN} className="top-24 right-12 size-8 @2xl:top-40 @2xl:right-24 @2xl:size-14" />
              </div>
              <Tile swatch={sun} className="h-24 @2xl:h-36">
                <Shape kind="half" color={INK} className="bottom-0 left-4 h-10 w-20 @2xl:h-16 @2xl:w-32" />
              </Tile>
              <Tile swatch={teal} className="h-24 @2xl:h-36">
                <Shape kind="ring" color={INK} className="top-4 right-4 size-14 @2xl:size-20" />
              </Tile>
              <Tile swatch={violet} className="h-24 @2xl:h-36">
                <Shape kind="squiggle" color={SUN} className="top-1/2 left-4 w-24 -translate-y-1/2 @2xl:w-36" />
              </Tile>
              <Tile swatch={coral} className="h-24 @2xl:h-36">
                <Shape kind="triangle" color={INK} className="right-4 bottom-0 size-14 @2xl:size-24" />
              </Tile>
            </div>
          </section>
        ) : (
          <section className={`${wrap} pb-14 @3xl:pb-24`}>
            <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-6 @2xl:gap-4">
              <Tile swatch={brand} className="col-span-2 flex flex-col items-start gap-4 p-6 @2xl:col-span-4 @2xl:gap-6 @2xl:p-12">
                <Shape kind="circle" color={SUN} className="-top-10 -right-10 size-32 @2xl:-top-16 @2xl:-right-16 @2xl:size-52" />
                <Shape kind="squiggle" color={CORAL} className="right-6 bottom-6 w-20 @2xl:w-32" />
                <span className="relative rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold tracking-widest uppercase">
                  {schoolIdentity.motto || "Learn without limits"}
                </span>
                <div className="relative flex flex-col items-start gap-4 @2xl:gap-6">{headline}</div>
              </Tile>
              <div className="col-span-2 h-72 overflow-hidden rounded-t-[999px] rounded-b-3xl @2xl:h-auto @2xl:min-h-120 @2xl:rounded-b-[2rem]">
                {heroImage("")}
              </div>
              <Tile swatch={sun} className="col-span-1 h-28 @2xl:col-span-2 @2xl:h-36">
                <Shape kind="half" color={INK} className="bottom-0 left-4 h-10 w-20 @2xl:h-14 @2xl:w-28" />
              </Tile>
              <Tile swatch={teal} className="col-span-1 h-28 @2xl:col-span-2 @2xl:h-36">
                <Shape kind="diamond" color={INK} className="top-6 right-6 size-10 @2xl:size-14" />
              </Tile>
              <Tile swatch={coral} className="col-span-2 h-20 @2xl:col-span-2 @2xl:h-36">
                <Shape kind="triangle" color={INK} className="right-6 bottom-0 size-12 @2xl:size-20" />
                <Shape kind="circle" color={CREAM} className="top-4 left-6 size-8 @2xl:size-12" />
              </Tile>
            </div>
          </section>
        ))}

      {/* About */}
      {about.visible && (
        <section id="about" className={section}>
          <SectionHead kicker="About us" title={about.title || "About Us"} swatch={teal} />
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4 @2xl:gap-4">
            {about.text && (
              <div className="relative col-span-2 overflow-hidden rounded-3xl bg-white p-6 @2xl:col-span-4 @2xl:rounded-[2rem] @2xl:p-10">
                <Shape kind="squiggle" color={tint(primary, 35)} className="top-6 right-6 hidden w-28 @2xl:block" />
                <p className="relative max-w-3xl text-base leading-relaxed wrap-break-word @2xl:text-xl @2xl:leading-relaxed">{about.text}</p>
              </div>
            )}
            {about.stats.map((stat, i) => {
              const swatch = pal[(i + 1) % pal.length];
              const kinds: ShapeKind[] = ["circle", "triangle", "half", "diamond"];
              return (
                <Tile key={stat.id} swatch={swatch} className="flex min-h-36 flex-col justify-end p-5 @2xl:min-h-52 @2xl:p-7">
                  <Shape kind={kinds[i % kinds.length]} color={swatch.accent} className="top-4 right-4 size-10 opacity-60 @2xl:size-16" />
                  <div className="relative text-4xl leading-none font-black tracking-tight wrap-break-word @2xl:text-6xl">{stat.value || "0"}</div>
                  <div className="relative mt-2 text-sm font-semibold wrap-break-word @2xl:text-base">{stat.label || "Label"}</div>
                </Tile>
              );
            })}
          </div>
        </section>
      )}

      {/* Team */}
      {members.length > 0 && (
        <section id="team" className={section}>
          <SectionHead kicker="Our people" title={team.title || "Meet Our Team"} subtitle={team.subtitle} swatch={coral} />
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4 @2xl:gap-4">
            {members.map((member, i) => {
              const swatch = pal[i % pal.length];
              const frame = ["rounded-full", "rounded-3xl", "rounded-t-[999px] rounded-b-2xl", "rounded-[2.5rem]"][i % 4];
              return (
                <Tile key={member.id} swatch={swatch} className="flex flex-col p-3 @2xl:p-5">
                  <Shape kind="circle" color={swatch.accent} className="-top-6 -right-6 size-16 opacity-30" />
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className={`relative aspect-square w-full object-cover ${frame}`} />
                  ) : (
                    <div
                      className={`relative flex aspect-square w-full items-center justify-center text-4xl font-black ${frame}`}
                      style={{ backgroundColor: swatch.fg, color: swatch.bg }}
                    >
                      {initials(member.name)}
                    </div>
                  )}
                  <div className="relative px-1 pt-4 pb-1">
                    <div className="text-base leading-tight font-extrabold wrap-break-word @2xl:text-xl">{member.name || "Team Member"}</div>
                    {member.role && <div className="mt-0.5 text-xs font-semibold wrap-break-word opacity-85 @2xl:text-sm">{member.role}</div>}
                    {member.bio && <p className="mt-2 line-clamp-3 text-xs leading-relaxed wrap-break-word opacity-90 @2xl:text-sm">{member.bio}</p>}
                  </div>
                </Tile>
              );
            })}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.visible && (
        <section id="gallery" className={section}>
          <SectionHead kicker="Life at school" title={gallery.title || "Gallery"} subtitle={gallery.subtitle} swatch={sun} />
          <div className="grid grid-flow-dense auto-rows-[7rem] grid-cols-2 gap-3 @2xl:auto-rows-[10.5rem] @2xl:grid-cols-4 @2xl:gap-4">
            {gallery.images.map((image, i) => (
              <div
                key={image.id}
                className={`relative overflow-hidden ${GALLERY_SPANS[i % GALLERY_SPANS.length]} ${GALLERY_RADII[i % GALLERY_RADII.length]}`}
              >
                {image.url ? (
                  <img src={image.url} alt={image.title || "gallery"} className="size-full object-cover" />
                ) : (
                  <Placeholder swatch={pal[i % pal.length]} className="size-full" />
                )}
                {image.title && (
                  <span className="absolute bottom-3 left-1/2 max-w-[85%] -translate-x-1/2 truncate rounded-full bg-white px-3 py-1 text-xs font-bold">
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
        <section id="testimonials" className={section}>
          <SectionHead kicker="Loved by families" title={testimonials.title || "What Parents Say"} subtitle={testimonials.subtitle} swatch={violet} />
          <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-3 @2xl:gap-4">
            {quotes.map((item, i) => {
              const swatch = pal[(i + 3) % pal.length];
              return (
                <Tile key={item.id} swatch={swatch} className="flex flex-col p-6 @2xl:p-8">
                  <Quote className="relative size-9 opacity-60 @2xl:size-12" />
                  <blockquote className="relative mt-3 flex-1 text-lg leading-snug font-semibold wrap-break-word @2xl:text-xl">
                    {item.quote}
                  </blockquote>
                  <figcaption className="relative mt-6 flex items-center gap-3">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.author} className="size-12 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span
                        className="flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-black"
                        style={{ backgroundColor: swatch.fg, color: swatch.bg }}
                      >
                        {initials(item.author)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold wrap-break-word">{item.author || "Parent"}</span>
                      {item.role && <span className="block text-xs wrap-break-word opacity-85">{item.role}</span>}
                    </span>
                  </figcaption>
                </Tile>
              );
            })}
          </div>
        </section>
      )}

      {/* News */}
      {news.visible && (
        <section id="news" className={section}>
          <SectionHead kicker="Newsroom" title={news.title || "Latest News & Updates"} subtitle={news.subtitle} swatch={brandSoft} />
          <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-4">
            {news.items.map((item, i) => {
              const swatch = pal[(i + 2) % pal.length];
              return (
                <article key={item.id} className="flex flex-col overflow-hidden rounded-3xl bg-white p-3 @2xl:rounded-[2rem] @2xl:p-4">
                  <div className="overflow-hidden rounded-2xl @2xl:rounded-3xl">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover @2xl:h-52" />
                    ) : (
                      <Placeholder swatch={swatch} className="h-44 w-full @2xl:h-52" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col items-start gap-2 px-2 pt-4 pb-2">
                    {item.date && (
                      <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: swatch.bg, color: swatch.fg }}>
                        {item.date}
                      </span>
                    )}
                    <h3 className="text-lg leading-tight font-extrabold tracking-tight wrap-break-word @2xl:text-2xl">{item.title || "News Item"}</h3>
                    {item.body && <p className="line-clamp-3 text-sm leading-relaxed wrap-break-word text-zinc-700 @2xl:text-base">{item.body}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Events */}
      {eventList.length > 0 && (
        <section id="events" className={section}>
          <SectionHead kicker="What's on" title={events.title || "Upcoming Events"} subtitle={events.subtitle} swatch={teal} />
          <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2 @2xl:gap-4">
            {eventList.map((item, i) => {
              const swatch = pal[(i + 1) % pal.length];
              const date = eventDate(item.date);
              return (
                <Tile key={item.id} swatch={swatch} className="flex gap-4 p-5 @2xl:p-6 @2xl:[&:last-child:nth-child(odd)]:col-span-2">
                  <Shape kind="circle" color={swatch.accent} className="-top-6 -right-6 size-20 opacity-30" />
                  {date.day && (
                    <div
                      className="relative flex size-18 shrink-0 flex-col items-center justify-center self-start rounded-2xl @2xl:size-20"
                      style={{ backgroundColor: swatch.fg, color: swatch.bg }}
                    >
                      <span className="text-3xl leading-none font-black @2xl:text-4xl">{date.day}</span>
                      <span className="mt-0.5 text-xs font-bold tracking-widest uppercase">{date.month}</span>
                    </div>
                  )}
                  <div className="relative min-w-0 flex-1">
                    {!date.day && date.long && (
                      <div className="mb-1 text-xs font-bold tracking-widest wrap-break-word uppercase opacity-85">{date.long}</div>
                    )}
                    <h3 className="text-xl leading-tight font-extrabold tracking-tight wrap-break-word @2xl:text-2xl">{item.title}</h3>
                    {(item.time || item.location) && (
                      <div className="mt-2 flex flex-col gap-1 text-sm font-semibold">
                        {item.time && (
                          <span className="flex items-start gap-2">
                            <Clock className="mt-0.5 size-4 shrink-0" />
                            <span className="min-w-0 wrap-break-word">{item.time}</span>
                          </span>
                        )}
                        {item.location && (
                          <span className="flex items-start gap-2">
                            <MapPin className="mt-0.5 size-4 shrink-0" />
                            <span className="min-w-0 wrap-break-word">{item.location}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-3 text-sm leading-relaxed wrap-break-word whitespace-pre-line opacity-90 @2xl:text-base">{item.description}</p>
                    )}
                  </div>
                </Tile>
              );
            })}
          </div>
        </section>
      )}

      {/* Admissions */}
      {admissions.visible && (
        <section id="admissions" className={section}>
          <div
            className="relative overflow-hidden rounded-3xl px-5 py-10 text-white @2xl:rounded-[2.5rem] @3xl:px-14 @3xl:py-16"
            style={{ backgroundColor: INK }}
          >
            <Shape kind="circle" color={CORAL} className="-top-12 -right-12 size-36 @2xl:size-60" />
            <Shape kind="half" color={TEAL} className="top-24 right-10 h-8 w-16 @2xl:top-44 @2xl:h-14 @2xl:w-28" />
            <Shape kind="triangle" color={SUN} className="top-6 right-32 size-8 @2xl:top-12 @2xl:right-72 @2xl:size-14" />
            <div className="relative flex flex-col items-start gap-4 @2xl:max-w-2xl @2xl:gap-5">
              <span className="rounded-full px-3.5 py-1.5 text-xs font-bold tracking-widest uppercase" style={{ backgroundColor: SUN, color: INK }}>
                Admissions
              </span>
              <h2 className="text-3xl leading-[1.02] font-extrabold tracking-tight wrap-break-word @2xl:text-6xl">
                {admissions.title || "Admissions"}
              </h2>
              {admissions.description && (
                <p className="text-sm leading-relaxed wrap-break-word text-white/85 @2xl:text-lg">{admissions.description}</p>
              )}
            </div>

            {admissions.requirements && (
              <div className="relative mt-8 flex flex-wrap gap-2">
                {admissions.requirements
                  .split(",")
                  .map(part => part.trim())
                  .filter(Boolean)
                  .map((req, i) => (
                    <span
                      key={i}
                      className="rounded-xl px-4 py-2 text-sm font-semibold wrap-break-word"
                      style={{ backgroundColor: pal[i % 4].bg, color: pal[i % 4].fg }}
                    >
                      {req}
                    </span>
                  ))}
              </div>
            )}

            {admissions.classes.some(c => c.name || c.ageRange || c.spots) && (
              <div className="relative mt-8 grid grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:grid-cols-3 @2xl:gap-4">
                {admissions.classes
                  .filter(c => c.name || c.ageRange || c.spots)
                  .map((row, i) => (
                    <div key={row.id} className="flex items-end justify-between gap-3 rounded-3xl p-5" style={{ backgroundColor: CREAM, color: INK }}>
                      <div className="min-w-0">
                        <div className="text-lg font-extrabold tracking-tight wrap-break-word">{row.name || "Class"}</div>
                        {row.ageRange && <div className="text-sm text-zinc-700">Ages {row.ageRange}</div>}
                      </div>
                      {row.spots && (
                        <div
                          className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold"
                          style={{ backgroundColor: pal[(i + 1) % 4].bg, color: pal[(i + 1) % 4].fg }}
                        >
                          {row.spots} spots
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {admissions.buttonText && (
              <div className="relative mt-8">
                <Cta interactive={interactive} background={SUN} color={INK}>
                  {admissions.buttonText}
                </Cta>
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqList.length > 0 && (
        <section id="faq" className={section}>
          <SectionHead kicker="Good to know" title={faq.title || "Frequently Asked Questions"} subtitle={faq.subtitle} swatch={violet} />
          <div className="flex max-w-4xl flex-col gap-3">
            {faqList.map((item, i) => {
              const swatch = pal[i % 4];
              return (
                <details key={item.id} open={i === 0} className="group rounded-3xl bg-white @2xl:rounded-[2rem]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 @2xl:rounded-[2rem] @2xl:p-6 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 text-base leading-snug font-extrabold wrap-break-word @2xl:text-xl">{item.question}</span>
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: swatch.bg, color: swatch.fg }}
                    >
                      <Plus className="size-4 group-open:hidden" strokeWidth={3} />
                      <Minus className="hidden size-4 group-open:block" strokeWidth={3} />
                    </span>
                  </summary>
                  {item.answer && (
                    <p className="px-4 pb-5 text-sm leading-relaxed wrap-break-word whitespace-pre-line text-zinc-700 @2xl:px-6 @2xl:pb-6 @2xl:text-base">
                      {item.answer}
                    </p>
                  )}
                </details>
              );
            })}
          </div>
        </section>
      )}

      {/* Contact */}
      {contact.visible && (
        <section id="contact" className={section}>
          <SectionHead kicker="Say hello" title={contact.title || "Contact Us"} swatch={teal} />
          <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @2xl:gap-4">
            {contact.address && (
              <ContactTile icon={<MapPin className="size-5" />} label="Visit" swatch={coral}>
                {contact.address}
              </ContactTile>
            )}
            {contact.phones.some(p => p.value) && (
              <ContactTile icon={<Phone className="size-5" />} label="Call" swatch={sun}>
                {contact.phones
                  .filter(p => p.value)
                  .map(p => (
                    <div key={p.id}>{p.value}</div>
                  ))}
              </ContactTile>
            )}
            {contact.email && (
              <ContactTile icon={<Mail className="size-5" />} label="Email" swatch={teal}>
                {contact.email}
              </ContactTile>
            )}
            {contact.officeHours.some(h => h.value) && (
              <ContactTile icon={<Clock className="size-5" />} label="Hours" swatch={violet}>
                {contact.officeHours
                  .filter(h => h.value)
                  .map(h => (
                    <div key={h.id}>{h.value}</div>
                  ))}
              </ContactTile>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      {footer.visible && (
        <footer
          className="relative overflow-hidden px-5 py-10 text-center text-xs text-white/80 @2xl:px-12 @2xl:text-sm"
          style={{ backgroundColor: INK }}
        >
          <div className="mb-5 flex items-center justify-center gap-2" aria-hidden>
            <span className="size-4 rounded-full" style={{ backgroundColor: CORAL }} />
            <span className="size-4 rounded-md" style={{ backgroundColor: SUN }} />
            <span className="h-4 w-8 rounded-t-full" style={{ backgroundColor: TEAL }} />
            <span className="size-4" style={{ backgroundColor: VIOLET, clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }} />
            <span className="size-4 rounded-full" style={{ backgroundColor: primary }} />
          </div>
          <div className="mb-2 text-xl font-extrabold tracking-tight wrap-break-word text-white @2xl:text-3xl">{name}</div>© {FALLBACK_YEAR}{" "}
          {footer.text || name}. All rights reserved.
        </footer>
      )}
    </div>
  );
};
