import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Trophy, X } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import ProjectMedia from "@/components/ui/ProjectMedia";
import SectionLabel from "@/components/project/SectionLabel";
import ExternalRedirect from "@/components/ExternalRedirect";
import { findProject, projects, type Media, type Project } from "@/data/projects";

const ease = [0.4, 0, 0.2, 1] as const;
const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease },
};

export default function ProjectPage() {
  const { slug } = useParams();
  const project = findProject(slug);

  useEffect(() => {
    document.title = project ? `${project.title} — Bảo Trương` : "Project not found — Bảo Trương";
    return () => { document.title = "Bảo Trương — Robotics & Mechatronics Engineer"; };
  }, [project]);

  if (!project) return <NotFound />;
  // Apps live on their own designed site.
  if (project.site) return <ExternalRedirect to={project.site} />;
  // Keyed so every bit of page state (lightbox, release fetch) resets on prev/next.
  return <ProjectView key={project.slug} project={project} />;
}

function ProjectView({ project: p }: { project: Project }) {
  const [lightbox, setLightbox] = useState<Media | null>(null);
  const index = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const gallery = p.media.length ? p.media : p.cover ? [p.cover] : [];

  return (
    <div className="relative z-10 min-h-screen text-white">
      <Nav />

      <main className="max-w-5xl mx-auto px-6 pt-32 md:pt-40 pb-24">
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease }} className="mb-10">
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-white/35 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> All projects
          </Link>
        </motion.div>

        {/* Header */}
        <motion.header initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05, ease }}>
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="font-mono text-[0.68rem] tracking-[0.14em] uppercase text-accent-lit mr-1">{p.kind}</span>
            {p.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
          </div>
          <h1 className="font-serif font-bold leading-[0.92]" style={{ fontSize: "clamp(48px, 8vw, 104px)" }}>
            {p.title}
          </h1>
          <p className="font-serif italic text-accent-lit/90 mt-3" style={{ fontSize: "clamp(20px, 2.6vw, 30px)" }}>{p.tagline}</p>
          <p className="text-white/60 leading-[1.75] text-base md:text-lg mt-6 max-w-3xl">{p.description}</p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-9">
            {p.links.live && (
              <Button size="lg" variant="default" className="gap-2" asChild>
                <a href={p.links.live} target="_blank" rel="noreferrer"><ArrowUpRight className="w-4 h-4" /> Visit live</a>
              </Button>
            )}
            {p.links.code && (
              <Button size="lg" variant="outline" className="gap-2" asChild>
                <a href={p.links.code} target="_blank" rel="noreferrer"><Github className="w-4 h-4" /> {p.links.codeLabel ?? "GitHub"}</a>
              </Button>
            )}
          </div>
        </motion.header>

        {/* Cover */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="relative mt-14 aspect-[16/9] rounded-3xl overflow-hidden border border-white/[0.08] bg-[#080808]"
        >
          <ProjectMedia media={p.cover ?? gallery[0]} project={p} eager fit={p.cover?.fit} className="absolute inset-0" />
        </motion.div>

        {p.award && (
          <motion.div {...reveal} className="flex items-center gap-4 rounded-2xl px-5 py-4 mt-8 border border-gold/30"
            style={{ background: "linear-gradient(120deg, rgba(245,181,68,0.16) 0%, rgba(245,181,68,0.03) 70%)" }}
          >
            <span className="w-11 h-11 rounded-full bg-gradient-to-br from-gold-lit to-gold flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(245,181,68,0.35)]">
              <Trophy className="w-5 h-5 text-black/80" />
            </span>
            <div>
              <p className="font-serif font-bold text-xl md:text-2xl text-gold-lit leading-tight">
                {p.award.place}<span className="text-white/70 font-normal italic"> · {p.award.title}</span>
              </p>
              <p className="font-mono text-[0.66rem] tracking-[0.14em] uppercase text-white/50 mt-1">{p.award.event}</p>
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <motion.div {...reveal} className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden bg-white/[0.06] mt-8">
          {p.stats.map((s) => (
            <div key={s.label} className="bg-dark/90 px-5 py-5">
              <div className="font-serif font-bold text-2xl md:text-3xl leading-none">{s.value}</div>
              <div className="font-mono text-[0.62rem] tracking-[0.14em] uppercase text-white/35 mt-2">{s.label}</div>
            </div>
          ))}
        </motion.div>

        <div className="space-y-24 mt-24">
          {gallery.length > 0 && (
            <motion.section {...reveal}>
              <SectionLabel>Gallery</SectionLabel>
              <div className={`gap-4 ${gallery.length === 1 ? "" : "columns-2 md:columns-3"} [&>*]:mb-4`}>
                {gallery.map((m) => (
                  <button
                    key={m.src}
                    onClick={() => setLightbox(m)}
                    className="group block w-full break-inside-avoid rounded-2xl overflow-hidden border border-white/[0.08] bg-[#080808] text-left focus-visible:outline-none focus-visible:border-accent/60"
                    aria-label={`Enlarge: ${m.alt}`}
                  >
                    {m.kind === "video" ? (
                      <video src={m.src} poster={m.poster} aria-label={m.alt} autoPlay muted loop playsInline preload="metadata" className="w-full h-auto block" />
                    ) : (
                      <img src={m.src} alt={m.alt} loading="lazy" decoding="async" className="w-full h-auto block transition-transform duration-700 group-hover:scale-[1.03]" style={m.bg ? { background: m.bg } : undefined} />
                    )}
                    <span className="block px-4 py-3 text-xs text-white/45 leading-snug">{m.alt}</span>
                  </button>
                ))}
              </div>
            </motion.section>
          )}

          <motion.section {...reveal}>
            <SectionLabel>How it works</SectionLabel>
            <ul className="space-y-4 max-w-3xl">
              {p.highlights.map((h) => (
                <li key={h} className="flex gap-4 text-[15px] text-white/65 leading-relaxed">
                  <span className="mt-[0.6em] w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </motion.section>

          <motion.section {...reveal}>
            <SectionLabel>Details</SectionLabel>
            <dl>
              {[
                { label: "Year", value: p.year },
                { label: "Role", value: p.role },
                { label: "Status", value: p.status },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-6 py-4 border-b border-white/[0.06]">
                  <dt className="font-mono text-[0.68rem] tracking-[0.14em] uppercase text-white/30">{row.label}</dt>
                  <dd className="text-sm text-white/75 text-right">{row.value}</dd>
                </div>
              ))}
            </dl>
            {p.note && <p className="text-sm text-white/40 leading-relaxed mt-6 max-w-3xl">{p.note}</p>}
            {!p.links.live && !p.links.code && (
              <p className="font-mono text-[0.68rem] tracking-[0.14em] uppercase text-white/30 text-center py-3 mt-8 border border-dashed border-white/10 rounded-full">
                Private repo · write-up coming soon
              </p>
            )}
          </motion.section>
        </div>

        {/* Prev / next */}
        <nav className="grid grid-cols-2 gap-4 mt-28" aria-label="More projects">
          {[{ p: prev, dir: "Previous" }, { p: next, dir: "Next" }].map(({ p: other, dir }) => (
            <Link
              key={dir}
              to={`/projects/${other.slug}`}
              className={`group glass rounded-2xl p-5 md:p-6 transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-accent/30 ${dir === "Next" ? "text-right" : ""}`}
            >
              <span className={`flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.14em] uppercase text-white/35 ${dir === "Next" ? "justify-end" : ""}`}>
                {dir === "Previous" && <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />}
                {dir}
                {dir === "Next" && <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />}
              </span>
              <span className="block font-serif font-bold text-lg md:text-2xl mt-2">{other.title}</span>
              <span className="hidden md:block font-serif italic text-sm text-accent-lit/70 mt-0.5">{other.tagline}</span>
            </Link>
          ))}
        </nav>
      </main>

      <Footer />

      <AnimatePresence>
        {lightbox && <Lightbox media={lightbox} onClose={() => setLightbox(null)} />}
      </AnimatePresence>
    </div>
  );
}

function Lightbox({ media, onClose }: { media: Media; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10 bg-black/85 backdrop-blur-md"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
      onClick={onClose} role="dialog" aria-modal="true" aria-label={media.alt}
    >
      <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors">
        <X className="w-5 h-5" />
      </button>
      <motion.figure initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }} transition={{ duration: 0.25, ease }} className="max-w-full max-h-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        {media.kind === "video" ? (
          <video src={media.src} poster={media.poster} autoPlay muted loop playsInline controls className="max-h-[82vh] max-w-full rounded-2xl" />
        ) : (
          <img src={media.src} alt={media.alt} className="max-h-[82vh] max-w-full rounded-2xl object-contain" style={media.bg ? { background: media.bg } : undefined} />
        )}
        <figcaption className="text-sm text-white/60 mt-4 text-center max-w-xl">{media.alt}</figcaption>
      </motion.figure>
    </motion.div>
  );
}

function NotFound() {
  return (
    <div className="relative z-10 min-h-screen text-white">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 pt-48 pb-32 text-center">
        <h1 className="font-serif font-bold text-5xl mb-4">Project not found.</h1>
        <p className="text-white/50 mb-10">That link may be old. Every project is on the projects page.</p>
        <Button size="lg" asChild><Link to="/projects">See all projects</Link></Button>
      </main>
      <Footer />
    </div>
  );
}
