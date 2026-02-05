
import React, { useEffect, useRef } from 'react';
import { APP_CONFIG } from '../config';

interface AdSlotProps {
  type: 'banner' | 'sidebar' | 'rectangle';
  className?: string;
}

const AdSlot: React.FC<AdSlotProps> = ({ type, className = '' }) => {
  const adRef = useRef<HTMLDivElement>(null);
  const adCode = APP_CONFIG.ads[type];

  const styles = {
    banner: 'w-full h-24 md:h-32 mb-8',
    sidebar: 'w-full h-64 mb-6',
    rectangle: 'w-full h-48 mb-6'
  };

  return (
    <div 
      ref={adRef}
      className={`glass rounded-2xl border border-white/10 overflow-hidden flex flex-col items-center justify-center relative group transition-all duration-500 hover:border-purple-500/30 ${styles[type]} ${className}`}
    >
      {adCode ? (
        <div 
          className="w-full h-full flex items-center justify-center"
          dangerouslySetInnerHTML={{ __html: adCode }} 
        />
      ) : (
        <div className="flex flex-col items-center gap-2 p-4 text-center opacity-40">
          <i className="fa-solid fa-rectangle-ad text-2xl"></i>
          <p className="text-[10px] uppercase font-bold tracking-tighter">No Ad Code Configured</p>
        </div>
      )}
    </div>
  );
};

export default AdSlot;
