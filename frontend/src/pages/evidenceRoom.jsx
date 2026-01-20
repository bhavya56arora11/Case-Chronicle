import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { 
  ChevronLeft, 
  FileText,
  Clock,
  Filter,
  Search,
  Shield,
  Eye,
  Loader2,
  Grid3x3,
  Network
} from "lucide-react";
import { useGame } from "../context/GameContext";
import { evidenceService } from "../services/evidenceService";
import { formatTime } from "../utils/formatters";
import CorkBoard from "../components/evidence/CorkBoard";
import EvidenceList from "../components/evidence/EvidenceList";

const EvidenceRoom = () => {
  const navigate = useNavigate();
  const { progress, currentCase } = useGame();
  const [evidence, setEvidence] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [viewMode, setViewMode] = useState("board"); // "board" or "list"

  // Load evidence and connections
  useEffect(() => {
    const loadData = async () => {
      if (!progress?._id) {
        // Initialize default case if no progress exists
        const defaultProgress = {
          _id: 'default_' + Date.now(),
          caseId: 'martha_thomas_1879',
          currentLevel: 1,
          maxLevel: 5,
          startTs: new Date(),
          discoveries: [],
          witnessesInterrogated: [],
          breakthroughs: [],
          score: 1000,
          hintsUsed: []
        };
        // Don't return, proceed with loading
      }

      try {
        setLoading(true);

        const progressId = progress?._id || ('default_' + Date.now());

        // Get evidence
        const evidenceData = await evidenceService.getEvidenceByCase(
          'martha_thomas_1879',
          progressId
        );

        if (evidenceData.success) {
          const allEvidence = [
            ...evidenceData.evidence,
            ...(evidenceData.lockedEvidence || [])
          ];
          setEvidence(allEvidence);
        }

        // Get connections
        const connectionsData = await evidenceService.getConnections(progressId);
        if (connectionsData.success) {
          setConnections(connectionsData.connections || []);
        }
      } catch (error) {
        console.error('Error loading evidence:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [progress?._id]);

  const discoveredCount = evidence.filter(e => e.discovered).length;
  const totalCount = evidence.length;

  const filteredEvidence = evidence.filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || item.type === filterType;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading evidence room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/game">
                <Button variant="ghost" size="icon" className="hover:bg-slate-800">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-amber-500" />
                <h1 className="text-xl font-serif font-bold text-white">
                  Evidence Room
                </h1>
              </div>
              <Badge className="bg-amber-500 text-slate-900">
                {discoveredCount}/{totalCount} Discovered
              </Badge>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-amber-500" />
                <span className="font-mono text-white">{progress?.score || 1000}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="font-mono text-slate-300">{formatTime(new Date())}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full container mx-auto px-6 py-6">
          <div className="h-full max-w-7xl mx-auto flex flex-col gap-6">
            {/* Controls */}
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input 
                  placeholder="Search evidence..." 
                  className="pl-10 bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white text-sm"
              >
                <option value="all">All Types</option>
                <option value="physical">Physical</option>
                <option value="document">Document</option>
                <option value="report">Report</option>
                <option value="testimony">Testimony</option>
              </select>

              <div className="flex items-center gap-2 bg-slate-900/50 rounded-lg p-1 border border-slate-700">
                <Button
                  variant={viewMode === "board" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("board")}
                  className={viewMode === "board" ? "bg-amber-500 text-slate-900" : ""}
                >
                  <Network className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className={viewMode === "list" ? "bg-amber-500 text-slate-900" : ""}
                >
                  <Grid3x3 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Cork Board View */}
            {viewMode === "board" && (
              <Card className="flex-1 overflow-hidden border-slate-800 bg-slate-900/50 backdrop-blur-sm">
                <CorkBoard 
                  evidence={filteredEvidence}
                  connections={connections}
                  progressId={progress._id}
                />
              </Card>
            )}

            {/* List View */}
            {viewMode === "list" && (
              <div className="flex-1 overflow-hidden">
                <EvidenceList 
                  evidence={filteredEvidence}
                  progressId={progress._id}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvidenceRoom;