import { DownloadIcon, MailIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getResume } from "@/lib/public-files";
import { site } from "@/site.config";
import { ResumePreview } from "./resume-preview";

export function Resume() {
  const resume = getResume();

  return (
    <section
      id="resume"
      aria-labelledby="resume-title"
      className="page py-8 md:py-12"
    >
      <div className="reveal rounded-2xl border bg-card p-6 md:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 id="resume-title" className="text-section">
              Resume
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
              {resume
                ? "Experience, projects, skills and certifications in one PDF."
                : "The PDF isn’t available right now. Send me an email and I’ll reply with a copy."}
            </p>
          </div>
          {resume ? (
            <a
              href={resume.href}
              download={site.resumeFileName}
              className={buttonVariants({ className: "self-start lg:self-end" })}
            >
              <DownloadIcon aria-hidden />
              Download resume
              <span className="font-normal">({resume.size})</span>
            </a>
          ) : (
            <a
              href={`mailto:${site.email}?subject=${encodeURIComponent("Resume request")}`}
              className={buttonVariants({ className: "self-start lg:self-end" })}
            >
              <MailIcon aria-hidden />
              Request by email
            </a>
          )}
        </div>
        {resume && <ResumePreview href={resume.href} />}
      </div>
    </section>
  );
}
