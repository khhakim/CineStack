import { useRef, forwardRef, useImperativeHandle } from 'react';
import { downloadImage } from '../utils/downloadImage';
import type { SlotData } from '../App';

interface CanvasRendererProps {
  images: (SlotData | null)[];
}

export interface CanvasRendererRef {
  download: () => Promise<void>;
}

export const CanvasRenderer = forwardRef<CanvasRendererRef, CanvasRendererProps>(({ images }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    download: async () => {
      await renderCanvas();
      if (canvasRef.current) {
        downloadImage(canvasRef.current, `story_${Date.now()}.jpg`);
      }
    }
  }));

  const renderCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const CANVAS_WIDTH = 1080;
    const CANVAS_HEIGHT = 1920;
    const SLOT_HEIGHT = CANVAS_HEIGHT / 5; // 384px

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    ctx.fillStyle = '#0f0f11';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    for (let i = 0; i < 5; i++) {
      const slot = images[i];
      if (!slot) continue;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = slot.originalUrl;
      });

      const { x, y, width, height } = slot.pixelCrop;
      const dx = 0;
      const dy = i * SLOT_HEIGHT;

      // Draw exactly the user-cropped portion of the original image into the 1080x384 slot
      ctx.drawImage(img, x, y, width, height, dx, dy, CANVAS_WIDTH, SLOT_HEIGHT);
    }
  };

  return (
    <canvas 
      ref={canvasRef} 
      className="hidden" 
      width={1080} 
      height={1920}
    />
  );
});

CanvasRenderer.displayName = 'CanvasRenderer';
