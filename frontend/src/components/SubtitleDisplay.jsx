import { useState, useEffect, useRef, useCallback } from "react";
import PropTypes from "prop-types";

/**
 * SubtitleDisplay - Animated subtitle display with typewriter effect
 * Features: Word-by-word reveal, sync with TTS, fade transitions
 */
const SubtitleDisplay = ({
    text = "",
    isPlaying = false,
    speed = 50, // ms per character
    onComplete,
    className = ""
}) => {
    const [displayedText, setDisplayedText] = useState("");
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const timeoutRef = useRef(null);
    const words = text.split(" ");

    // Reset when text changes
    useEffect(() => {
        setDisplayedText("");
        setCurrentWordIndex(0);
        setIsComplete(false);
    }, [text]);

    // Typewriter effect - word by word
    useEffect(() => {
        if (!text || isComplete) return;

        if (isPlaying || !isComplete) {
            if (currentWordIndex < words.length) {
                const wordDelay = speed * (words[currentWordIndex]?.length || 1);

                timeoutRef.current = setTimeout(() => {
                    setDisplayedText((prev) => {
                        if (prev) {
                            return prev + " " + words[currentWordIndex];
                        }
                        return words[currentWordIndex];
                    });
                    setCurrentWordIndex((prev) => prev + 1);
                }, wordDelay);
            } else if (currentWordIndex >= words.length && !isComplete) {
                setIsComplete(true);
                if (onComplete) {
                    onComplete();
                }
            }
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [text, isPlaying, currentWordIndex, words, speed, isComplete, onComplete]);

    // Skip to end on click
    const handleClick = useCallback(() => {
        if (!isComplete) {
            setDisplayedText(text);
            setCurrentWordIndex(words.length);
            setIsComplete(true);
            if (onComplete) {
                onComplete();
            }
        }
    }, [text, words.length, isComplete, onComplete]);

    if (!text) return null;

    return (
        <div
            className={`
        relative w-full max-w-3xl mx-auto px-6 py-4
        ${className}
      `}
            onClick={handleClick}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => e.key === "Enter" && handleClick()}
        >
            {/* Background blur */}
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm rounded-xl" />

            {/* Subtitle text */}
            <div className="relative z-10">
                <p className="text-lg md:text-xl text-white font-serif leading-relaxed text-center">
                    {displayedText}
                    {!isComplete && (
                        <span className="inline-block w-0.5 h-5 bg-amber-500 ml-1 animate-blink-cursor" />
                    )}
                </p>
            </div>

            {/* Progress indicator */}
            <div className="relative z-10 mt-3">
                <div className="w-full h-0.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-amber-500 transition-all duration-100 ease-linear"
                        style={{
                            width: `${(currentWordIndex / words.length) * 100}%`
                        }}
                    />
                </div>
            </div>

            {/* Skip hint */}
            {!isComplete && (
                <p className="relative z-10 text-center text-xs text-slate-500 mt-2">
                    Click to skip
                </p>
            )}
        </div>
    );
};

SubtitleDisplay.propTypes = {
    text: PropTypes.string,
    isPlaying: PropTypes.bool,
    speed: PropTypes.number,
    onComplete: PropTypes.func,
    className: PropTypes.string,
};

export default SubtitleDisplay;
