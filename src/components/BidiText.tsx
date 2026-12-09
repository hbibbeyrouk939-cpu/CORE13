import React from 'react';

interface BidiTextProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

interface BidiAutoTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

const ARABIC_CHAR_RE = /[؀-ۿ]/;
const LATIN_OR_DIGIT_RE = /[A-Za-z0-9]/;
const LTR_RUN_RE =
  /(?:©\s*\d{4}\s+)?(?:[A-Za-z0-9]+(?:[.,][0-9]+)*(?:[\s]*[+&/–—-][\s]*[A-Za-z0-9]+(?:[.,][0-9]+)*)*)(?:\s+[A-Za-z0-9]+(?:[.,][0-9]+)*(?:[\s]*[+&/–—-][\s]*[A-Za-z0-9]+(?:[.,][0-9]+)*)*)*/g;

export const BidiLtr: React.FC<BidiTextProps> = ({ children, className, style }) => (
  <bdi dir="ltr" className={className ? `core-bidi-ltr ${className}` : 'core-bidi-ltr'}>
    {children}
  </bdi>
);

export const BidiNum: React.FC<BidiTextProps> = ({ children, className, style }) => (
  <bdi dir="ltr" className={className ? `core-bidi-num ${className}` : 'core-bidi-num'}>
    {children}
  </bdi>
);

export const BidiAutoText: React.FC<BidiAutoTextProps> = ({ text, className }) => {
  if (!ARABIC_CHAR_RE.test(text)) {
    if (LATIN_OR_DIGIT_RE.test(text)) {
      return (
        <bdi dir="ltr" className={className ? `core-bidi-ltr ${className}` : 'core-bidi-ltr'}>
          {text}
        </bdi>
      );
    }
    return className ? <span className={className}
      style={style}>{text}</span> : <>{text}</>;
  }

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  LTR_RUN_RE.lastIndex = 0;

  while ((match = LTR_RUN_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    nodes.push(
      <bdi key={`${match.index}-${match[0]}`} dir="ltr" className="core-bidi-ltr">
        {match[0]}
      </bdi>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) {
    return className ? <span className={className}
      style={style}>{text}</span> : <>{text}</>;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return className ? <span className={className}
      style={style}>{nodes}</span> : <>{nodes}</>;
};
