'use client';
import { animate } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export function Logo() {
  return <><span className="brand-icon"><TrendingUp size={21} strokeWidth={2.6}/></span><span>РЕЗЕРВ<span className="accent">.</span></span></>;
}
export function Heading({ tag, title, children }: { tag: string; title: string; children?: ReactNode }) {
  return <div className="page-heading"><span className="eyebrow"><i/>{tag}</span><h1 tabIndex={-1}>{title}</h1>{children && <p>{children}</p>}</div>;
}
export function MotionNumber({ value, format, reduced }: { value: number | null; format: (n: number | null) => string; reduced: boolean }) {
  const [shown, setShown] = useState(value == null || reduced ? value : 0);
  const last = useRef(shown);
  useEffect(() => {
    if (value == null || reduced) { setShown(value); last.current = value; return; }
    const play = animate(last.current ?? 0, value, { duration: .32, onUpdate: (next) => { last.current = next; setShown(next); } });
    return () => play.stop();
  }, [value, reduced]);
  return <span aria-label={format(value)}>{format(value == null ? null : shown ?? value)}</span>;
}
