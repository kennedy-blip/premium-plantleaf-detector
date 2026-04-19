import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, Upload, FlipHorizontal, X, Leaf, Image } from 'lucide-react';
import { ScanMode } from '../types';

interface Props {
  onImageCapture: (base64: string, mimeType: string, previewUrl: string) => void;
  isAnalyzing: boolean;
  resetKey?: number; // increment to force full reset
}

export default function CameraScanner({ onImageCapture, isAnalyzing, resetKey }: Props) {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const fileRef    = useRef<HTMLInputElement>(null);
  const streamRef  = useRef<MediaStream | null>(null);

  const [mode, setMode]               = useState<ScanMode>('upload');
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode]   = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState('');
  const [previewUrl, setPreviewUrl]   = useState<string | null>(null);
  const [scannerPulse, setScannerPulse] = useState(false);
  const [dragOver, setDragOver]       = useState(false);

  // ── Full reset whenever parent increments resetKey ────────────────────────
  useEffect(() => {
    setPreviewUrl(null);
    setCameraError('');
    // also clear the file input so the same file can be re-selected
    if (fileRef.current) fileRef.current.value = '';
  }, [resetKey]);

  // ── Camera lifecycle ───────────────────────────────────────────────────────
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('Camera access denied. Please allow camera access or use file upload.');
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    if (mode === 'camera') startCamera();
    else stopCamera();
    return () => stopCamera();
  }, [mode, facingMode]); // eslint-disable-line

  // ── Process an image File/Blob ─────────────────────────────────────────────
  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      const base64  = dataUrl.split(',')[1];
      setPreviewUrl(dataUrl);
      // Reset file input so same file can trigger onChange again
      if (fileRef.current) fileRef.current.value = '';
      onImageCapture(base64, file.type, dataUrl);
    };
    reader.readAsDataURL(file);
  }, [onImageCapture]);

  // ── Camera capture ─────────────────────────────────────────────────────────
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const base64  = dataUrl.split(',')[1];
    setPreviewUrl(dataUrl);
    setScannerPulse(true);
    setTimeout(() => setScannerPulse(false), 600);
    onImageCapture(base64, 'image/jpeg', dataUrl);
  }, [onImageCapture]);

  // ── File input change ──────────────────────────────────────────────────────
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  }, [processFile]);

  // ── Drag & drop ───────────────────────────────────────────────────────────
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    processFile(file);
  }, [processFile]);

  // ── Retake / clear preview ─────────────────────────────────────────────────
  const handleRetake = () => {
    setPreviewUrl(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="space-y-4">

      {/* Mode Toggle */}
      <div className="flex gap-2 bg-gray-800/50 rounded-xl p-1">
        <button
          onClick={() => setMode('camera')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
            mode === 'camera'
              ? 'bg-green-600 text-white shadow-lg shadow-green-600/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Camera size={16} />
          Live Camera
        </button>
        <button
          onClick={() => setMode('upload')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
            mode === 'upload'
              ? 'bg-green-600 text-white shadow-lg shadow-green-600/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Upload size={16} />
          Upload Photo
        </button>
      </div>

      {/* ── CAMERA MODE ─────────────────────────────────────────────────── */}
      {mode === 'camera' && (
        <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
          <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
          <canvas ref={canvasRef} className="hidden" />

          {!cameraActive && !cameraError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Camera size={40} className="text-gray-500 animate-pulse" />
                <p className="text-gray-400 text-sm">Starting camera…</p>
              </div>
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center p-6">
                <X size={40} className="text-red-400 mx-auto mb-3" />
                <p className="text-red-300 text-sm mb-4">{cameraError}</p>
                <button
                  onClick={() => setMode('upload')}
                  className="px-4 py-2 bg-green-600 text-white text-sm rounded-xl"
                >
                  Use Upload Instead
                </button>
              </div>
            </div>
          )}

          {cameraActive && (
            <>
              {/* Aiming overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className={`w-48 h-48 relative transition-all duration-300 ${scannerPulse ? 'scale-90 opacity-80' : 'scale-100 opacity-100'}`}>
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-green-400 rounded-tl-sm" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-green-400 rounded-tr-sm" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-green-400 rounded-bl-sm" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-green-400 rounded-br-sm" />
                  <div className="absolute inset-x-0 top-1/2 h-0.5 bg-green-400/50 animate-scan" />
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <p className="text-white/70 text-xs text-center mb-3">Center the leaf in the box</p>
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => setFacingMode(f => f === 'environment' ? 'user' : 'environment')}
                    className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center"
                  >
                    <FlipHorizontal size={18} className="text-white" />
                  </button>
                  <button
                    onClick={capturePhoto}
                    disabled={isAnalyzing}
                    className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-green-400 disabled:opacity-50 active:scale-95 transition-transform"
                  >
                    <div className="w-12 h-12 bg-green-500 rounded-full" />
                  </button>
                  <div className="w-10 h-10" />
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── UPLOAD MODE ──────────────────────────────────────────────────── */}
      {mode === 'upload' && (
        <>
          {previewUrl ? (
            /* Preview of selected image */
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-gray-900">
              <img src={previewUrl} alt="Selected leaf" className="w-full h-full object-cover" />
              {/* Overlay with retake/change buttons */}
              {!isAnalyzing && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-3 opacity-0 hover:opacity-100 transition-opacity">
                  <button
                    onClick={handleRetake}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-900/90 text-white text-sm rounded-xl border border-white/20"
                  >
                    <X size={14} />
                    Clear
                  </button>
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600/90 text-white text-sm rounded-xl"
                  >
                    <Image size={14} />
                    Change Photo
                  </button>
                </div>
              )}
              {/* Analyzing overlay */}
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-12 h-12 border-3 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-white text-xs">Analysing…</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Drop zone */
            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => fileRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl aspect-[4/3] flex flex-col items-center justify-center cursor-pointer transition-all group ${
                dragOver
                  ? 'border-green-400 bg-green-500/10 scale-[1.01]'
                  : 'border-green-500/30 hover:border-green-500/60 hover:bg-green-500/5'
              }`}
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all ${
                dragOver ? 'bg-green-500/30' : 'bg-green-500/10 group-hover:bg-green-500/20'
              }`}>
                <Leaf size={28} className="text-green-400" />
              </div>
              <p className="text-white font-medium text-sm mb-1">
                {dragOver ? 'Drop it here!' : 'Drop a leaf photo here'}
              </p>
              <p className="text-gray-400 text-xs">or tap to browse from gallery</p>
              <div className="mt-4 px-4 py-2 bg-green-600/20 border border-green-500/30 rounded-lg">
                <p className="text-green-300 text-xs">Supports JPG, PNG, HEIC, WebP</p>
              </div>
            </div>
          )}

          {/* Always-present file input (hidden) */}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* "Change photo" button below preview, visible even without hover */}
          {previewUrl && !isAnalyzing && (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-800/60 border border-white/8 rounded-xl text-gray-300 text-sm hover:bg-gray-800 transition-all"
            >
              <Upload size={14} />
              Choose a Different Photo
            </button>
          )}
        </>
      )}

      {/* ── ANALYZING PROGRESS ───────────────────────────────────────────── */}
      {isAnalyzing && (
        <div className="bg-gray-900 border border-green-500/20 rounded-2xl p-5">
          <div className="flex flex-col items-center gap-3 mb-5">
            <div className="w-14 h-14 bg-green-500/10 rounded-full flex items-center justify-center relative">
              <Leaf size={26} className="text-green-400 animate-pulse" />
              <div className="absolute inset-0 rounded-full border-2 border-green-500/30 animate-ping" />
            </div>
            <div className="text-center">
              <p className="text-white font-semibold text-sm">Analysing your leaf…</p>
              <p className="text-gray-400 text-xs mt-0.5">LeafWise AI is working — please wait</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              { icon: '🔍', text: 'Reading leaf image', delay: '0s'   },
              { icon: '🌿', text: 'Identifying plant & disease', delay: '0.5s' },
              { icon: '💊', text: 'Finding Kenya treatments', delay: '1s'   },
              { icon: '📋', text: 'Building your report', delay: '1.5s' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <span className="text-sm w-5 text-center">{s.icon}</span>
                <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                    style={{
                      animation: `growWidth 1.8s ease-in-out ${s.delay} infinite alternate`,
                      width: '70%',
                    }}
                  />
                </div>
                <span className="text-gray-500 text-xs w-32 text-right leading-tight">{s.text}</span>
              </div>
            ))}
          </div>
          <p className="text-center text-gray-600 text-xs mt-4">This usually takes 10–25 seconds</p>
        </div>
      )}
    </div>
  );
}
