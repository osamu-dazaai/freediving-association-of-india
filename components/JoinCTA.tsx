export default function JoinCTA() {
  return (
    <section
      id="join"
      className="relative min-h-screen flex flex-col items-center justify-center px-6 py-32 overflow-hidden"
      style={{ zIndex: 10 }}
    >
      <div className="flex justify-center mb-16">
        <div className="rope-mark rm-deep">
          <div className="rl" />
          <div className="rl" />
          <div className="rl" />
          <div className="rl" />
        </div>
      </div>

      <div className="text-center max-w-4xl relative z-10 reveal">
        <h2 className="text-5xl md:text-8xl font-headline font-bold mb-8 glow text-on-surface">
          This Could Be You
        </h2>
        <p className="text-xl md:text-2xl font-body text-on-surface/80 mb-12 leading-relaxed">
          Join India&apos;s growing community of freedivers.
          <br />
          Whether you&apos;re a beginner or a record holder.
        </p>
        <div className="flex flex-col md:flex-row gap-6 justify-center">
          <a
            href="https://forms.gle/ahcqe9SZi84e8ksJ7"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-lg"
          >
            Apply Now
          </a>
          <a href="#about" className="btn-outline text-lg">
            Learn More
          </a>
        </div>
      </div>

      {/* Depth marker */}
      <div
        className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center"
        style={{ opacity: 0.4 }}
      >
        <span
          className="font-headline font-bold text-4xl select-none"
          style={{ color: "rgba(var(--fai-accent-rgb),0.2)" }}
        >
          -40m
        </span>
      </div>
    </section>
  );
}
