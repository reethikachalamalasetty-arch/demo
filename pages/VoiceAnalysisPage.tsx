
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { Spinner } from '../components/Spinner';
import { MicrophoneIcon, StopIcon, TrashIcon, SpeakerWaveIcon, SpeakerXMarkIcon, SpotifyIcon, YouTubeIcon, SaveIcon, WaveformIcon, FaceSmileIcon, CubeIcon, ClockIcon, PlayIcon, PauseIcon } from '../components/icons';

interface VoiceAnalysisResult {
    primaryAudioType: "Speech" | "Music" | "Mixed (Speech with Music)" | "Ambient/Soundscape";
    speechAnalysis?: {
        summary: string;
        emojis: string;
    };
    musicAnalysis?: {
        songTitle?: string;
        artist?: string;
        confidence?: "High" | "Medium" | "Low";
        genre?: string;
        mood?: string;
        instrumentation?: string;
        fact?: string;
    };
}

interface HistoryItem {
    id: string;
    timestamp: Date;
    audioData: { base64: string, mimeType: string, url: string };
    result: VoiceAnalysisResult;
}


const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string; }> = ({ icon, label, value }) => (
    <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 text-cyan-400 mt-1">{icon}</div>
        <div>
            <p className="text-sm font-semibold text-gray-400">{label}</p>
            <p className="text-gray-200">{value}</p>
        </div>
    </div>
);


