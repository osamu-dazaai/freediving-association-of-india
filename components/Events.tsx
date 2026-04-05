const events = [
  {
    title: "Blue Abyss Championship",
    date: "2025 · Location TBA",
    status: "Coming Soon",
  },
  {
    title: "Breath-hold Mastery Workshop",
    date: "2025 · India",
    status: "Coming Soon",
  },
  {
    title: "Deep Safety Protocol Summit",
    date: "2025 · India",
    status: "Coming Soon",
  },
];

export default function Events() {
  return (
    <section
      id="events"
      className="relative py-32 px-8 md:px-16 max-w-7xl mx-auto"
      style={{ zIndex: 10 }}
    >
      <div className="flex justify-center mb-12">
        <div className="rope-mark rm-deep">
          <div className="rl" />
          <div className="rl" />
          <div className="rl" />
        </div>
      </div>

      <div className="text-center mb-16 reveal">
        <h2 className="text-6xl md:text-8xl font-headline font-black uppercase tracking-tighter mb-4 text-on-surface">
          Events
        </h2>
        <p className="text-on-surface-variant text-xl max-w-2xl mx-auto font-body">
          Competitions and workshops to inspire and elevate your freediving
          skills.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {events.map(({ title, date, status }, i) => (
          <div
            key={title}
            className={`event-card glass p-8 flex flex-col h-96 reveal d${i + 1}`}
          >
            <div className="mb-auto">
              <div
                className="flex items-center gap-2 px-3 py-1 w-fit rounded-full"
                style={{
                  background: "rgba(6,14,27,0.6)",
                  border: "1px solid rgba(0,240,255,0.2)",
                }}
              >
                <div className="pulse-dot" />
                <span
                  className="text-[10px] uppercase tracking-widest font-headline font-bold"
                  style={{ color: "#00F0FF" }}
                >
                  {status}
                </span>
              </div>
            </div>

            <div className="mt-auto">
              <h3 className="text-2xl font-headline font-bold mb-3 text-on-surface">
                {title}
              </h3>
              <div
                className="flex items-center gap-2 mb-5"
                style={{ color: "rgba(0,240,255,0.7)" }}
              >
                <span className="material-symbols-outlined text-sm">
                  calendar_today
                </span>
                <span className="text-xs font-headline uppercase tracking-widest">
                  {date}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="text-sm font-headline uppercase tracking-widest">
                  Stay Tuned
                </span>
                <span className="material-symbols-outlined">arrow_forward</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
