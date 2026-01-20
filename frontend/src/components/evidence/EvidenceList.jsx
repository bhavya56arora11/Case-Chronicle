import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { FileText, Image, MapPin, Clock, Lock, Eye } from "lucide-react";
import { EVIDENCE_TYPES } from "../../utils/constants";

const EvidenceList = ({ evidence, progressId }) => {
  const getIcon = (type) => {
    const icons = {
      document: FileText,
      physical: Eye,
      report: FileText,
      testimony: MapPin,
      media: Image
    };
    const Icon = icons[type] || FileText;
    return <Icon className="w-4 h-4" />;
  };

  const discoveredEvidence = evidence.filter(e => e.discovered);
  const lockedEvidence = evidence.filter(e => e.locked);

  return (
    <div className="h-full overflow-auto p-4 space-y-3">
      {/* Discovered Evidence */}
      {discoveredEvidence.map((item) => (
        <Card
          key={item.id}
          className="p-3 border border-slate-800 bg-slate-900/50 hover:border-amber-500 cursor-pointer hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 animate-fade-in"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded bg-gradient-to-br from-amber-500 to-orange-500 text-white">
              {getIcon(item.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-serif font-bold text-sm text-white truncate">
                  {item.title}
                </h3>
                {item.significance === 'critical' && (
                  <Badge className="bg-red-500 text-white text-xs px-1.5 py-0">
                    CRITICAL
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-400 line-clamp-2 mb-2">
                {item.description}
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-slate-700 text-slate-400 text-xs">
                  {EVIDENCE_TYPES[item.type]?.label || item.type}
                </Badge>
                {item.location && (
                  <span className="text-xs text-slate-500">{item.location}</span>
                )}
              </div>
            </div>
          </div>
        </Card>
      ))}

      {/* Locked Evidence */}
      {lockedEvidence.map((item) => (
        <Card
          key={item.id}
          className="p-3 border border-slate-800 bg-slate-900/30 opacity-60"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded bg-slate-800 text-slate-500">
              <Lock className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-serif font-bold text-sm text-slate-500 truncate">
                  ???
                </h3>
              </div>
              <p className="text-xs text-slate-600 mb-2">
                Continue investigating to unlock
              </p>
              <Badge variant="outline" className="border-slate-700 text-slate-500 text-xs">
                Level {item.requiredLevel} Required
              </Badge>
            </div>
          </div>
        </Card>
      ))}

      {/* Progress Summary */}
      <div className="pt-4">
        <Card className="p-4 border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
              <span className="font-bold text-amber-500">
                {discoveredEvidence.length}/{evidence.length}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-white">Evidence Collected</p>
              <p className="text-xs text-slate-400">Keep investigating to unlock more</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EvidenceList;