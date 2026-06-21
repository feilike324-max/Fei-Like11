import React from 'react';

export function GlassCard3D({ 
  children, 
  className = '', 
  title, 
  description, 
  tag, 
  isDark = false, 
  accentColor = '#777777', 
  delay = 0, 
  onClick 
}: { 
  children: React.ReactNode; 
  className?: string;
  title?: string;
  description?: string;
  tag?: string;
  isDark?: boolean;
  accentColor?: string;
  delay?: number;
  onClick?: () => void;
}) {
  return (
    <div 
      onClick={onClick}
      style={{ '--accent-color': accentColor } as React.CSSProperties}
      className={`relative overflow-hidden rounded-2xl border border-white/20 bg-white/60 backdrop-blur-md shadow-xs hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
      {tag && (
        <div className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-full text-[9px] font-black tracking-tight" style={{ backgroundColor: `${accentColor}15`, color: accentColor }}>
          {tag}
        </div>
      )}
      {children}
    </div>
  );
}

export function CyberBadge({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase shadow-2xs border border-teal-200 bg-teal-50 text-teal-800 ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
      {children}
    </span>
  );
}

export function HoloViewport({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl overflow-hidden shadow-inner border border-neutral-200 bg-neutral-50/50 p-4 ${className}`}>
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-teal-400/5 to-transparent rounded-full pointer-events-none filter blur-xl" />
      {children}
    </div>
  );
}
