/** Mirrors the fixed `causes` lookup table seeded in 0001_init.sql. Kept as a constant
 *  rather than queried — it's a static lookup, and the chips need to render even before
 *  the migration has been run against a live project. */
export const CAUSES = [
  { slug: "environment", label: "Environment" },
  { slug: "education", label: "Education" },
  { slug: "seniors", label: "Seniors" },
  { slug: "animal-welfare", label: "Animal Welfare" },
  { slug: "health", label: "Health" },
  { slug: "skills-training", label: "Skills Training" },
  { slug: "community", label: "Community" },
] as const

export type CauseSlug = (typeof CAUSES)[number]["slug"]
