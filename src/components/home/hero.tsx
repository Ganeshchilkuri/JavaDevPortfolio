import { ArrowDownIcon, DownloadIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { GlobeBody, GlobeNetwork } from "@/components/globe/globe-still";
import { HeroGlobe } from "@/components/globe/hero-globe";
import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { getPhoto, getResume } from "@/lib/public-files";
import { githubUrl, site } from "@/site.config";

const profileLink = buttonVariants({ variant: "ghost", className: "px-3.5" });

export function Hero() {
  const resume = getResume();
  const photo = getPhoto();

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden"
    >
      <HeroGlobe body={<GlobeBody />} network={<GlobeNetwork />} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-background to-transparent max-md:hidden"
      />
      <div className="page relative flex flex-col justify-center pt-32 pb-72 md:min-h-[min(100svh,58rem)] md:py-28">
        <h1 id="hero-title">
          <span className="flex items-center gap-4 text-2xl tracking-tight sm:text-3xl">
            {photo && (
              <Image
                src={photo}
                alt=""
                width={64}
                height={64}
                preload
                className="size-14 rounded-full border border-line object-cover sm:size-16"
              />
            )}
            {site.hero.greeting}
          </span>{" "}
          <span className="mt-5 block text-display">
            {site.hero.role.map((line) => (
              <span key={line} className="block">
                {line}{" "}
              </span>
            ))}
          </span>
        </h1>
        <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-foreground/80 sm:text-xl sm:leading-relaxed">
          {site.hero.pitch}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link href="/#work" className={buttonVariants()}>
            Explore my work
            <ArrowDownIcon aria-hidden />
          </Link>
          {resume && (
            <a
              href={resume.href}
              download={site.resumeFileName}
              className={buttonVariants({ variant: "outline" })}
            >
              <DownloadIcon aria-hidden />
              Download resume
            </a>
          )}
          <div className="flex max-sm:-ml-3.5">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className={profileLink}
              >
                <GitHubIcon />
                GitHub
              </a>
            )}
            <a
              href={site.linkedin}
              target="_blank"
              rel="noreferrer"
              className={profileLink}
            >
              <LinkedInIcon />
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
