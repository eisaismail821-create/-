import React from 'react';

interface CourtroomVisualsProps {
  judgeSpeaking: boolean;
}

const CourtroomVisuals: React.FC<CourtroomVisualsProps> = ({ judgeSpeaking }) => {
  return (
    <div className="relative w-full h-48 md:h-64 bg-stone-800 rounded-lg overflow-hidden shadow-inner mb-4 border-4 border-stone-700">
      {/* Background Wall */}
      <div className="absolute inset-0 bg-stone-800 flex flex-col items-center">
        {/* Shadow/Light Effect */}
        <div className="w-64 h-64 bg-amber-900/20 rounded-full mt-[-20px] blur-3xl"></div>
        
        {/* Emblem on Wall */}
        <div className="absolute top-4 opacity-40 text-amber-600">
            <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L1 21h22L12 2zm0 3.5L18.5 19H5.5L12 5.5z"/>
                <circle cx="12" cy="14" r="2" className="text-stone-900" fill="currentColor" />
            </svg>
        </div>
        
        {/* Wall Panels */}
        <div className="absolute inset-0 flex justify-between px-8 pointer-events-none opacity-20">
            <div className="w-1 h-full bg-stone-950"></div>
            <div className="w-1 h-full bg-stone-950"></div>
        </div>
      </div>

      {/* Judge's Bench */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-80 h-28 bg-[#3d2b1f] border-t-[6px] border-[#2a1d15] rounded-t-sm shadow-2xl flex items-end justify-center z-10">
        {/* Bench detail */}
        <div className="w-full h-4 bg-[#2a1d15] absolute top-4 opacity-50"></div>
        <div className="text-[#c4a484] text-sm mb-3 font-bold tracking-[0.3em] font-ink shadow-black drop-shadow-md">المحكمة</div>
        {/* Gavel Block */}
        <div className="absolute top-[-10px] right-10 w-12 h-4 bg-stone-900 rounded-sm skew-x-12 shadow-lg"></div>
        {/* Books */}
        <div className="absolute top-[-15px] left-8 w-16 h-4 bg-red-900 rotate-3 rounded-sm shadow-sm border-l-2 border-white/20"></div>
        <div className="absolute top-[-25px] left-9 w-14 h-4 bg-emerald-900 -rotate-2 rounded-sm shadow-sm border-l-2 border-white/20"></div>
      </div>

      {/* The Judge Character (SVG Illustration) */}
      <div className={`absolute bottom-20 left-1/2 transform -translate-x-1/2 transition-all duration-300 z-0 ${judgeSpeaking ? 'scale-[1.02] translate-y-[-2px]' : 'scale-100'}`}>
         <svg width="200" height="180" viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Body / Robe Base (Bisht style) */}
            <path d="M40 180C40 180 50 90 100 90C150 90 160 180 160 180H40Z" fill="#1a1a1a"/>
            
            {/* Gold Trim of Bisht */}
            <path d="M100 90V180" stroke="#B48E43" strokeWidth="14" opacity="0.9"/>
            <path d="M100 90V180" stroke="#1a1a1a" strokeWidth="4"/> {/* Inner opening */}

            {/* Inner Shirt (White Thobe) */}
            <path d="M90 90L100 105L110 90" fill="#f0f0f0"/>

            {/* Neck */}
            <path d="M85 85C85 85 90 95 100 95C110 95 115 85 115 85" fill="#D4A373"/>

            {/* Head */}
            <ellipse cx="100" cy="65" rx="30" ry="35" fill="#D4A373"/> 

            {/* Beard (Grey/White Wisdom Beard) */}
            <path d="M72 65C72 65 72 100 100 100C128 100 128 65 128 65C128 65 128 80 100 80C72 80 72 65 72 65Z" fill="#dddddd"/>
            <path d="M90 85H110" stroke="#cccccc" strokeWidth="1" opacity="0.5"/>

            {/* Glasses */}
            <g opacity="0.85">
                <circle cx="88" cy="60" r="8" stroke="#333" strokeWidth="2" fill="#fff" fillOpacity="0.1"/>
                <circle cx="112" cy="60" r="8" stroke="#333" strokeWidth="2" fill="#fff" fillOpacity="0.1"/>
                <line x1="96" y1="60" x2="104" y2="60" stroke="#333" strokeWidth="2"/>
            </g>

            {/* Eyes */}
            <circle cx="88" cy="60" r="2" fill="#000"/>
            <circle cx="112" cy="60" r="2" fill="#000"/>
            
            {/* Eyebrows */}
            <path d="M82 50 Q88 45 94 50" stroke="#555" strokeWidth="2" fill="none"/>
            <path d="M106 50 Q112 45 118 50" stroke="#555" strokeWidth="2" fill="none"/>

            {/* Headgear (Black Cap/Amama) */}
            <path d="M65 45C65 45 70 15 100 15C130 15 135 45 135 45C135 45 120 35 100 35C80 35 65 45 65 45Z" fill="#222"/>
            
            {/* Mouth (Animated) */}
            <path d={judgeSpeaking ? "M95 88 Q100 94 105 88" : "M96 88 H104"} stroke="#555" strokeWidth="2" fill="none"/>
         </svg>
      </div>

      {/* Lawyer's Podium (Foreground Left) */}
      <div className="absolute bottom-0 right-10 w-24 h-36 bg-[#5c4033] border-r-4 border-[#3e2b22] rounded-t-md z-20 transform translate-y-10 shadow-2xl">
          <div className="absolute top-2 right-2 w-full h-full opacity-20 bg-black/20 blur-sm"></div>
      </div>
      
      {/* Witness/Prosecutor Podium (Foreground Right) */}
      <div className="absolute bottom-0 left-10 w-24 h-36 bg-[#5c4033] border-l-4 border-[#3e2b22] rounded-t-md z-20 transform translate-y-10 shadow-2xl"></div>
    </div>
  );
};

export default CourtroomVisuals;