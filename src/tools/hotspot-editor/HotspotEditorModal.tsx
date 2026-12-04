import React, { useRef, useState } from 'react';
import { Copy, Check, Undo2, Trash2, X } from 'lucide-react';
import { CASE_DATA } from '../../game/store';
import { SCENE_BG_TKP_A } from '../../ui/assets';
import { getSceneOverlaySrc } from '../../ui/components/SceneItemSprites';

interface HotspotEditorModalProps {
  onClose: () => void;
}

export const HotspotEditorModal: React.FC<HotspotEditorModalProps> = ({ onClose }) => {
  const [selectedItemId, setSelectedItemId] = useState(CASE_DATA.scene.items[0].id);
  const [polygonsById, setPolygonsById] = useState<Record<string, [number, number][]>>(() => {
    const map: Record<string, [number, number][]> = {};
    for (const item of CASE_DATA.scene.items) {
      map[item.id] = item.polygon.map(([x, y]) => [x, y]);
    }
    return map;
  });
  const [copied, setCopied] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const activePolygon = polygonsById[selectedItemId] ?? [];

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * CASE_DATA.scene.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * CASE_DATA.scene.height);
    setPolygonsById((prev) => ({
      ...prev,
      [selectedItemId]: [...(prev[selectedItemId] ?? []), [x, y]],
    }));
  };

  const handleUndoPoint = () => {
    setPolygonsById((prev) => ({
      ...prev,
      [selectedItemId]: (prev[selectedItemId] ?? []).slice(0, -1),
    }));
  };

  const handleClearPolygon = () => {
    setPolygonsById((prev) => ({
      ...prev,
      [selectedItemId]: [],
    }));
  };

  const exportJson = JSON.stringify(
    CASE_DATA.scene.items.map((item) => ({
      id: item.id,
      label: item.label,
      polygon: polygonsById[item.id] ?? item.polygon,
    })),
    null,
    2
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl h-[90vh] bg-[#0f172a] border border-slate-700 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-amber-400">
              Hotspot Polygon Editor (1920×1080)
            </h3>
            <p className="text-xs text-slate-400">
              Pilih item lalu klik di kanvas TKP untuk menandai titik polygon, lalu ekspor ke JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            aria-label="Tutup editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-4">
          {/* Canvas */}
          <div className="lg:col-span-3 bg-[#05080f] p-3 flex items-center justify-center min-h-0">
            <div className="relative aspect-video w-full max-h-full border border-slate-700 rounded overflow-hidden">
              <img
                src={SCENE_BG_TKP_A}
                alt="Editor TKP A"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover pointer-events-none"
              />
              <svg
                ref={svgRef}
                onClick={handleSvgClick}
                viewBox={`0 0 ${CASE_DATA.scene.width} ${CASE_DATA.scene.height}`}
                className="absolute inset-0 w-full h-full cursor-crosshair"
              >
                {CASE_DATA.scene.items.map((item) => {
                  const pts = polygonsById[item.id] ?? [];
                  const isSelected = item.id === selectedItemId;
                  return (
                    <g key={item.id}>
                      <g opacity={isSelected ? 1 : 0.45}>
                        <image
                          href={getSceneOverlaySrc(item.spriteKey)}
                          x={0}
                          y={0}
                          width={CASE_DATA.scene.width}
                          height={CASE_DATA.scene.height}
                          preserveAspectRatio="none"
                          style={{ pointerEvents: 'none' }}
                        />
                      </g>
                      {pts.length >= 2 && (
                        <polygon
                          points={pts.map(([px, py]) => `${px},${py}`).join(' ')}
                          fill={isSelected ? 'rgba(245,158,11,0.28)' : 'rgba(56,189,248,0.12)'}
                          stroke={isSelected ? '#fbbf24' : '#38bdf8'}
                          strokeWidth={isSelected ? 4 : 2}
                        />
                      )}
                      {isSelected &&
                        pts.map(([px, py], i) => (
                          <circle key={i} cx={px} cy={py} r={7} fill="#fbbf24" stroke="#0f172a" strokeWidth={2} />
                        ))}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Controls & JSON Export */}
          <div className="border-t lg:border-t-0 lg:border-l border-slate-800 p-4 flex flex-col gap-3 min-h-0 bg-[#0b111d]">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Item Target ({CASE_DATA.scene.items.length})
              </label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                {CASE_DATA.scene.items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label} ({item.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndoPoint}
                className="flex-1 py-1.5 px-2.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo Titik</span>
              </button>
              <button
                type="button"
                onClick={handleClearPolygon}
                className="flex-1 py-1.5 px-2.5 rounded bg-rose-950/70 hover:bg-rose-900 text-xs text-rose-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan</span>
              </button>
            </div>

            <div className="text-[11px] font-mono-tabular text-slate-400">
              Titik aktif ({activePolygon.length}):{' '}
              <span className="text-amber-300">{JSON.stringify(activePolygon)}</span>
            </div>

            <div className="flex-1 min-h-0 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Ekspor JSON</span>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Tersalin' : 'Salin JSON'}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={exportJson}
                className="flex-1 w-full p-2.5 rounded-lg bg-[#05080f] border border-slate-800 text-[11px] font-mono text-slate-300 resize-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
