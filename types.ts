export interface GeneratedAsset {
  headline: string;
  subtitle: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  headerColor: string; 
}

export type DeviceType = 'iphone' | 'ipad';
export type FitMode = 'cover' | 'contain';

export interface DesignSettings {
  backgroundType: 'solid' | 'gradient';
  backgroundColor: string;
  backgroundGradientEnd: string;
  textColor: string;
}

export interface Screenshot {
  id: string;
  file: File;
  previewUrl: string;
  headline: string;
  subtitle: string;
  isProcessing: boolean;
  deviceType: DeviceType;
  fitMode: FitMode;
  error?: string;
  yOffset?: number; 
  zoom?: number;    
  mockupPaddingTop?: number; // New: Manual gap between text and mockup
  hideStatusBar?: boolean;
  statusBarColor?: string;
  headerColor?: string;
}

export type GradientDirection = 'to-b' | 'to-br' | 'to-r' | 'to-tr';