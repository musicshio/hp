"use client";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useTextPush } from "./use-text-push";

const subscribe = () => () => {};

export default function EnterText({ text }: { text: string }) {
  const hydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  const charsRef = useRef<HTMLSpanElement>(null);
  useTextPush(charsRef);
  const [firstView] = useState(hydrating);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={charsRef} aria-hidden>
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
