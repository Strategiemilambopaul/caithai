import React, { useState, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  FileImage,
  ZoomIn,
  ZoomOut,
  RotateCw,
  X,
  Maximize2,
  Minimize2,
  Ruler,
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const getSeverityColor = (severity) => {
  switch (severity) {
    case 'high': return 'border-red-500 bg-red-500/20';
    case 'medium': return 'border-yellow-500 bg-yellow-500/20';
    case 'low': return 'border-blue-500 bg-blue-500/20';
    default: return 'border-gray-500 bg-gray-500/20';
  }
};

export default function MedicalImageViewer({ imageUrls = [], anomalies, onClose, isDarkMode }) {
  const [currentSlice, setCurrentSlice] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [contrast, setContrast] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [hue, setHue] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [measuring, setMeasuring] = useState(false);
  const [measurePoints, setMeasurePoints] = useState([]);
  const [measurementResult, setMeasurementResult] = useState(null);

  const anomalyRef = useRef({});

  // Keyboard navigation for slices
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        setCurrentSlice((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'ArrowRight') {
        setCurrentSlice((prev) => Math.min(prev + 1, imageUrls.length - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [imageUrls.length]);

  // Mouse and Measure Events
  const handleMouseDown = (e) => {
    if (measuring) {
      const rect = e.currentTarget.getBoundingClientRect();
      const point = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
      setMeasurePoints((prev) => [...prev, point]);
    } else {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };
  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };
  const handleMouseUp = () => setIsDragging(false);

  // Measure Result
  useEffect(() => {
    if (measurePoints.length === 2 && !measurementResult) {
      const p1 = measurePoints[0];
      const p2 = measurePoints[1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;

      const conversionFactor = 300; // à ajuster selon l’image
      const distanceInMm = Math.sqrt(dx * dx + dy * dy) * conversionFactor;
      setMeasurementResult(distanceInMm.toFixed(2) + ' mm');
    }
  }, [measurePoints, measurementResult]);

  // Reset / Zoom / Shortcuts
  const handleZoomIn = () => setZoom((prev) => Math.min(prev * 1.2, 5));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev / 1.2, 0.1));
  const handleReset = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setContrast(100);
    setBrightness(100);
    setHue(0);
    setMeasurePoints([]);
    setMeasurementResult(null);
  };
  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setZoom((prev) => Math.min(prev * 1.1, 5));
    } else {
      setZoom((prev) => Math.max(prev / 1.1, 0.1));
    }
  };
  const handleDoubleClick = handleReset;

  const handleFullscreen = () => {
    if (!isFullscreen) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
    setIsFullscreen((prev) => !prev);
  };
  const presetLung = () => {
    setContrast(150);
    setBrightness(100);
    setHue(0);
  };
  const presetBone = () => {
    setContrast(200);
    setBrightness(80);
    setHue(20);
  };
  const resetMeasurement = () => {
    setMeasurePoints([]);
    setMeasurementResult(null);
  };
  const scrollToAnomaly = (id) => {
    anomalyRef.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent
        className={` max-w-[1400px] h-[100vh] p-0 relative ${isDarkMode ? "bg-slate-800 text-slate-100": "bg-white text-gray-900"}`}
      >
        <DialogHeader className="p-6 pb-0 relative flex justify-between items-center">
          <DialogTitle className="flex items-center gap-2 ">
            <FileImage className="h-5 w-5 " /> Medical Image Viewer
          </DialogTitle>
          <div className="flex items-center gap-2 mb-[10px]">
            <Button size="sm" variant="secondary" onClick={presetLung}>
              Lung
            </Button>
            <Button size="sm" variant="secondary" onClick={presetBone}>
              Bone
            </Button>
            <Button
              size="sm"
              variant={measuring ? 'default' : 'secondary'}
              onClick={() => {
                setMeasuring(!measuring);
                resetMeasurement();
              }}
            >
              <Ruler className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="secondary" onClick={handleFullscreen}>
              {isFullscreen ? <Minimize2 /> : <Maximize2 />}
            </Button>
            <Button
              onClick={onClose}
              className="rounded-full p-2 hover:bg-gray-600 dark:hover:bg-gray-800"
              title="Fermer"
            >
              <X className="h-5 w-5 rounded-full" />
            </Button>
          </div>
        </DialogHeader>

         
        <div className="flex h-[90%]">
          <div
            className={`${isDarkMode ? "flex-1 relative bg-black overflow-hidden" :"flex-1 relative bg-black overflow-hidden" }`}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDoubleClick={handleDoubleClick}
            style={{ cursor: measuring ? 'crosshair' : 'move' }}
          >
            <div className="absolute top-2 left-4 z-10 flex gap-2">
              <Button size="sm" variant="secondary" onClick={handleZoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="secondary" onClick={handleZoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="secondary" onClick={handleReset}>
                <RotateCw className="h-4 w-4" />
              </Button>
            </div>

            <div
              className="w-full h-full flex items-center justify-center relative"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                filter: `contrast(${contrast}%) brightness(${brightness}%) hue-rotate(${hue}deg)`,
                transition: 'transform 0.1s, filter 0.1s',
              }}
            >
              <img
                src={imageUrls[currentSlice]}
                alt={`Slice ${currentSlice + 1}`}
                className="max-w-none"
                draggable={false}
              />
              {/* {anomalies.map((anomaly) => (
                <div
                  key={anomaly.id}
                  className={`absolute border-2 cursor-pointer transition-all ${getSeverityColor(anomaly.severity)} ${selectedAnomaly === anomaly.id ? 'border-4' : ''
                    }`}
                  style={{
                    left: `${anomaly.boundingBox.x}%`,
                    top: `${anomaly.boundingBox.y}%`,
                    width: `${anomaly.boundingBox.width}%`,
                    height: `${anomaly.boundingBox.height}%`,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedAnomaly(selectedAnomaly === anomaly.id ? null : anomaly.id);
                    scrollToAnomaly(anomaly.id);
                  }}
                >
                  <div className="absolute -top-8 left-0 bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                    {anomaly.type} ({Math.round(anomaly.confidence * 100)}%)
                  </div>
                </div>
              ))}
              {measurePoints.length === 2 && (
                <div
                  className="absolute border-t-2 border-dashed border-red-500"
                  style={{
                    left: `${Math.min(measurePoints[0].x, measurePoints[1].x) * 100}%`,
                    top: `${Math.min(measurePoints[0].y, measurePoints[1].y) * 100}%`,
                    width: `${Math.abs(measurePoints[1].x - measurePoints[0].x) * 100}%`,
                    transform: `rotate(${Math.atan2(measurePoints[1].y - measurePoints[0].y, measurePoints[1].x - measurePoints[0].x) * 180 / Math.PI}deg)`,
                    transformOrigin: 'top left',
                  }}
                />
              )} */}
            </div>

            {/* Slider for CT slices */}
            {imageUrls.length > 1 && (
              <div className="absolute bottom-24 left-4 right-4 p-2 bg-black/60 text-white rounded-md">
                <label className="text-xs">
                  Slice: {currentSlice + 1} / {imageUrls.length}
                </label>
                <Slider
                  value={[currentSlice]}
                  onValueChange={([v]) => setCurrentSlice(v)}
                  min={0}
                  max={imageUrls.length - 1}
                  step={1}
                  className="mt-1"
                />
              </div>
            )}

            <div className="absolute bottom-4 left-4 right-4 h-20 rounded-lg p-2 bg-black/80 text-white dark:bg-gray-800 dark:text-gray-100">
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <label className="text-xs">Zoom: {Math.round(zoom * 100)}%</label>
                  <Slider value={[zoom * 100]} onValueChange={([v]) => setZoom(v / 100)} min={10} max={500} step={10} className="mt-1" />
                </div>
                <div>
                  <label className="text-xs">Contrast: {contrast}%</label>
                  <Slider value={[contrast]} onValueChange={([v]) => setContrast(v)} min={0} max={200} step={5} className="mt-1" />
                </div>
                <div>
                  <label className="text-xs">Brightness: {brightness}%</label>
                  <Slider value={[brightness]} onValueChange={([v]) => setBrightness(v)} min={0} max={200} step={5} className="mt-1" />
                </div>
                <div>
                  <label className="text-xs">Teinte: {hue}°</label>
                  <Slider value={[hue]} onValueChange={([v]) => setHue(v)} min={-180} max={180} step={10} className="mt-1" />
                </div>
              </div>
              {measurementResult && (
                <div className="text-center mt-2 text-yellow-300">Distance mesurée: {measurementResult}</div>
              )}
            </div>
          </div>

          <div className={`${isDarkMode ? 'w-80 border-l p-6 bg-gray-800 text-gray-100 border-gray-600' : 'bg-white w-80 border-l p-6   text-gray-900 border-gray-200'}`}>
            <h3 className="font-semibold mb-4">Anomalies ({anomalies.length}) : CT scan </h3>
            <div className="overflow-y-auto max-h-full space-y-3">
              {anomalies.map((anomaly) => (
                <div
                  ref={(el) => (anomalyRef.current[anomaly.id] = el)}
                  key={anomaly.id}
                  className={`cursor-pointer rounded-lg border p-3 ${selectedAnomaly === anomaly.id ? 'ring-2 ring-primary' : 'border-gray-200 dark:border-gray-600'}`}
                  onClick={() => setSelectedAnomaly(selectedAnomaly === anomaly.id ? null : anomaly.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">{anomaly.type}</span>
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                        anomaly.severity === 'high'
                          ? 'bg-red-500 text-white'
                          : anomaly.severity === 'medium'
                          ? 'bg-yellow-400 text-black'
                          : 'bg-blue-400 text-white'
                      }`}
                    >
                      {anomaly.severity}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                    Confidence: {Math.round(anomaly.confidence * 100)}%
                  </div>
                  <Progress value={anomaly.confidence * 100} className="h-1 bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
