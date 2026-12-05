import { getProjectById, projectData } from "@/lib/projects";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Code2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export function generateStaticParams() {
  return projectData.map((project) => ({ id: project.id }));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const project = getProjectById(resolvedParams.id);

  if (!project) notFound();

  return (
    <main className="min-h-screen bg-[#f7f2eb] px-5 py-12 text-[#261c19] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#796b61] transition-colors hover:text-[#6b232a]"
        >
          <ArrowLeft size={16} />
          Back to portfolio
        </Link>

        <header className="mb-12 border-b border-[#d7c8b8] pb-10">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-full border border-[#c9aa92] bg-[#efe3d7] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#6b232a]">
              {project.category}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#8a796d]">
              Engineering case study
            </span>
          </div>
          <h1 className="max-w-5xl font-serif text-4xl leading-[1.04] tracking-tight sm:text-5xl lg:text-7xl">
            {project.title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-[#796b61] sm:text-lg">
            {project.subtitle}
          </p>
        </header>

        {project.images.length > 0 && (
          <div className="relative mb-14 aspect-[16/9] overflow-hidden rounded-2xl border border-[#d7c8b8] bg-[#ece3d9]">
            <Image
              src={project.images[0]}
              alt={`${project.title} project interface`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-contain"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
          <div className="space-y-9">
            <section className="rounded-2xl border border-[#ddcbbb] bg-[#fffaf3] p-6 sm:p-8">
              <h2 className="mb-4 flex items-center gap-3 font-serif text-2xl sm:text-3xl">
                <Code2 className="text-[#6b232a]" size={22} />
                Project overview
              </h2>
              <p className="text-sm leading-7 text-[#65574e] sm:text-base">
                {project.overview}
              </p>
            </section>

            <section className="rounded-2xl border border-[#ddcbbb] bg-[#fffaf3] p-6 sm:p-8">
              <h2 className="mb-5 flex items-center gap-3 font-serif text-2xl sm:text-3xl">
                <AlertTriangle className="text-[#9a6843]" size={22} />
                Challenges
              </h2>
              <ul className="space-y-4">
                {project.challenges.map((challenge, index) => (
                  <li key={index} className="flex gap-3 text-sm leading-7 text-[#65574e] sm:text-base">
                    <span className="mt-3 h-1.5 w-1.5 flex-none rounded-full bg-[#9a6843]" />
                    {challenge}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#ddcbbb] bg-[#fffaf3] p-6 sm:p-8">
              <h2 className="mb-5 flex items-center gap-3 font-serif text-2xl sm:text-3xl">
                <CheckCircle2 className="text-[#6b232a]" size={22} />
                Approach and solutions
              </h2>
              <ul className="space-y-4">
                {project.solutions.map((solution, index) => (
                  <li key={index} className="flex gap-3 text-sm leading-7 text-[#65574e] sm:text-base">
                    <span className="mt-3 h-1.5 w-1.5 flex-none rounded-full bg-[#6b232a]" />
                    {solution}
                  </li>
                ))}
              </ul>
            </section>

            {project.images.length > 1 && (
              <section>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <h2 className="font-serif text-2xl sm:text-3xl">Project gallery</h2>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#8a796d]">
                    {project.images.length} source images
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {project.images.slice(1).map((src, index) => (
                    <div
                      key={src}
                      className="relative aspect-video overflow-hidden rounded-xl border border-[#d7c8b8] bg-[#ece3d9]"
                    >
                      <Image
                        src={src}
                        alt={`${project.title} screenshot ${index + 2}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-contain"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside>
            <div className="rounded-2xl border border-[#d7c8b8] bg-[#efe5da] p-6 lg:sticky lg:top-8">
              <div className="mb-5 font-mono text-[10px] uppercase tracking-widest text-[#6b232a]">
                Tools and technologies
              </div>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#d3bda9] bg-[#fffaf3] px-3 py-1.5 text-xs text-[#65574e]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-7 border-t border-[#d2bdab] pt-5">
                <div className="font-mono text-[9px] uppercase tracking-widest text-[#8a796d]">
                  Evidence note
                </div>
                <p className="mt-2 text-xs leading-6 text-[#796b61]">
                  This case study uses the project description, challenges, solutions, technology stack and image assets stored in the Portfolio1 repository. No unverified performance metrics are added.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
