"use client";
import { useState, useSyncExternalStore, type CSSProperties } from "react";

const subscribe = () => () => {};

export default function EnterText({ text }: { text: string }) {
  const hydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  const [firstView] = useState(hydrating);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.match(/.[、。]?/g)?.map((char, index) => (
          <span
            key={index}
            className={firstView ? "text-enter" : undefined}
            style={{ display: "inline-block", "--order": index } as CSSProperties}
          >
            {char}
          </span>
        ))}
      </span>
    </>
  );
}
