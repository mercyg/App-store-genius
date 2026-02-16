import React from 'react';
import { DeviceType, FitMode } from '../types';

interface DeviceMockupProps {
  imageSrc: string;
  type: DeviceType;
  fitMode: FitMode;
  zoom?: number;
  yOffset?: number;
  hideStatusBar?: boolean;
  statusBarColor?: string;
}

export const DeviceMockup: React.FC<DeviceMockupProps> = ({ 
  imageSrc, 
  type,
  fitMode,
  zoom = 1, 
  yOffset = 0,
  hideStatusBar = false,
  statusBarColor = '#000000'
}) => {
  const isIphone = type === 'iphone';
  
  // Aspect Ratios (Width / Height)
  // iPhone 13/14/15 Pro Max: 1284 / 2778 = 0.4622
  // iPad Pro 12.9": 2048 / 2732 = 0.7496
  
  // Define inner screen dimensions (scaled for preview)
  const screenWidth = isIphone ? 280 : 380;
  const screenHeight = isIphone ? 606 : 507; // Calculated to match ratios: 280/0.4622 and 380/0.7496
  
  const bezelThickness = isIphone ? 10 : 12;
  const outerWidth = screenWidth + (bezelThickness * 2);
  const outerHeight = screenHeight + (bezelThickness * 2);

  return (
    <div 
      className="relative mx-auto transition-all duration-300"
      style={{ width: `${outerWidth}px`, height: `${outerHeight}px` }}
    >
      <div className="relative w-full h-full z-10">
        
        {/* Screenshot Container - The inner screen */}
        <div 
          className={`
            absolute overflow-hidden bg-black shadow-[0_15px_45px_-10px_rgba(0,0,0,0.5)]
            ${isIphone ? 'rounded-[2.1rem]' : 'rounded-[0.7rem]'}
          `}
          style={{ 
            top: `${bezelThickness}px`, 
            left: `${bezelThickness}px`, 
            width: `${screenWidth}px`, 
            height: `${screenHeight}px` 
          }}
        >
          
          {/* Main Screenshot Content */}
          <div 
            className="w-full h-full transition-transform duration-200 ease-out"
            style={{
              transform: `scale(${zoom}) translateY(${yOffset}%)`,
              transformOrigin: 'center center'
            }}
          >
            <img 
              src={imageSrc} 
              alt="App Screenshot" 
              className={`w-full h-full block border-none ${fitMode === 'cover' ? 'object-cover' : 'object-contain'}`}
            />
          </div>

          {/* Status Bar Mask Overlay - Perfectly matched to screen top */}
          {hideStatusBar && (
            <div 
              className="absolute top-0 left-0 right-0 z-20 pointer-events-none border-none outline-none"
              style={{ 
                backgroundColor: statusBarColor,
                height: isIphone ? '44px' : '30px',
                // Overlap slightly to prevent sub-pixel gaps
                marginTop: '-1px',
                paddingTop: '1px'
              }}
            />
          )}
        </div>

        {/* Frame/Bezel Layer - Sits around the screen */}
        <div 
          className={`
            absolute inset-0 border-[#121212] pointer-events-none shadow-[inset_0_0_3px_1px_rgba(255,255,255,0.08)]
            ${isIphone ? 'border-[10px] rounded-[2.8rem]' : 'border-[12px] rounded-[1.2rem]'}
          `}
        />

        {/* Dynamic Island (iPhone Only) */}
        {isIphone && (
          <div 
            className="absolute left-1/2 -translate-x-1/2 bg-black rounded-full z-30 flex justify-center items-center pointer-events-none"
            style={{ 
              top: `${bezelThickness + 8}px`,
              width: '80px', 
              height: '24px' 
            }}
          >
             <div className="w-1.5 h-1.5 rounded-full bg-[#1a1a1a] mr-1.5"></div>
             <div className="w-1 h-1 rounded-full bg-[#0f0f0f]"></div>
          </div>
        )}

        {/* Gloss/Reflection Overlay */}
        <div 
          className={`
            absolute inset-0 pointer-events-none z-40 mix-blend-overlay opacity-15 bg-gradient-to-tr from-transparent via-white/5 to-transparent
            ${isIphone ? 'rounded-[2.8rem]' : 'rounded-[1.2rem]'}
          `}
        />
      </div>
    </div>
  );
};