"use client";

import { useEffect, useState } from "react";

type Title = { id: string; text: string; enabled: boolean; order: number };

interface Props {
  fullName: string;
  tagline?: string | null;
  titles: Title[]; // pass only `enabled` titles, pre-sorted by `order`, from the server component that renders this
  heroCtaText?: string | null;
  heroCtaLink?: string | null;
}

const TYPE_SPEED_MS = 55;
const DELETE_SPEED_MS = 30;
const PAUSE_AFTER_TYPE_MS = 1400;
const PAUSE_AFTER_DELETE_MS = 300;

export default function AnimatedHero({ fullName, tagline, titles, heroCtaText, heroCtaLink }: Props) {
  const enabledTitles = titles.filter((t) => t.enabled);
  const [titleIndex, setTitleIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting" | "waiting">("typing");

  useEffect(() => {
    if (enabledTitles.length === 0) return;
    const current = enabledTitles[titleIndex % enabledTitles.length].text;
    let timeout: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (displayed.length < current.length) {
        timeout = setTimeout(() => setDisplayed(current.slice(0, displayed.length + 1)), TYPE_SPEED_MS);
      } else {
        timeout = setTimeout(() => setPhase("pausing"), PAUSE_AFTER_TYPE_MS);
      }
    } else if (phase === "pausing") {
      timeout = setTimeout(() => setPhase("deleting"), 10);
    } else if (phase === "deleting") {
      if (displayed.length > 0) {
        timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), DELETE_SPEED_MS);
      } else {
        timeout = setTimeout(() => {
          setTitleIndex((i) => (i + 1) % enabledTitles.length);
          setPhase("typing");
        }, PAUSE_AFTER_DELETE_MS);
      }
    }
    return () => clearTimeout(timeout);
  }, [displayed, phase, titleIndex, enabledTitles]);

  return (
    <header className="hero">
      <h1 className="display">{fullName}</h1>
      <div className="animated-title mono" aria-live="polite">
        {enabledTitles.length > 0 ? displayed : ""}
        <span className="cursor">▍</span>
      </div>
      {tagline && <p className="tagline">{tagline}</p>}
      {heroCtaText && heroCtaLink && (
        <a href={heroCtaLink} className="btn btn-primary">{heroCtaText}</a>
      )}
    </header>
  );
}

// Fetching pattern for the server component that renders <AnimatedHero>:
//
//   const profile = await prisma.profile.findFirst({
//     include: { animatedTitles: { orderBy: { order: "asc" } }, socialLinks: true },
//   });
//   <AnimatedHero
//     fullName={profile.fullName}
//     tagline={profile.tagline}
//     titles={profile.animatedTitles}
//     heroCtaText={profile.heroCtaText}
//     heroCtaLink={profile.heroCtaLink}
//   />
//
// Adding "RAG Engineer" tomorrow is a POST to /api/profile/titles — zero
// deploys, zero code changes, exactly what the spec asked for.
