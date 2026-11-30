import React from 'react';

interface LogoProps {
  className?: string;
  color?: 'white' | 'navy';
  showSubtitle?: boolean;
  decorative?: boolean;
  ariaLabel?: string;
}

export const CoreLogo: React.FC<LogoProps> = ({
  className = 'h-8',
  color = 'white',
  showSubtitle = false,
  decorative = false,
  ariaLabel = 'CORE',
}) => {
  const fill = color === 'white' ? '#FFFFFF' : '#0B132B';
  return (
    <div className="inline-flex flex-col items-center select-none" dir="ltr">
      <svg
        viewBox="0 0 340 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden={decorative ? 'true' : undefined}
        aria-label={decorative ? undefined : ariaLabel}
        role={decorative ? undefined : 'img'}
      >
        <path d="M22 4H74L64 18H24L16 26V46L24 54H64L74 68H22L2 48V24L22 4Z" fill={fill} />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M104 4H152L172 24V48L152 68H104L84 48V24L104 4ZM108 18L100 26V46L108 54H148L156 46V26L148 18H108Z"
          fill={fill}
        />
        <path
          d="M186 4H242L260 22V34L244 48H232L258 68H236L212 48H202V68H186V4ZM202 18V34H236L244 26V24L238 18H202Z"
          fill={fill}
        />
        <path d="M276 4H338L328 18H286L276 4Z" fill={fill} />
        <path d="M286 29H332L322 43H276L286 29Z" fill={fill} />
        <path d="M276 54H338L328 68H266L276 54Z" fill={fill} />
      </svg>
      {showSubtitle && (
        <div
          className={`mt-1.5 flex items-center gap-2 text-[10px] font-bold tracking-[0.26em] uppercase ${
            color === 'white' ? 'text-white/80' : 'text-[#0B132B]/80'
          }`}
        >
          <span aria-hidden="true" className={`h-px w-4 ${color === 'white' ? 'bg-white/40' : 'bg-[#0B132B]/40'}`} />
          <span>PROTEIN &amp; CREATINE</span>
          <span aria-hidden="true" className={`h-px w-4 ${color === 'white' ? 'bg-white/40' : 'bg-[#0B132B]/40'}`} />
        </div>
      )}
    </div>
  );
};

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.031 2C6.51 2 2.02 6.49 2.02 12.01c0 1.76.46 3.48 1.34 4.99L2 22l5.14-1.35a9.97 9.97 0 0 0 4.89 1.28h.01c5.52 0 10.01-4.49 10.01-10.01C22.05 6.49 17.55 2 12.03 2Zm5.82 14.15c-.25.7-1.44 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15 0-1.5.79-2.24 1.07-2.54.28-.3.61-.38.82-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.61.87 2.11.95 2.26.08.15.13.33.03.53-.1.2-.15.33-.31.51-.15.18-.32.4-.46.53-.15.15-.31.31-.13.61.18.3.79 1.31 1.7 2.12 1.17 1.04 2.16 1.37 2.46 1.52.31.15.49.13.67-.08.18-.2.77-.9.97-1.21.2-.3.41-.25.69-.15.28.1 1.79.84 2.1.99.31.15.51.23.59.35.08.13.08.73-.17 1.43Z" />
  </svg>
);

/**
 * Standard Snapchat Ghost mark (Simple Icons 24x24 specification).
 */
export const SnapchatIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z" />
  </svg>
);
