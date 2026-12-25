import Image from "next/image";
import { Braces, CodeXml, Terminal } from "lucide-react";
export function Avatar({ image, name }: { image?: string; name: string }) {
  return (
    <div
      className="orbit relative mx-auto aspect-square w-full max-w-md"
      role="img"
      aria-label={name}
    >
      <svg
        viewBox="0 0 440 440"
        className="absolute inset-0 size-full text-primary"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="ball" cx=".26" cy=".15" r=".88">
            <stop stopColor="var(--color-ink)" />
            <stop offset=".18" stopColor="var(--color-accent)" />
            <stop offset=".53" stopColor="var(--color-primary)" />
            <stop offset=".9" stopColor="var(--color-surface)" />
            <stop offset="1" stopColor="var(--color-neon)" />
          </radialGradient>
          <linearGradient id="ring">
            <stop stopColor="var(--color-neon)" />
            <stop offset=".45" stopColor="var(--color-ink)" />
            <stop offset="1" stopColor="var(--color-primary)" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="currentColor">
          <circle
            cx="220"
            cy="220"
            r="206"
            opacity=".28"
            strokeDasharray="3 7"
          />
          <circle cx="220" cy="220" r="177" opacity=".25" />
        </g>
        {Array.from({ length: 58 }, (_, i) => (
          <circle
            key={i}
            cx={220 + Math.cos(i * 26) * (150 + (i % 9) * 8)}
            cy={220 + Math.sin(i * 26) * (150 + (i % 9) * 8)}
            r={i % 4 === 0 ? 2 : 1}
            fill="var(--color-accent)"
          />
        ))}
        {!image && (
          <>
            <circle cx="220" cy="220" r="136" fill="url(#ball)" />
            <g transform="rotate(-23 220 220)" fill="none" stroke="url(#ring)">
              <path
                d="M90 204 C-85 202 36 297 220 281 S522 170 342 183"
                strokeWidth="7"
              />
              <path
                d="M88 197 C-111 198 24 309 220 290 S545 160 342 174"
                strokeWidth="1.5"
              />
            </g>
          </>
        )}
      </svg>
      {image ? (
        <Image
          unoptimized
          src={image}
          width={300}
          height={300}
          alt=""
          className="absolute inset-[17%] size-[66%] rounded-full object-cover ring-2 ring-accent"
        />
      ) : (
        <CodeXml
          className="absolute left-[36%] top-[33%] size-[28%] -rotate-12"
          strokeWidth={1.5}
        />
      )}
      <Braces className="satellite top-[8%] right-[14%] rotate-12" />
      <Terminal className="satellite bottom-[13%] left-[9%] -rotate-12" />
    </div>
  );
}
