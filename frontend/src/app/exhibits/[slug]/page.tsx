import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exhibits, getExhibit } from "@/lib/exhibits";

export function generateStaticParams() {
  return exhibits.map(({ slug }) => ({ slug }));
}

function Detail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="exhibit-detail">
      <div className="exhibit-detail-index">ENGINEERING RECORD</div>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Items({ items }: { items: string[] }) {
  return (
    <ul className="exhibit-bullets">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export default async function ExhibitPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exhibit = getExhibit(slug);
  if (!exhibit) notFound();
  return (
    <main className="exhibit-page">
      <div className="exhibit-background" aria-hidden="true" />
      <div className="exhibit-container">
        <div className="exhibit-utility">
          <Link href="/#exhibition">← Back to exhibition</Link>
          <span>POOLA TEJESH / FIELD NOTES</span>
          <span>{exhibit.number} / 05</span>
        </div>
        <div className="exhibit-hero">
          <div className="exhibit-hero-copy">
            <p className="exhibit-overline">PROJECT {exhibit.number} — {exhibit.category}</p>
            <h1 className="exhibit-main-title">{exhibit.title}</h1>
            <p className="exhibit-deck">{exhibit.subtitle}</p>
            <div className="exhibit-links">
              {exhibit.repository && <a href={exhibit.repository} target="_blank" rel="noopener noreferrer">Examine source ↗</a>}
              {exhibit.demo && <a href={exhibit.demo} target="_blank" rel="noopener noreferrer">Explore linked demo ↗</a>}
            </div>
          </div>
          <div className="exhibit-art" aria-hidden="true">
            <div className="exhibit-ring ring-one" />
            <div className="exhibit-ring ring-two" />
            <div className="exhibit-symbol">{exhibit.number}</div>
            <span>IDEA → SYSTEM → EVIDENCE</span>
          </div>
        </div>
        {exhibit.images[0] && (
          <figure className="exhibit-cover">
            <Image src={exhibit.images[0]} alt={exhibit.title + " project screenshot"} fill sizes="(max-width: 900px) 100vw, 1200px" style={{ objectFit: "contain" }} />
          </figure>
        )}
        <div className="exhibit-narrative">
          <div className="exhibit-lede">
            <span>01 / THE QUESTION</span>
            <h2>What was worth building?</h2>
            <p>{exhibit.overview}</p>
          </div>
          <div className="exhibit-columns">
            <Detail title="Problem"><p>{exhibit.problem}</p></Detail>
            <Detail title="Motivation"><p>{exhibit.motivation}</p></Detail>
            <Detail title="Real-world applications"><Items items={exhibit.useCases}/></Detail>
            <Detail title="Technical decisions"><Items items={exhibit.decisions}/></Detail>
            <Detail title="My contributions"><Items items={exhibit.contributions}/></Detail>
            <Detail title="Implementation"><Items items={exhibit.implementation}/></Detail>
          </div>
          <section className="exhibit-architecture">
            <p className="exhibit-overline">02 / SYSTEM THINKING</p>
            <h2>Architecture, not decoration.</h2>
            <p className="exhibit-architecture-note">A conceptual flow grounded in the available project documentation. Steps marked planned are not represented as shipped features.</p>
            <ol className="architecture-flow">
              {exhibit.architecture.map((step, index) => (
                <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong></li>
              ))}
            </ol>
          </section>
          <div className="exhibit-columns">
            <Detail title="Engineering challenges"><Items items={exhibit.challenges}/></Detail>
            <Detail title="Testing and evaluation"><Items items={exhibit.testing}/></Detail>
            <Detail title="Verified performance">
              {exhibit.metrics.length ? <Items items={exhibit.metrics}/> : <p>No independently verified performance numbers are available from the reviewed public evidence. Numbers are intentionally omitted.</p>}
            </Detail>
            <Detail title="Limitations"><Items items={exhibit.limitations}/></Detail>
            <Detail title="Where this goes next"><Items items={exhibit.future}/></Detail>
            <Detail title="Evidence and provenance"><p>{exhibit.evidence}</p></Detail>
          </div>
          {exhibit.images.length > 1 && (
            <section className="exhibit-gallery">
              <h2>Original project material</h2>
              <div>{exhibit.images.slice(1).map((src, index) =>
                <figure key={src}><Image src={src} alt={exhibit.title + " original project view " + (index+2)} fill sizes="(max-width: 700px) 100vw, 50vw" style={{objectFit:"contain"}} /></figure>
              )}</div>
            </section>
          )}
          <div className="exhibit-next">
            <span>END OF RECORD / CONTINUE THE JOURNEY</span>
            <Link href="/#exhibition">Return to the seven chapters ↗</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
