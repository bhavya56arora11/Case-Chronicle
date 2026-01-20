import { useState, useEffect, useRef, useCallback } from "react";
import PropTypes from "prop-types";
import { Mic, MicOff, Send, Edit3, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

/**
 * VoiceInput - Speech-to-text input with editable text field
 * Features: Hold-to-speak, real-time transcription, text editing, send button
 */
const VoiceInput = ({
    onSend,
    disabled = false,
    placeholder = "Ask a question...",
    className = ""
}) => {
    const [text, setText] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [speechSupported, setSpeechSupported] = useState(false);
    const [error, setError] = useState(null);

    const recognitionRef = useRef(null);
    const inputRef = useRef(null);

    // Check for speech recognition support
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            setSpeechSupported(true);
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = "en-US";

            recognitionRef.current.onresult = (event) => {
                let finalTranscript = "";
                let interimTranscript = "";

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }

                // Update text with final transcript, show interim while speaking
                if (finalTranscript) {
                    setText((prev) => prev + finalTranscript);
                }
            };

            recognitionRef.current.onerror = (event) => {
                console.error("Speech recognition error:", event.error);
                setError(`Speech recognition error: ${event.error}`);
                setIsRecording(false);
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
                if (isRecording) {
                    // Restart if still holding button
                    try {
                        recognitionRef.current.start();
                    } catch (e) {
                        console.error("Failed to restart recognition:", e);
                    }
                }
            };
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, [isRecording]);

    // Start recording
    const startRecording = useCallback(() => {
        if (!speechSupported || disabled) return;

        setError(null);
        setIsRecording(true);

        try {
            recognitionRef.current.start();
            setIsListening(true);
        } catch (e) {
            console.error("Failed to start recognition:", e);
            setError("Failed to start speech recognition");
        }
    }, [speechSupported, disabled]);

    // Stop recording
    const stopRecording = useCallback(() => {
        setIsRecording(false);

        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        setIsListening(false);
    }, []);

    // Handle send
    const handleSend = useCallback(() => {
        if (!text.trim() || disabled) return;

        onSend(text.trim());
        setText("");
        setError(null);
    }, [text, disabled, onSend]);

    // Handle key press
    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className={`w-full ${className}`}>
            {/* Error message */}
            {error && (
                <div className="mb-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <p className="text-xs text-red-400">{error}</p>
                </div>
            )}

            {/* Input area */}
            <div className="flex items-center gap-2">
                {/* Voice input button */}
                {speechSupported && (
                    <Button
                        variant="outline"
                        size="icon"
                        className={`
              relative flex-shrink-0 transition-all duration-200
              ${isRecording
                                ? "bg-red-500/20 border-red-500 text-red-500 animate-pulse"
                                : "bg-slate-800 border-slate-700 text-slate-400 hover:text-amber-500 hover:border-amber-500"
                            }
            `}
                        onMouseDown={startRecording}
                        onMouseUp={stopRecording}
                        onMouseLeave={stopRecording}
                        onTouchStart={startRecording}
                        onTouchEnd={stopRecording}
                        disabled={disabled}
                        title="Hold to speak"
                    >
                        {isRecording ? (
                            <Mic className="w-4 h-4 animate-pulse" />
                        ) : (
                            <MicOff className="w-4 h-4" />
                        )}

                        {/* Recording indicator */}
                        {isRecording && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
                        )}
                    </Button>
                )}

                {/* Text input */}
                <div className="relative flex-1">
                    <Input
                        ref={inputRef}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={isRecording ? "Listening..." : placeholder}
                        disabled={disabled}
                        className={`
              w-full pr-10 bg-slate-900 border-slate-700 text-white 
              placeholder:text-slate-500 focus:border-amber-500
              ${isRecording ? "border-red-500/50" : ""}
            `}
                    />

                    {/* Edit indicator */}
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Edit3 className="w-4 h-4 text-slate-600" />
                    </div>
                </div>

                {/* Send button */}
                <Button
                    onClick={handleSend}
                    size="icon"
                    className="flex-shrink-0 bg-amber-500 hover:bg-amber-600 text-slate-900"
                    disabled={!text.trim() || disabled}
                >
                    {disabled ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Send className="w-4 h-4" />
                    )}
                </Button>
            </div>

            {/* Help text */}
            <div className="flex items-center justify-between mt-2 px-1">
                <p className="text-xs text-slate-500">
                    {speechSupported
                        ? "Hold mic to speak • Edit text if needed • Press Enter or click Send"
                        : "Type your question • Press Enter or click Send"
                    }
                </p>
                {isListening && (
                    <p className="text-xs text-red-400 animate-pulse">
                        🎤 Listening...
                    </p>
                )}
            </div>
        </div>
    );
};

VoiceInput.propTypes = {
    onSend: PropTypes.func.isRequired,
    disabled: PropTypes.bool,
    placeholder: PropTypes.string,
    className: PropTypes.string,
};

export default VoiceInput;