const AnalysisResultDisplay: React.FC<{ result: VoiceAnalysisResult }> = ({ result }) => {
    const { primaryAudioType, speechAnalysis, musicAnalysis } = result;

    return (
        <div className="space-y-4">
            <div className="text-center bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                <p className="text-sm text-gray-400">Primary Audio Type</p>
                <p className="text-xl font-bold text-white">{primaryAudioType}</p>
            </div>

            {speechAnalysis && (
                <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                    <h4 className="font-bold text-lg text-cyan-400 mb-3">Speech Analysis</h4>
                    <div className="text-gray-300 whitespace-pre-wrap font-mono text-sm">
                        <p>{speechAnalysis.summary}</p>
                        {speechAnalysis.emojis && <p className="mt-3 text-xl">{speechAnalysis.emojis}</p>}
                    </div>
                </div>
            )}

            {musicAnalysis && (
                <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 space-y-4">
                    <h4 className="font-bold text-lg text-cyan-400">Music Analysis</h4>
                    
                    {musicAnalysis.songTitle && musicAnalysis.artist ? (
                        <div>
                            <h5 className="font-semibold text-lg text-white">{musicAnalysis.songTitle}</h5>
                            <p className="text-md text-gray-400">by {musicAnalysis.artist}</p>
                            {musicAnalysis.confidence && <p className="text-xs italic text-gray-500 mt-1">Confidence: {musicAnalysis.confidence}</p>}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 italic">Could not identify a specific song, but analyzed musical qualities.</p>
                    )}

                    <div className="space-y-3 border-t border-gray-700 pt-3">
                        {musicAnalysis.genre && <InfoRow icon={<WaveformIcon className="w-5 h-5" />} label="Genre" value={musicAnalysis.genre} />}
                        {musicAnalysis.mood && <InfoRow icon={<FaceSmileIcon className="w-5 h-5" />} label="Mood" value={musicAnalysis.mood} />}
                        {musicAnalysis.instrumentation && <InfoRow icon={<CubeIcon className="w-5 h-5" />} label="Instrumentation" value={musicAnalysis.instrumentation} />}
                    </div>

                    {musicAnalysis.fact && (
                        <div className="bg-gray-800 p-3 rounded-md">
                            <p className="font-semibold text-sm mb-1 text-cyan-400">Fun Fact</p>
                            <p className="text-sm text-gray-300">{musicAnalysis.fact}</p>
                        </div>
                    )}
                    
                    {musicAnalysis.songTitle && musicAnalysis.artist && (
                        <div>
                            <p className="font-semibold text-sm mb-2">Search on:</p>
                            <div className="flex space-x-3">
                                <a href={`https://open.spotify.com/search/${encodeURIComponent(`${musicAnalysis.songTitle} ${musicAnalysis.artist}`)}`} target="_blank" rel="noopener noreferrer" className="bg-[#1DB954] hover:bg-[#1ED760] text-white font-bold py-2 px-4 rounded-lg inline-flex items-center transition-colors">
                                <SpotifyIcon className="w-5 h-5 mr-2" />
                                <span>Spotify</span>
                                </a>
                                <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${musicAnalysis.songTitle} ${musicAnalysis.artist}`)}`} target="_blank" rel="noopener noreferrer" className="bg-[#FF0000] hover:bg-[#ff3333] text-white font-bold py-2 px-4 rounded-lg inline-flex items-center transition-colors">
                                <YouTubeIcon className="w-5 h-5 mr-2" />
                                <span>YouTube</span>
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            )}
            
            {!speechAnalysis && !musicAnalysis && (
                <p className="text-gray-500 text-center pt-4">The AI analyzed the audio but did not extract specific speech or music details.</p>
            )}
        </div>
    );
};


export const VoiceAnalysisPage: React.FC = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [permissionError, setPermissionError] = useState('');
    const [audioData, setAudioData] = useState<{ base64: string, mimeType: string, url: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<VoiceAnalysisResult | null>(null);
    const [error, setError] = useState('');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [volume, setVolume] = useState(1);
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
    const [analysisHistory, setAnalysisHistory] = useState<HistoryItem[]>([]);
    const [playingHistoryAudio, setPlayingHistoryAudio] = useState<{ id: string, element: HTMLAudioElement } | null>(null);


    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerIntervalRef = useRef<number | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);
    
    useEffect(() => {
        return () => {
            if (window.speechSynthesis && window.speechSynthesis.speaking) {
                window.speechSynthesis.cancel();
            }
        };
    }, [result]);

    useEffect(() => {
        if (isRecording) {
            timerIntervalRef.current = window.setInterval(() => {
                setRecordingTime(prevTime => prevTime + 1);
            }, 1000);
        } else {
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
                timerIntervalRef.current = null;
            }
        }

        return () => {
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
            }
        };
    }, [isRecording]);

    useEffect(() => {
        const populateVoiceList = () => {
            if (typeof speechSynthesis === 'undefined') {
                return;
            }
            const availableVoices = speechSynthesis.getVoices();
            if (availableVoices.length > 0) {
                const englishVoices = availableVoices.filter(voice => voice.lang.startsWith('en-'));
                setVoices(englishVoices);

                if (selectedVoiceURI === '' && englishVoices.length > 0) {
                    const googleVoice = englishVoices.find(voice => voice.name.includes('Google'));
                    setSelectedVoiceURI(googleVoice ? googleVoice.voiceURI : englishVoices[0].voiceURI);
                }
            }
        };

        populateVoiceList();
        if (typeof speechSynthesis !== 'undefined' && speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = populateVoiceList;
        }

        return () => {
            if (typeof speechSynthesis !== 'undefined') {
                speechSynthesis.onvoiceschanged = null;
            }
        };
    }, []);

    useEffect(() => {
        return () => {
            if (playingHistoryAudio) {
                playingHistoryAudio.element.pause();
            }
        };
    }, [playingHistoryAudio]);


    const cleanupStream = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };
    
    const startRecording = async () => {
        if (playingHistoryAudio) {
            playingHistoryAudio.element.pause();
            setPlayingHistoryAudio(null);
        }

        setPermissionError('');
        setError('');
        setResult(null);
        setAudioData(null);
        setRecordingTime(0);

        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                setIsRecording(true);
                const recorder = new MediaRecorder(stream);
                mediaRecorderRef.current = recorder;
                audioChunksRef.current = [];
                
                recorder.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };
                
                recorder.onstop = () => {
                    const mimeType = recorder.mimeType;
                    const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
                    const audioUrl = URL.createObjectURL(audioBlob);
                    
                    const reader = new FileReader();
                    reader.readAsDataURL(audioBlob);
                    reader.onloadend = () => {
                        const base64String = (reader.result as string).split(',')[1];
                        setAudioData({ base64: base64String, mimeType, url: audioUrl });
                    };
                    cleanupStream();
                };

                recorder.start();

            } catch (err) {
                console.error('Error accessing microphone:', err);
                let message = "Could not start recording. Please check your microphone and browser settings.";
                if (err instanceof Error) {
                    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                        message = "Microphone access denied. Please grant permission in your browser's address bar and refresh the page.";
                    } else if (err.name === 'NotFoundError') {
                        message = "No microphone found. Please make sure your microphone is connected and enabled.";
                    }
                }
                setPermissionError(message);
                setIsRecording(false);
            }
        } else {
            setPermissionError("Your browser does not support audio recording. Please try a different browser like Chrome or Firefox.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleAnalyzeClick = async () => {
        if (!audioData) {
            setError('Please record some audio first.');
            return;
        }
        setIsLoading(true);
        setResult(null);
        setError('');
        try {
            const responseText = await geminiService.analyzeVoice(audioData.base64, audioData.mimeType);
            const sanitizedText = responseText.trim().replace(/^```json\s*|```\s*$/g, '');
            const parsedResult: VoiceAnalysisResult = JSON.parse(sanitizedText);
            setResult(parsedResult);

            const newHistoryItem: HistoryItem = {
                id: `analysis-${Date.now()}`,
                timestamp: new Date(),
                audioData: audioData,
                result: parsedResult,
            };
            setAnalysisHistory(prev => [newHistoryItem, ...prev]);

        } catch (e) {
            console.error("Analysis failed:", e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(`Analysis could not be completed. The AI may have returned an invalid format. Please try again. (Details: ${errorMessage})`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = () => {
        setAudioData(null);
        setResult(null);
        setError('');
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
        }
        if (playingHistoryAudio) {
            playingHistoryAudio.element.pause();
            setPlayingHistoryAudio(null);
        }
    };

    const handleToggleSpeech = () => {
        if (!result || !('speechSynthesis' in window)) {
            return;
        }
    
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        } else {
            let textToSpeak = '';
            if (result.speechAnalysis?.summary) {
                textToSpeak = result.speechAnalysis.summary;
            } else if (result.musicAnalysis?.fact) {
                textToSpeak = result.musicAnalysis.fact;
            } else {
                textToSpeak = `The AI identified this as ${result.primaryAudioType}.`;
            }
    
            if (textToSpeak) {
                const utterance = new SpeechSynthesisUtterance(textToSpeak);
                const selectedVoice = voices.find(voice => voice.voiceURI === selectedVoiceURI);
                if (selectedVoice) {
                    utterance.voice = selectedVoice;
                }
                utterance.onstart = () => setIsSpeaking(true);
                utterance.onend = () => setIsSpeaking(false);
                utterance.onerror = (e) => {
                    console.error("Speech synthesis error:", e);
                    setIsSpeaking(false);
                };
                window.speechSynthesis.speak(utterance);
            }
        }
    };

    const formatTime = (totalSeconds: number) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(event.target.value);
        setVolume(newVolume);
        if (audioRef.current) {
            audioRef.current.volume = newVolume;
        }
    };
    
    const handleDownload = () => {
        if (!audioData) return;
        const link = document.createElement('a');
        link.href = audioData.url;
        const extension = audioData.mimeType.split('/')[1]?.split(';')[0] || 'wav';
        link.download = `recording-${new Date().toISOString()}.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleViewHistoryItem = (item: HistoryItem) => {
        setAudioData(item.audioData);
        setResult(item.result);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteHistoryItem = (id: string) => {
        setAnalysisHistory(prev => prev.filter(item => item.id !== id));
        if (playingHistoryAudio?.id === id) {
            playingHistoryAudio.element.pause();
            setPlayingHistoryAudio(null);
        }
    };

    const handleToggleHistoryAudio = (item: HistoryItem) => {
        if (playingHistoryAudio && playingHistoryAudio.id === item.id) {
            playingHistoryAudio.element.pause();
            setPlayingHistoryAudio(null);
        } else {
            if (playingHistoryAudio) {
                playingHistoryAudio.element.pause();
            }
            const audio = new Audio(item.audioData.url);
            audio.onplay = () => setPlayingHistoryAudio({ id: item.id, element: audio });
            audio.onpause = () => setPlayingHistoryAudio(null);
            audio.onended = () => setPlayingHistoryAudio(null);
            audio.onerror = () => setPlayingHistoryAudio(null);
            audio.play().catch(e => console.error("Error playing audio:", e));
        }
    };

    const getHistorySummary = (result: VoiceAnalysisResult): string => {
        if (result.primaryAudioType === 'Speech' && result.speechAnalysis?.summary) {
            return result.speechAnalysis.summary;
        }
        if (result.primaryAudioType === 'Music' && result.musicAnalysis) {
            if (result.musicAnalysis.songTitle && result.musicAnalysis.artist) {
                return `${result.musicAnalysis.songTitle} by ${result.musicAnalysis.artist}`;
            }
            return `A ${result.musicAnalysis.mood || ''} ${result.musicAnalysis.genre || 'song'}.`;
        }
        if (result.primaryAudioType === 'Mixed (Speech with Music)') {
            let summary = result.speechAnalysis?.summary || 'Speech with music.';
            if (result.musicAnalysis?.songTitle) {
                summary += ` Music: ${result.musicAnalysis.songTitle}.`;
            }
            return summary;
        }
        return `An ${result.primaryAudioType.toLowerCase()} recording.`;
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
                <h2 className="text-2xl font-bold mb-2 text-white">Voice Analysis</h2>
                <p className="text-gray-300">Record your voice, a song, or even speech with background music. The AI will analyze speech characteristics, identify music, and describe its genre, mood, and instrumentation.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="flex flex-col items-center space-y-6">
                    <div className="w-full max-w-lg bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 flex flex-col items-center justify-center space-y-4">
                        <div className="flex items-center justify-center space-x-3 h-8">
                            <h3 className="text-lg font-semibold text-white">
                                {isRecording ? "Recording in Progress" : (audioData ? "Recording Complete" : "Ready to Record")}
                            </h3>
                            {isRecording && (
                                <span className="text-lg font-mono text-cyan-400 bg-gray-900/50 px-2 py-0.5 rounded-md tabular-nums tracking-wider">
                                    {formatTime(recordingTime)}
                                </span>
                            )}
                        </div>
                        <button
                            onClick={isRecording ? stopRecording : startRecording}
                            disabled={isLoading}
                            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-4 ${isRecording ? 'bg-red-600 hover:bg-red-700 ring-red-400 animate-pulse' : 'bg-cyan-500 hover:bg-cyan-600 ring-cyan-400'} disabled:bg-gray-600 disabled:ring-gray-500 disabled:cursor-not-allowed disabled:animate-none`}
                        >
                            {isRecording ? <StopIcon className="w-10 h-10 text-white" /> : <MicrophoneIcon className="w-10 h-10 text-white" />}
                        </button>
                        {permissionError && (
                            <div className="w-full mt-2 bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm text-center" role="alert">
                                {permissionError}
                            </div>
                        )}
                    </div>
                    
                    {audioData && (
                        <div className="w-full max-w-lg bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-4 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-white">Your Recording</h3>
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={handleDownload}
                                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full transition-colors"
                                        aria-label="Download recording"
                                        title="Download Recording"
                                    >
                                        <SaveIcon className="w-5 h-5" />
                                    </button>
                                    <button 
                                        onClick={handleClear} 
                                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full transition-colors" 
                                        aria-label="Clear recording"
                                        title="Clear Recording"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            <audio ref={audioRef} src={audioData.url} controls className="w-full" />
                            <div className="flex items-center space-x-3 pt-2">
                                <SpeakerWaveIcon className="w-5 h-5 text-gray-400" />
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.01"
                                    value={volume}
                                    onChange={handleVolumeChange}
                                    className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                    aria-label="Volume control"
                                />
                            </div>
                            <button
                                onClick={handleAnalyzeClick}
                                disabled={!audioData || isLoading || isRecording}
                                className="w-full bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                            >
                                {isLoading ? <Spinner /> : null}
                                <span>{isLoading ? 'Analyzing...' : 'Analyze Voice'}</span>
                            </button>
                        </div>
                    )}
                </div>

                <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 min-h-[300px]">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold text-white">Analysis Result</h3>
                        {result && voices.length > 0 && (
                             <div className="flex items-center space-x-2">
                                <select
                                    value={selectedVoiceURI}
                                    onChange={(e) => setSelectedVoiceURI(e.target.value)}
                                    className="bg-gray-700 border border-gray-600 rounded-md py-1.5 px-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 max-w-[150px] md:max-w-[200px]"
                                    aria-label="Select narration voice"
                                >
                                    {voices.map((voice) => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>
                                            {voice.name}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleToggleSpeech}
                                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full transition-colors"
                                    aria-label={isSpeaking ? "Stop reading result" : "Read result aloud"}
                                    title={isSpeaking ? "Stop Reading" : "Read Aloud"}
                                >
                                    {isSpeaking ? <SpeakerXMarkIcon className="w-6 h-6" /> : <SpeakerWaveIcon className="w-6 h-6" />}
                                </button>
                            </div>
                        )}
                    </div>
                    {isLoading && (
                        <div className="flex justify-center items-center h-full">
                            <p className="text-gray-400">Analyzing voice with Gemini...</p>
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg" role="alert">
                            <p className="font-bold">Analysis Error</p>
                            <p className="text-sm">{error}</p>
                        </div>
                    )}
                    {result && <AnalysisResultDisplay result={result} />}
                    {!isLoading && !error && !result && (
                        <p className="text-gray-500">Record your voice and click "Analyze Voice" to see the results here.</p>
                    )}
                </div>
            </div>

            {analysisHistory.length > 0 && (
                <div className="mt-12">
                    <h2 className="text-2xl font-bold mb-4 text-white">Analysis History</h2>
                    <div className="space-y-4">
                        {analysisHistory.map(item => (
                            <div key={item.id} className="bg-black/20 backdrop-blur-lg border border-white/20 rounded-xl p-4 flex flex-col sm:flex-row items-start gap-4 transition-all hover:border-cyan-500/50">
                                <div className="flex-grow">
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-2">
                                        <span className="bg-cyan-500/20 text-cyan-300 font-semibold px-3 py-1 rounded-full text-sm">{item.result.primaryAudioType}</span>
                                        <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                                            <ClockIcon className="w-4 h-4" />
                                            <span>{item.timestamp.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <p className="text-gray-300 line-clamp-2">{getHistorySummary(item.result)}</p>
                                </div>
                                <div className="flex-shrink-0 flex items-center gap-2 mt-2 sm:mt-0 self-start sm:self-center">
                                    <button
                                        onClick={() => handleToggleHistoryAudio(item)}
                                        className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-full transition-colors"
                                        title={playingHistoryAudio?.id === item.id ? "Pause Audio" : "Play Audio"}
                                    >
                                        {playingHistoryAudio?.id === item.id ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
                                    </button>
                                    <button 
                                        onClick={() => handleViewHistoryItem(item)}
                                        className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                                    >
                                        View
                                    </button>
                                    <button
                                        onClick={() => handleDeleteHistoryItem(item.id)}
                                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/50 rounded-full transition-colors"
                                        title="Delete Analysis"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
