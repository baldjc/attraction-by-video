import { useEffect, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';

interface ExpTextProps {
  slot: string;
  as?: ElementType;
  style?: CSSProperties;
  className?: string;
  children: ReactNode;
}

export function ExpText({ slot, as: Tag = 'span', style, className, children }: ExpTextProps) {
  const [state, setState] = useState<{ waiting: boolean; text: string | null }>(() => ({
    waiting: typeof window !== 'undefined' && typeof window.abv?.variantText === 'function',
    text: null,
  }));

  useEffect(() => {
    if (!state.waiting) return;

    let active = true;
    let finished = false;
    const reveal = (value: unknown) => {
      if (!active || finished) return;
      finished = true;
      window.clearTimeout(timeout);
      setState({
        waiting: false,
        text: typeof value === 'string' && value.trim() ? value : null,
      });
    };
    const timeout = window.setTimeout(() => reveal(null), 400);

    try {
      const variantText = window.abv?.variantText;
      if (typeof variantText !== 'function') {
        reveal(null);
      } else {
        Promise.resolve(variantText(slot)).then(reveal, () => reveal(null));
      }
    } catch {
      reveal(null);
    }

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [slot]);

  return (
    <Tag className={className} style={{ ...style, visibility: state.waiting ? 'hidden' : style?.visibility }}>
      {state.text ?? children}
    </Tag>
  );
}