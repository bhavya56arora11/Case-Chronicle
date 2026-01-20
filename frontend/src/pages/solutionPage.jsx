import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    CheckCircle, AlertCircle, ArrowLeft, Loader2, Send,
    User, FileText, Target, Shield, Sparkles
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useToast } from '../hooks/useToast';
import { progressService } from '../services/progressService';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

const SolutionPage = () => {
    const navigate = useNavigate();
    const { progress, currentCase } = useGame();
    const { success, error: showError } = useToast();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [availableActions, setAvailableActions] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);

    const [solution, setSolution] = useState({
        culprit: '',
        motive: '',
        evidenceIds: []
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        if (!progress?._id) {
            showError('No Progress', 'Please start a case first');
            navigate('/game');
            return;
        }

        try {
            const actionsData = await progressService.getAvailableActions(progress._id);
            if (actionsData.success) {
                setAvailableActions(actionsData.availableActions);

                if (!actionsData.availableActions.canSubmitSolution) {
                    showError('Not Ready', 'Complete more of the investigation before submitting');
                    navigate('/game');
                    return;
                }
            }
        } catch (error) {
            showError('Load Failed', 'Could not load case data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!solution.culprit) {
            showError('Missing Information', 'Please select a culprit');
            return;
        }

        if (!solution.motive) {
            showError('Missing Information', 'Please provide a motive');
            return;
        }

        setSubmitting(true);
        try {
            const response = await progressService.submitSolution(progress._id, solution);

            if (response.success) {
                setResult(response.result);
                setSubmitted(true);
                success('Solution Submitted!', `Score: ${response.result.score}/1000`);
            }
        } catch (error) {
            showError('Submission Failed', error.message || 'Could not submit solution');
        } finally {
            setSubmitting(false);
        }
    };

    const toggleEvidence = (evidenceId) => {
        setSolution(prev => ({
            ...prev,
            evidenceIds: prev.evidenceIds.includes(evidenceId)
                ? prev.evidenceIds.filter(id => id !== evidenceId)
                : [...prev.evidenceIds, evidenceId]
        }));
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
            </div>
        );
    }

    if (submitted && result) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
                <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg">
                    <div className="container mx-auto px-6 py-4">
                        <div className="flex items-center gap-4">
                            <Button onClick={() => navigate('/game')} variant="ghost" size="icon">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <h1 className="text-2xl font-serif font-bold text-white">Solution Results</h1>
                        </div>
                    </div>
                </header>

                <main className="container mx-auto px-6 py-12">
                    <div className="max-w-3xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                        >
                            <Card className={`border-2 p-8 text-center ${result.correct ? 'border-green-500 bg-green-500/10' : 'border-amber-500 bg-amber-500/10'
                                }`}>
                                {result.correct ? (
                                    <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
                                ) : (
                                    <AlertCircle className="w-20 h-20 text-amber-500 mx-auto mb-4" />
                                )}

                                <h2 className="text-3xl font-serif font-bold text-white mb-4">
                                    {result.correct ? 'Case Solved!' : 'Not Quite...'}
                                </h2>

                                <div className="space-y-4 text-left">
                                    <div className="bg-slate-800/50 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-slate-400">Final Score</span>
                                            <span className="text-2xl font-bold text-amber-500">{result.score}/1000</span>
                                        </div>
                                    </div>

                                    <div className="bg-slate-800/50 rounded-lg p-4">
                                        <h3 className="font-semibold text-white mb-2">Feedback</h3>
                                        <p className="text-slate-300">{result.feedback}</p>
                                    </div>

                                    {result.correctCulprit && (
                                        <div className="bg-slate-800/50 rounded-lg p-4">
                                            <h3 className="font-semibold text-white mb-2">The Truth</h3>
                                            <p className="text-slate-300">
                                                <strong>Culprit:</strong> {result.correctCulprit}
                                            </p>
                                            <p className="text-slate-300 mt-2">
                                                <strong>Motive:</strong> {result.correctMotive}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 flex gap-4 justify-center">
                                    <Button onClick={() => navigate('/game')} className="bg-gradient-to-r from-amber-500 to-orange-500">
                                        Back to Hub
                                    </Button>
                                    <Button onClick={() => navigate('/')} variant="outline">
                                        Home
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                </main>
            </div>
        );
    }

    const witnesses = availableActions?.witnesses?.filter(w => w.available) || [];
    const evidence = availableActions?.evidence?.filter(e => e.available) || [];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg sticky top-0 z-10">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button onClick={() => navigate('/game')} variant="ghost" size="icon">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <div>
                                <h1 className="text-2xl font-serif font-bold text-white">Submit Solution</h1>
                                <p className="text-sm text-slate-400">{currentCase?.title || 'The Thames Horror'}</p>
                            </div>
                        </div>
                        <Badge className="bg-amber-500 text-slate-900">
                            Final Submission
                        </Badge>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-12">
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Instructions */}
                    <Card className="border-slate-800 bg-slate-900/80 p-6">
                        <div className="flex items-start gap-3">
                            <Sparkles className="w-6 h-6 text-amber-500 flex-shrink-0 mt-1" />
                            <div>
                                <h2 className="text-lg font-serif font-bold text-white mb-2">Ready to Solve the Case?</h2>
                                <p className="text-slate-300 text-sm">
                                    Based on your investigation, identify the culprit, explain their motive, and select the evidence that supports your conclusion.
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Culprit Selection */}
                    <Card className="border-slate-800 bg-slate-900/80 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <User className="w-5 h-5 text-amber-500" />
                            <h3 className="text-lg font-serif font-bold text-white">Who is the Culprit?</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-3">
                            {witnesses.map((witness) => (
                                <button
                                    key={witness.id}
                                    onClick={() => setSolution(prev => ({ ...prev, culprit: witness.name }))}
                                    className={`p-4 rounded-lg border-2 transition-all text-left ${solution.culprit === witness.name
                                            ? 'border-amber-500 bg-amber-500/10'
                                            : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                                        }`}
                                >
                                    <div className="font-semibold text-white">{witness.name}</div>
                                    <div className="text-sm text-slate-400">{witness.role}</div>
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Motive */}
                    <Card className="border-slate-800 bg-slate-900/80 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Target className="w-5 h-5 text-amber-500" />
                            <h3 className="text-lg font-serif font-bold text-white">What was the Motive?</h3>
                        </div>

                        <textarea
                            value={solution.motive}
                            onChange={(e) => setSolution(prev => ({ ...prev, motive: e.target.value }))}
                            placeholder="Explain why the culprit committed the crime..."
                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none min-h-[120px]"
                        />
                    </Card>

                    {/* Evidence Selection */}
                    <Card className="border-slate-800 bg-slate-900/80 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <FileText className="w-5 h-5 text-amber-500" />
                            <h3 className="text-lg font-serif font-bold text-white">Supporting Evidence</h3>
                        </div>

                        <p className="text-sm text-slate-400 mb-4">Select the evidence that supports your conclusion</p>

                        <div className="space-y-2">
                            {evidence.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => toggleEvidence(item.id)}
                                    className={`w-full p-3 rounded-lg border transition-all text-left ${solution.evidenceIds.includes(item.id)
                                            ? 'border-amber-500 bg-amber-500/10'
                                            : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-white">{item.name}</span>
                                        {solution.evidenceIds.includes(item.id) && (
                                            <CheckCircle className="w-4 h-4 text-amber-500" />
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Submit Button */}
                    <Card className="border-slate-800 bg-slate-900/80 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-semibold text-white mb-1">Ready to submit?</h3>
                                <p className="text-sm text-slate-400">This action cannot be undone</p>
                            </div>
                            <Button
                                onClick={handleSubmit}
                                disabled={submitting || !solution.culprit || !solution.motive}
                                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-8 py-6 text-lg"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5 mr-2" />
                                        Submit Solution
                                    </>
                                )}
                            </Button>
                        </div>
                    </Card>
                </div>
            </main>
        </div>
    );
};

export default SolutionPage;
