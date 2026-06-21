import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';

interface CropModalProps {
  imageSrc: string;
  initialCropData?: any; // The saved crop and zoom
  onComplete: (croppedAreaPixels: Area, cropData: any) => void;
  onCancel: () => void;
}

export function CropModal({ imageSrc, initialCropData, onComplete, onCancel }: CropModalProps) {
  const [crop, setCrop] = useState(initialCropData?.crop || { x: 0, y: 0 });
  const [zoom, setZoom] = useState(initialCropData?.zoom || 1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = () => {
    if (croppedAreaPixels) {
      onComplete(croppedAreaPixels, { crop, zoom });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f0f11] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 z-10 bg-gradient-to-b from-black/80 to-transparent">
        <button onClick={onCancel} className="text-white hover:text-gray-300 font-medium active:scale-95 transition-transform">Cancel</button>
        <h2 className="text-white font-semibold">Adjust Crop</h2>
        <button onClick={handleSave} className="text-blue-500 font-bold hover:text-blue-400 active:scale-95 transition-transform">Done</button>
      </div>

      {/* Cropper Container */}
      <div className="flex-1 relative bg-black">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1080 / 384} // 45:16 aspect ratio strictly matches exactly 1 slot of a 9:16 story (1920 / 5 = 384)
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
          showGrid={false}
          style={{
            containerStyle: { background: '#0f0f11' }
          }}
        />
      </div>

      {/* Decorative gradient at bottom */}
      <div className="h-24 bg-gradient-to-t from-black/80 to-transparent absolute bottom-0 left-0 right-0 pointer-events-none" />
    </div>
  );
}
