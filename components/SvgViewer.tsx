import React, { useEffect, useRef } from 'react';

interface SvgViewerProps {
  svgContent: string;
  className?: string;
}

export const SvgViewer: React.FC<SvgViewerProps> = ({ svgContent, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Logic to potentially auto-fit the SVG if it lacks width/height but has viewbox
    if (containerRef.current && svgContent) {
        const svgEl = containerRef.current.querySelector('svg');
        if (svgEl) {
            svgEl.style.width = '100%';
            svgEl.style.height = '100%';
            svgEl.style.maxHeight = '70vh'; // Prevent overflow
        }
    }
  }, [svgContent]);

  if (!svgContent) {
    return (
      <div className={`flex items-center justify-center text-slate-500 ${className}`}>
        <p>Waiting for artwork...</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={`w-full h-full flex items-center justify-center overflow-hidden p-4 ${className}`}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
};