import React, { useRef } from 'react';

interface PhotoSlotProps {
  index: number;
  image: string | null;
  onImageChange: (index: number, file: File) => void;
  onEditCrop: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (index: number) => void;
  isFirst: boolean;
  isLast: boolean;
}

export function PhotoSlot({ index, image, onImageChange, onEditCrop, onMoveUp, onMoveDown, onRemove, isFirst, isLast }: PhotoSlotProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageChange(index, file);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSlotClick = () => {
    if (!image && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div 
      className={`relative w-full flex-1 overflow-hidden group ${!image ? 'border-b last:border-b-0 border-dashed border-gray-600 cursor-pointer flex items-center justify-center hover:bg-white/5 transition-colors' : 'bg-black'}`}
      onClick={handleSlotClick}
    >
      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
      />

      {image ? (
        <>
          <img src={image} alt={`Slot ${index + 1}`} className="w-full h-full object-cover" />
          
          {/* Controls overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
            <div className="flex justify-end gap-2">
              <button 
                onClick={(e) => { e.stopPropagation(); onEditCrop(index); }}
                className="bg-blue-500/80 p-2 rounded-full text-white backdrop-blur-md active:scale-95 transition-transform hover:bg-blue-600"
                aria-label="Edit crop"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onRemove(index); }}
                className="bg-red-500/80 p-2 rounded-full text-white backdrop-blur-md active:scale-95 transition-transform hover:bg-red-600"
                aria-label="Remove image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            <div className="flex justify-center gap-4 pb-2">
              <button 
                onClick={(e) => { e.stopPropagation(); onMoveUp(index); }}
                disabled={isFirst}
                className={`p-3 rounded-full backdrop-blur-md active:scale-95 transition-transform ${isFirst ? 'bg-gray-800/50 text-gray-500' : 'bg-white/20 text-white hover:bg-white/40'}`}
                aria-label="Move up"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onMoveDown(index); }}
                disabled={isLast}
                className={`p-3 rounded-full backdrop-blur-md active:scale-95 transition-transform ${isLast ? 'bg-gray-800/50 text-gray-500' : 'bg-white/20 text-white hover:bg-white/40'}`}
                aria-label="Move down"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 text-gray-400">
          <div className="p-3 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
          </div>
          <span className="text-sm font-medium">Tap to add photo</span>
        </div>
      )}
    </div>
  );
}
