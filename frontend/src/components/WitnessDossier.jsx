import PropTypes from "prop-types";
import {
    User,
    MapPin,
    Briefcase,
    AlertTriangle,
    Eye,
    FileText,
    X
} from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

/**
 * WitnessDossier - Shows detailed information about the witness being interrogated
 * Includes: photo, name, role, location, suspicion level, known information
 */
const WitnessDossier = ({
    witness,
    portraitUrl,
    isOpen = false,
    onClose,
    className = ""
}) => {
    if (!isOpen || !witness) return null;

    const getSuspicionColor = (level) => {
        switch (level) {
            case "none": return "bg-green-500/20 text-green-400 border-green-500/30";
            case "low": return "bg-green-500/20 text-green-400 border-green-500/30";
            case "medium": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
            case "high": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
            case "prime_suspect": return "bg-red-500/20 text-red-400 border-red-500/30";
            default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
        }
    };

    const getSuspicionLabel = (level) => {
        switch (level) {
            case "none": return "No Suspicion";
            case "low": return "Low Suspicion";
            case "medium": return "Suspicious";
            case "high": return "Highly Suspicious";
            case "prime_suspect": return "Prime Suspect";
            default: return "Unknown";
        }
    };

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${className}`}>
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Dossier Card */}
            <Card className="relative z-10 w-full max-w-lg bg-slate-900 border-slate-700 shadow-2xl">
                {/* Header */}
                <div className="relative border-b border-slate-700">
                    {/* Close Button */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="absolute top-2 right-2 text-slate-400 hover:text-white"
                    >
                        <X className="w-5 h-5" />
                    </Button>

                    {/* Title */}
                    <div className="flex items-center gap-2 p-4">
                        <FileText className="w-5 h-5 text-amber-500" />
                        <h2 className="font-serif font-bold text-lg text-white">Case Dossier</h2>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Portrait and Basic Info */}
                    <div className="flex gap-6 mb-6">
                        {/* Portrait */}
                        <div className="w-32 h-32 rounded-lg overflow-hidden border-2 border-slate-700 flex-shrink-0">
                            {portraitUrl ? (
                                <img
                                    src={portraitUrl}
                                    alt={witness.name}
                                    className="w-full h-full object-cover object-top"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                                    <User className="w-12 h-12 text-white" />
                                </div>
                            )}
                        </div>

                        {/* Basic Details */}
                        <div className="flex-1">
                            <h3 className="font-serif font-bold text-2xl text-white mb-1">
                                {witness.name}
                            </h3>

                            <div className="flex items-center gap-2 text-slate-400 mb-3">
                                <Briefcase className="w-4 h-4" />
                                <span className="text-sm">{witness.role}</span>
                            </div>

                            {/* Suspicion Level */}
                            <Badge className={`${getSuspicionColor(witness.suspicionLevel)} border`}>
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                {getSuspicionLabel(witness.suspicionLevel)}
                            </Badge>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-slate-700 my-4" />

                    {/* Additional Details */}
                    <div className="space-y-4">
                        {/* Status */}
                        <div className="flex items-start gap-3">
                            <Eye className="w-4 h-4 text-amber-500 mt-0.5" />
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Status</p>
                                <p className="text-sm text-slate-300">
                                    {witness.interrogated ? "Previously Interrogated" : "Not Yet Interrogated"}
                                </p>
                            </div>
                        </div>

                        {/* Location */}
                        {witness.location && (
                            <div className="flex items-start gap-3">
                                <MapPin className="w-4 h-4 text-amber-500 mt-0.5" />
                                <div>
                                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Last Known Location</p>
                                    <p className="text-sm text-slate-300">{witness.location}</p>
                                </div>
                            </div>
                        )}

                        {/* Description/Notes */}
                        {witness.description && (
                            <div className="flex items-start gap-3">
                                <FileText className="w-4 h-4 text-amber-500 mt-0.5" />
                                <div>
                                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Notes</p>
                                    <p className="text-sm text-slate-300">{witness.description}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-slate-700 my-4" />

                    {/* Quick Tips */}
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                        <p className="text-xs text-amber-400 font-medium mb-1">Detective's Notes:</p>
                        <p className="text-xs text-slate-400">
                            {witness.suspicionLevel === "prime_suspect"
                                ? "Exercise caution. This individual may become hostile under pressure."
                                : witness.suspicionLevel === "high"
                                    ? "This witness is under heavy suspicion. Look for inconsistencies in their story."
                                    : witness.suspicionLevel === "medium"
                                        ? "Some aspects of this witness's statement warrant further investigation."
                                        : "This witness appears cooperative. They may have useful information about the case."
                            }
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t border-slate-700 p-4">
                    <Button
                        onClick={onClose}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900"
                    >
                        Close Dossier
                    </Button>
                </div>
            </Card>
        </div>
    );
};

WitnessDossier.propTypes = {
    witness: PropTypes.shape({
        id: PropTypes.string,
        name: PropTypes.string,
        role: PropTypes.string,
        suspicionLevel: PropTypes.string,
        interrogated: PropTypes.bool,
        location: PropTypes.string,
        description: PropTypes.string,
    }),
    portraitUrl: PropTypes.string,
    isOpen: PropTypes.bool,
    onClose: PropTypes.func,
    className: PropTypes.string,
};

export default WitnessDossier;
