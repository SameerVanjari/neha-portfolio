import { CLIENTS } from "@/data/lenses";
import { Reveal } from "@/components/motion/reveal";

/** Proof band (node 583:343) — clients and collaborators roster. */
export default function Proof() {
  const clientSet = (
    <ul className="home-client-loop-set" role="list">
      {CLIENTS.map((client) => (
        <li key={client} className="home-client-loop-item">
          {client}
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Clients and collaborators"
      className="flex flex-col gap-[24px] px-6 pb-[56px] pt-[32px] lg:px-[132px] lg:pb-[72px] lg:pt-[40px]"
    >
      <Reveal className="home-body text-[12px] font-medium uppercase tracking-[2.16px] text-[#8e8bb3]">
        Clients &amp; collaborators
      </Reveal>

      <Reveal delay={0.04}>
        <div
          className="home-client-loop"
          style={{ "--home-client-sets": 4 } as React.CSSProperties}
          aria-label="Clients and collaborators"
        >
          <div className="home-client-loop-track">
            {clientSet}
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} aria-hidden="true">
                {clientSet}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

    </section>
  );
}
