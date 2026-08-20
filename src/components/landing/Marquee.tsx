const CAUSES = [
  "Environment",
  "Education",
  "Elder Care",
  "Animal Welfare",
  "Skilled Trades",
  "Food Security",
  "Community Health",
  "Youth Mentorship",
];

export default function Marquee() {
  const row = [...CAUSES, ...CAUSES];
  return (
    <div className="overflow-hidden border-y border-border bg-chip py-4">
      <div className="flex w-max animate-marquee gap-10">
        {[row, row].map((set, setIndex) => (
          <div key={setIndex} className="flex shrink-0 gap-10" aria-hidden={setIndex === 1}>
            {set.map((cause, i) => (
              <span
                key={`${setIndex}-${i}`}
                className="flex items-center gap-3 text-sm font-bold uppercase tracking-wide text-text-secondary"
              >
                {cause}
                <span className="text-primary">·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
