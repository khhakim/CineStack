import { useState, useRef, useEffect } from 'react';
import { PhotoSlot } from './components/PhotoSlot';
import { CanvasRenderer, type CanvasRendererRef } from './components/CanvasRenderer';
import { CropModal } from './components/CropModal';
import { getCroppedImg } from './utils/cropImage';

export interface SlotData {
  originalUrl: string;
  croppedUrl: string;
  pixelCrop: any;
  cropState: any; // { crop, zoom }
}

function App() {
  const [images, setImages] = useState<(SlotData | null)[]>(Array(5).fill(null));
  const [croppingSlot, setCroppingSlot] = useState<{ index: number, originalUrl: string, isEditing: boolean } | null>(null);
  const canvasRef = useRef<CanvasRendererRef>(null);

  // Cleanup object URLs when components unmount
  useEffect(() => {
    return () => {
      images.forEach(img => {
        if (img) {
          URL.revokeObjectURL(img.originalUrl);
          URL.revokeObjectURL(img.croppedUrl);
        }
      });
      if (croppingSlot && !croppingSlot.isEditing) {
        URL.revokeObjectURL(croppingSlot.originalUrl);
      }
    };
  }, []);

  const handleImageChange = (index: number, file: File) => {
    const url = URL.createObjectURL(file);
    setCroppingSlot({ index, originalUrl: url, isEditing: false });
  };

  const handleEditCrop = (index: number) => {
    const slot = images[index];
    if (slot) {
      setCroppingSlot({ index, originalUrl: slot.originalUrl, isEditing: true });
    }
  };

  const handleCropComplete = async (pixelCrop: any, cropState: any) => {
    if (!croppingSlot) return;
    
    try {
      const croppedUrl = await getCroppedImg(croppingSlot.originalUrl, pixelCrop);
      
      setImages(prev => {
        const newImages = [...prev];
        const existing = newImages[croppingSlot.index];
        
        // If there was an old cropped URL, revoke it
        if (existing?.croppedUrl) {
          URL.revokeObjectURL(existing.croppedUrl);
        }
        
        // If this is a newly uploaded image, and there was an old image in this slot, revoke its originalUrl
        if (!croppingSlot.isEditing && existing?.originalUrl) {
           URL.revokeObjectURL(existing.originalUrl);
        }

        newImages[croppingSlot.index] = {
          originalUrl: croppingSlot.originalUrl,
          croppedUrl,
          pixelCrop,
          cropState
        };
        return newImages;
      });
      
      setCroppingSlot(null);
    } catch (e) {
      console.error('Failed to crop image', e);
      handleCropCancel();
    }
  };

  const handleCropCancel = () => {
    if (croppingSlot && !croppingSlot.isEditing) {
      // It was a brand new upload that they aborted. Revoke the temporary url.
      URL.revokeObjectURL(croppingSlot.originalUrl);
    }
    setCroppingSlot(null);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setImages(prev => {
      const newImages = [...prev];
      [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
      return newImages;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === 4) return;
    setImages(prev => {
      const newImages = [...prev];
      [newImages[index + 1], newImages[index]] = [newImages[index], newImages[index + 1]];
      return newImages;
    });
  };

  const handleRemove = (index: number) => {
    setImages(prev => {
      const newImages = [...prev];
      const existing = newImages[index];
      if (existing) {
        URL.revokeObjectURL(existing.originalUrl);
        URL.revokeObjectURL(existing.croppedUrl);
      }
      newImages[index] = null;
      return newImages;
    });
  };

  const handleClearAll = () => {
    setImages(prev => {
      prev.forEach(img => {
        if (img) {
          URL.revokeObjectURL(img.originalUrl);
          URL.revokeObjectURL(img.croppedUrl);
        }
      });
      return Array(5).fill(null);
    });
  };

  const handleDownload = async () => {
    if (canvasRef.current) {
      await canvasRef.current.download();
    }
  };

  const hasImages = images.some(img => img !== null);
  const isFull = images.every(img => img !== null);

  return (
    <div className="h-dvh flex flex-col bg-[#0f0f11] text-white overflow-hidden relative">
      {/* Header */}
      <header className="px-4 py-4 flex-shrink-0 border-b border-white/5 bg-[#141416]">
        <h1 className="text-xl font-bold bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 bg-clip-text text-transparent text-center">
          CineStack
        </h1>
        <p className="text-xs text-gray-400 mt-1 text-center font-medium">Create perfect 9:16 vertical collages</p>
      </header>

      {/* Main Content - Flexible height */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 min-h-0 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
        
        {/* Preview Container: forces 9:16 aspect ratio */}
        <div className="w-full max-w-[420px] aspect-[9/16] bg-[#1a1a1e] rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col border border-white/10 relative z-10">
          {images.map((img, index) => (
            <PhotoSlot
              key={index}
              index={index}
              image={img?.croppedUrl || null}
              onImageChange={handleImageChange}
              onEditCrop={handleEditCrop}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onRemove={handleRemove}
              isFirst={index === 0}
              isLast={index === 4}
            />
          ))}
        </div>
      </main>

      {/* Action Bar */}
      <div className="flex-shrink-0 p-4 border-t border-white/5 bg-[#141416] pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-3 max-w-md mx-auto">
          <button 
            onClick={handleClearAll}
            disabled={!hasImages}
            className="px-6 py-3.5 rounded-2xl font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
          >
            Clear
          </button>
          <button 
            onClick={handleDownload}
            disabled={!hasImages}
            className={`flex-1 py-3.5 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
              hasImages 
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:brightness-110 active:scale-95' 
                : 'bg-white/5 text-gray-500 cursor-not-allowed'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            {isFull ? 'Download Story' : 'Download Partial'}
          </button>
        </div>
      </div>

      <CanvasRenderer ref={canvasRef} images={images} />
      
      {croppingSlot && (
        <CropModal
          imageSrc={croppingSlot.originalUrl}
          initialCropData={croppingSlot.isEditing ? images[croppingSlot.index]?.cropState : undefined}
          onComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
    </div>
  );
}

export default App;
