import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, Sparkles, Lock } from "lucide-react";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { EVIDENCE_TYPES } from "../../utils/constants";

const CorkBoard = ({ evidence, connections, progressId }) => {
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const canvasRef = useRef(null);
  const boardRef = useRef(null);

  // Draw connections on canvas
  useEffect(() => {
    if (!canvasRef.current || !boardRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const board = boardRef.current;

    // Set canvas size
    canvas.width = board.offsetWidth;
    canvas.height = board.offsetHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw each connection
    connections.forEach(conn => {
      const fromCard = document.getElementById(`evidence-${conn.fromEvidenceId}`);
      const toCard = document.getElementById(`evidence-${conn.toEvidenceId}`);

      if (!fromCard || !toCard) return;

      const fromRect = fromCard.getBoundingClientRect();
      const toRect = toCard.getBoundingClientRect();
      const boardRect = board.getBoundingClientRect();

      const fromX = fromRect.left + fromRect.width / 2 - boardRect.left;
      const fromY = fromRect.top + fromRect.height / 2 - boardRect.top;
      const toX = toRect.left + toRect.width / 2 - boardRect.left;
      const toY = toRect.top + toRect.height / 2 - boardRect.top;

      // Draw red yarn/string
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();
    });
  }, [connections, evidence]);

  // Group evidence by discovery status
  const discoveredEvidence = evidence.filter(e => e.discovered);
  const lockedEvidence = evidence.filter(e => e.locked);

  // Simple grid layout
  const gridCols = 4;
  const cardWidth = 200;
  const cardHeight = 240;
  const gap = 40;

  return (
    <div 
      ref={boardRef}
      className="relative w-full h-full overflow-auto bg-cover bg-center"
      style={{
        backgroundImage: 'url(data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iY29yayIgeD0iMCIgeT0iMCIgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjOEI3MzU1Ii8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2NvcmspIi8+PC9zdmc+)',
        minHeight: Math.ceil((discoveredEvidence.length + lockedEvidence.length) / gridCols) * (cardHeight + gap) + 100
      }}
    >
      {/* Connection canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* Evidence cards */}
      <div className="relative z-20 p-8">
        <AnimatePresence>
          {discoveredEvidence.map((item, index) => {
            const row = Math.floor(index / gridCols);
            const col = index % gridCols;
            const x = col * (cardWidth + gap);
            const y = row * (cardHeight + gap);

            return (
              <EvidenceCard
                key={item.id}
                evidence={item}
                position={{ x, y }}
                isSelected={selectedEvidence?.id === item.id}
                onClick={() => setSelectedEvidence(item)}
                connectionCount={connections.filter(
                  c => c.fromEvidenceId === item.id || c.toEvidenceId === item.id
                ).length}
              />
            );
          })}

          {/* Locked evidence */}
          {lockedEvidence.map((item, index) => {
            const startIndex = discoveredEvidence.length;
            const totalIndex = startIndex + index;
            const row = Math.floor(totalIndex / gridCols);
            const col = totalIndex % gridCols;
            const x = col * (cardWidth + gap);
            const y = row * (cardHeight + gap);

            return (
              <LockedEvidenceCard
                key={item.id}
                evidence={item}
                position={{ x, y }}
              />
            );
          })}
        </AnimatePresence>
      </div>

      {/* Evidence detail panel */}
      {selectedEvidence && (
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 50 }}
          className="fixed right-6 top-24 bottom-6 w-80 z-30"
        >
          <Card className="h-full bg-slate-900 border-amber-500/50 shadow-2xl shadow-amber-500/20 overflow-auto">
            <div className="p-6">
              <button
                onClick={() => setSelectedEvidence(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                ✕
              </button>

              <h3 className="text-2xl font-serif font-bold text-white mb-2">
                {selectedEvidence.title}
              </h3>

              <div className="flex items-center gap-2 mb-4">
                <Badge className="bg-amber-500 text-slate-900">
                  {EVIDENCE_TYPES[selectedEvidence.type]?.label || selectedEvidence.type}
                </Badge>
                <Badge variant="outline" className="border-slate-700 text-slate-300">
                  {selectedEvidence.significance || 'Supporting'}
                </Badge>
              </div>

              <p className="text-slate-300 text-sm mb-4 leading-relaxed">
                {selectedEvidence.description}
              </p>

              {selectedEvidence.location && (
                <div className="mb-4">
                  <p className="text-xs text-slate-500 mb-1">Location Found</p>
                  <p className="text-sm text-slate-300">{selectedEvidence.location}</p>
                </div>
              )}

              {connections.filter(
                c => c.fromEvidenceId === selectedEvidence.id || c.toEvidenceId === selectedEvidence.id
              ).length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-white mb-3">Connected Evidence</h4>
                  <div className="space-y-2">
                    {connections
                      .filter(c => c.fromEvidenceId === selectedEvidence.id || c.toEvidenceId === selectedEvidence.id)
                      .map((conn, idx) => {
                        const connectedId = conn.fromEvidenceId === selectedEvidence.id 
                          ? conn.toEvidenceId 
                          : conn.fromEvidenceId;
                        const connectedEvidence = evidence.find(e => e.id === connectedId);

                        return (
                          <div key={idx} className="flex items-center gap-2 p-2 bg-slate-800/50 rounded">
                            <div className="w-2 h-2 rounded-full bg-red-500" />
                            <span className="text-sm text-slate-300">{connectedEvidence?.title}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

const EvidenceCard = ({ evidence, position, isSelected, onClick, connectionCount }) => {
  return (
    <motion.div
      id={`evidence-${evidence.id}`}
      initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
      animate={{ opacity: 1, scale: 1, rotate: Math.random() * 6 - 3 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        width: 200,
      }}
      className="cursor-pointer group"
      onClick={onClick}
    >
      {/* Pushpin */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg" />
      </div>

      {/* Card */}
      <Card className={`
        relative bg-amber-50/95 border-2 p-4
        transform transition-all duration-300
        ${isSelected ? 'border-amber-500 shadow-2xl shadow-amber-500/50 scale-105' : 'border-slate-700 shadow-xl'}
        group-hover:scale-105 group-hover:shadow-2xl group-hover:shadow-amber-500/30
      `}>
        {/* Connection count badge */}
        {connectionCount > 0 && (
          <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs">
            {connectionCount}
          </Badge>
        )}

        {/* Icon */}
        <div className="w-full h-32 mb-3 bg-slate-200 rounded flex items-center justify-center">
          <Eye className="w-12 h-12 text-slate-400" />
        </div>

        {/* Title */}
        <h3 className="font-serif font-bold text-slate-900 text-sm mb-2 line-clamp-2">
          {evidence.title}
        </h3>

        {/* Type badge */}
        <Badge className="bg-slate-700 text-white text-xs">
          {EVIDENCE_TYPES[evidence.type]?.label || evidence.type}
        </Badge>
      </Card>
    </motion.div>
  );
};

// Locked Evidence Card
const LockedEvidenceCard = ({ evidence, position }) => {
  return (
    <motion.div
      id={`evidence-${evidence.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        width: 200,
      }}
    >
      <Card className="relative bg-slate-800/50 border-2 border-slate-700 p-4 opacity-60">
        <div className="w-full h-32 mb-3 bg-slate-700/50 rounded flex items-center justify-center backdrop-blur">
          <Lock className="w-8 h-8 text-slate-500" />
        </div>

        <h3 className="font-serif font-bold text-slate-500 text-sm mb-2">
          ???
        </h3>

        <Badge className="bg-slate-700 text-slate-400 text-xs">
          Level {evidence.requiredLevel} Required
        </Badge>
      </Card>
    </motion.div>
  );
};

export default CorkBoard;