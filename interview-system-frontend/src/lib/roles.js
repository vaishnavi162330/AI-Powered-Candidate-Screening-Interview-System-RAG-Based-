// Display metadata for roles. The backend treats `slug` as the source of truth
// (matches whatever was used during `ingest_books.py --role <slug>`); this file
// only adds presentation — label, description, icon name — on top of it.
export const ROLE_CATALOG = [
  {
    slug: "ai_ml_engineer",
    label: "AI / ML Engineer",
    description: "Model design, training pipelines, evaluation & deployment.",
    icon: "BrainCircuit",
  },
  {
    slug: "data_scientist",
    label: "Data Scientist / Applied ML",
    description: "Statistics, experimentation, applied modeling on real data.",
    icon: "ChartScatter",
  },
  {
    slug: "backend_engineer",
    label: "Backend Engineer",
    description: "APIs, databases, system design, and service architecture.",
    icon: "ServerCog",
  },
  {
    slug: "ml_theory",
    label: "Advanced / Theoretical ML",
    description: "Pattern recognition, probabilistic models, deep theory.",
    icon: "Sigma",
  },
];

export function roleMeta(slug) {
  return (
    ROLE_CATALOG.find((r) => r.slug === slug) || {
      slug,
      label: slug
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase()),
      description: "Role-specific technical screening.",
      icon: "Sparkles",
    }
  );
}
