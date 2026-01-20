import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";

/**
 * AnimatedPortrait - Full-screen animated character portrait for interrogation
 * Features: breathing animation, blinking, lip-sync, emotional state effects
 */
const AnimatedPortrait = ({
    portraitUrl,
    isSpeaking = false,
    emotionalState = "calm",
    witnessId = "",
    className = ""
}) => {
    const [isBlinking, setIsBlinking] = useState(false);
    const [mouthOpen, setMouthOpen] = useState(false);
    const blinkTimeoutRef = useRef(null);
    const lipSyncIntervalRef = useRef(null);

    // Random blinking effect
    useEffect(() => {
        const scheduleBlink = () => {
            const randomDelay = 3000 + Math.random() * 4000; // 3-7 seconds
            blinkTimeoutRef.current = setTimeout(() => {
                setIsBlinking(true);
                setTimeout(() => setIsBlinking(false), 150); // Blink duration
                scheduleBlink();
            }, randomDelay);
        };

        scheduleBlink();

        return () => {
            if (blinkTimeoutRef.current) {
                clearTimeout(blinkTimeoutRef.current);
            }
        };
    }, []);

    // Lip sync animation when speaking
    useEffect(() => {
        if (isSpeaking) {
            // Simple mouth open/close animation
            lipSyncIntervalRef.current = setInterval(() => {
                setMouthOpen((prev) => !prev);
            }, 150); // Toggle every 150ms for natural speech rhythm
        } else {
            setMouthOpen(false);
            if (lipSyncIntervalRef.current) {
                clearInterval(lipSyncIntervalRef.current);
            }
        }

        return () => {
            if (lipSyncIntervalRef.current) {
                clearInterval(lipSyncIntervalRef.current);
            }
        };
    }, [isSpeaking]);

    // Get CSS filter based on emotional state
    const getEmotionalFilter = () => {
        switch (emotionalState) {
            case "aggressive":
                return "brightness(0.9) saturate(1.2) hue-rotate(-10deg)"; // Slight red tint
            case "nervous":
                return "brightness(1.05) contrast(0.95)"; // Slightly washed out
            case "desperate":
                return "brightness(0.85) saturate(0.9) contrast(1.1)"; // Darker, more contrast
            case "defensive":
                return "brightness(0.95) saturate(1.05)";
            case "calm":
            default:
                return "brightness(1) saturate(1)";
        }
    };

    // Get animation class based on emotional state
    const getEmotionalAnimation = () => {
        switch (emotionalState) {
            case "nervous":
                return "animate-subtle-shake";
            case "aggressive":
                return "animate-aggressive-pulse";
            case "desperate":
                return "animate-desperate-tremble";
            default:
                return "";
        }
    };

    return (
        <div
            className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
        >
            {/* Background gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-slate-950 z-10 pointer-events-none" />

            {/* Vignette effect */}
            <div className="absolute inset-0 shadow-[inset_0_0_150px_50px_rgba(0,0,0,0.8)] z-10 pointer-events-none" />

            {/* Portrait container with animations */}
            <div
                className={`
          relative w-full h-full 
          animate-breathing
          ${getEmotionalAnimation()}
          ${isBlinking ? "animate-blink" : ""}
          ${isSpeaking ? "animate-speaking" : ""}
          transition-all duration-300
        `}
                style={{
                    filter: getEmotionalFilter(),
                }}
            >
                {/* Main portrait image */}
                <img
                    src={portraitUrl}
                    alt={`Portrait of ${witnessId}`}
                    className="w-full h-full object-cover object-top"
                    style={{
                        objectPosition: "center 20%", // Focus on upper body/face
                    }}
                />

                {/* Blink overlay (darkens eyes briefly) */}
                {isBlinking && (
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background: "linear-gradient(to bottom, transparent 15%, rgba(0,0,0,0.3) 20%, rgba(0,0,0,0.3) 25%, transparent 30%)",
                        }}
                    />
                )}

                {/* Speaking indicator glow */}
                {isSpeaking && (
                    <div className="absolute inset-0 pointer-events-none animate-pulse-glow" />
                )}
            </div>

            {/* Emotional state indicator */}
            <div className="absolute top-4 right-4 z-20">
                <div className={`
          px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm
          ${emotionalState === "calm" ? "bg-green-500/20 text-green-400 border border-green-500/30" : ""}
          ${emotionalState === "nervous" ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" : ""}
          ${emotionalState === "defensive" ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" : ""}
          ${emotionalState === "aggressive" ? "bg-red-500/20 text-red-400 border border-red-500/30" : ""}
          ${emotionalState === "desperate" ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : ""}
        `}>
                    {emotionalState.charAt(0).toUpperCase() + emotionalState.slice(1)}
                </div>
            </div>
        </div>
    );
};

AnimatedPortrait.propTypes = {
    portraitUrl: PropTypes.string.isRequired,
    isSpeaking: PropTypes.bool,
    emotionalState: PropTypes.oneOf(["calm", "nervous", "defensive", "aggressive", "desperate"]),
    witnessId: PropTypes.string,
    className: PropTypes.string,
};

export default AnimatedPortrait;
