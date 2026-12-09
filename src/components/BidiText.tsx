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

const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;
const LATIN_OR_DIGIT_RE = /[A-Za-z0-9]/;
const LTR_RUN_RE =
  /(?:©\s*\d{4}\s+)?(?:[A-Za-z0-9]+(?:[.,][0-9]+)*(?:[\s]*[+&/–—-][\s]*[A-Za-z0-9]+(?:[.,][0-9]+)*)*)(?:\s+[A-Za-z0-9]+(?:[.,][0-9]+)*(?:[\s]*[+&/–—-][\s]*[A-Za-z0-9]+(?:[.,][0-9]+)*)*)*/g;

export const BidiLtr: React.FC<BidiTextProps> = ({ children, className, style }) => (
  <bdi
    dir="ltr"
    className={className ? `core-bidi-ltr ${className}` : 'core-bidi-ltr'}
    style={style}
  >
    {children}
  </bdi>
);

export const BidiNum: React.FC<BidiTextProps> = ({ children, className, style }) => (
  <bdi
    dir="ltr"
    className={className ? `core-bidi-num ${className}` : 'core-bidi-num'}
    style={style}
  >
    {children}
  </bdi>
);

export const BidiAutoText: React.FC<BidiAutoTextProps> = ({ text, className, style }) => {
  if (!ARABIC_CHAR_RE.test(text)) {
    if (LATIN_OR_DIGIT_RE.test(text)) {
      return (
        <bdi
          dir="ltr"
          className={className ? `core-bidi-ltr ${className}` : 'core-bidi-ltr'}
          style={style}
        >
          {text}
        </bdi>
      );
    }
    return className || style ? (
      <span className={className} style={style}>
        {text}
      </span>
    ) : (
      <>{text}</>
    );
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
    return className || style ? (
      <span className={className} style={style}>
        {text}
      </span>
    ) : (
      <>{text}</>
    );
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return className || style ? (
    <span className={className} style={style}>
      {nodes}
    </span>
  ) : (
    <>{nodes}</>
  );
};
