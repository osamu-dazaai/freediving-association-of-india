import Image from "next/image";
import { founders, foundationalMembers } from "@/lib/data";

export default function TeamGrid() {
  return (
    <section
      id="team"
      className="relative py-32 px-8 md:px-16 max-w-7xl mx-auto"
      style={{ zIndex: 10 }}
    >
      <div className="flex justify-center mb-12">
        <div className="rope-mark rm-deep">
          <div className="rl" />
          <div className="rl" />
        </div>
      </div>

      <div className="text-center mb-20 reveal">
        <span
          className="font-label text-xs uppercase tracking-[0.15em] mb-4 block"
          style={{ color: "var(--fai-accent)" }}
        >
          Command Center
        </span>
        <h2 className="font-headline text-5xl font-bold tracking-tight text-on-surface">
          The Visionaries
        </h2>
      </div>

      {/* Founders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-24">
        {founders.map((member, i) => (
          <div
            key={member.name}
            className={`glass neon-border p-8 flex flex-col md:flex-row gap-8 items-center card-hover ${
              i === 0 ? "reveal-left" : "reveal-right"
            }`}
          >
            <div className="flex-shrink-0">
              <div
                className="w-28 h-28 rounded-full p-1 overflow-hidden"
                style={{
                  border: "2px solid rgba(var(--fai-accent-rgb),0.4)",
                  boxShadow: "none",
                }}
              >
                <Image
                  src={member.imageUrl}
                  alt={member.name}
                  width={112}
                  height={112}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
            </div>
            <div className="space-y-3 text-center md:text-left">
              <h3 className="font-headline text-2xl font-bold text-on-surface">
                {member.name}
              </h3>
              <p
                className="font-label text-xs tracking-widest uppercase"
                style={{ color: "var(--fai-accent)" }}
              >
                {member.role}
              </p>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {member.bio}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Foundational Members */}
      <div className="mb-10 reveal">
        <h3 className="font-headline text-3xl font-bold inline-block relative text-on-surface">
          Foundational Members
          <div
            className="absolute -bottom-2 left-0 w-full"
            style={{
              height: 1,
              background: "rgba(var(--fai-accent-rgb),0.5)",
              filter: "blur(1px)",
            }}
          />
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {foundationalMembers.map((member, i) => (
          <div
            key={member.name}
            className={`glass p-5 card-hover reveal d${(i % 5) + 1}`}
            style={{ border: "1px solid rgba(64,72,87,0.3)" }}
          >
            <div
              className="w-14 h-14 rounded-full mb-3 overflow-hidden"
              style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}
            >
              <Image
                src={member.imageUrl}
                alt={member.name}
                width={56}
                height={56}
                className="w-full h-full object-cover opacity-80"
              />
            </div>
            <h4 className="font-headline text-xs font-bold mb-1 text-on-surface">
              {member.name}
            </h4>
            <a
              href={`https://instagram.com/${member.handle.replace("@", "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-[9px] hover:opacity-80 transition-opacity"
              style={{ color: "var(--fai-accent)" }}
            >
              {member.handle}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
