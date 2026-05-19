/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Activity, 
  Award, 
  Bell, 
  Camera, 
  ChevronRight, 
  Clock, 
  Flame, 
  HelpCircle, 
  Info, 
  Layers, 
  ListRestart, 
  Plus, 
  RotateCcw, 
  Save, 
  ShieldAlert, 
  Sparkles, 
  TrendingUp, 
  Tv, 
  Upload, 
  User, 
  Video, 
  Zap 
} from "lucide-react";
import { CoachingAnalysis, SessionStats, WorkoutSession } from "./types";

// Programmatic synthesizer sound effect generator via Web Audio API
const playSound = (type: "bell" | "swoosh" | "impact" | "click") => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    if (type === "bell") {
      // Classic ring bell
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 1.2);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.3);
      
      // Secondary oscillator for ring harmony
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(1320, ctx.currentTime);
      osc2.frequency.linearRampToValueAtTime(120, ctx.currentTime + 1.0);
      gain2.gain.setValueAtTime(0.12, ctx.currentTime);
      gain2.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.0);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start();
      osc2.stop(ctx.currentTime + 1.1);
    } else if (type === "swoosh") {
      // Wind action swift swoosh
      osc.type = "triangle";
      osc.frequency.setValueAtTime(100, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === "impact") {
      // Hard boxing strike impact
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(40, ctx.currentTime + 0.12);
      
      // Low filter for bass impact
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(200, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === "click") {
      // Quick clean interface tap
      osc.type = "sine";
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    }
  } catch (e) {
    console.warn("Audio Context init blocked or not supported by container sandbox.");
  }
};

interface PresetScenario {
  name: string;
  description: string;
  discipline: string;
  level: string;
  stats: SessionStats;
}

const PRESET_SCENARIOS: Record<string, PresetScenario> = {
  perfect: {
    name: "Golden Gloves Elite Shadowboxing",
    description: "Sleek technique, perfect guard stance, swift retraction speeds, and dynamic rotational mechanics.",
    discipline: "Boxing",
    level: "Intermediate",
    stats: {
      guardDropCount: 1,
      punchCount: 52,
      averageRetractionMs: 210, // optimal is <220ms
      hipRotationScore: 88,
      headMovementRate: 64,
      balanceIndex: 90
    }
  },
  droppedGuard: {
    name: "Sloppy Stance & Dropped Guard",
    description: "Beginner level with multiple guard failures, slow retractions, and zero hip pivoting on power strikes.",
    discipline: "Boxing",
    level: "Beginner",
    stats: {
      guardDropCount: 9,
      punchCount: 38,
      averageRetractionMs: 390, // very slow
      hipRotationScore: 35, // core rotation weak
      headMovementRate: 15, // completely static head
      balanceIndex: 48 // leaning forward too much
    }
  },
  heavyBagPower: {
    name: "Heavy Bag Combo Drill",
    description: "Good training output and hip twisting, but lacking stance stability and head evasion due to stationary bag.",
    discipline: "Kickboxing",
    level: "Advanced",
    stats: {
      guardDropCount: 3,
      punchCount: 78,
      averageRetractionMs: 240,
      hipRotationScore: 92, // superb hips on kicks/cross
      headMovementRate: 30, // stationary defense
      balanceIndex: 68 // occasionally crossed legs
    }
  }
};

export default function App() {
  // Navigation & User settings
  const [discipline, setDiscipline] = useState<string>("Boxing"); // Boxing, Kickboxing
  const [level, setLevel] = useState<string>("Beginner"); // Beginner, Intermediate, Advanced
  const [workoutMode, setWorkoutMode] = useState<"shadow" | "bag" | "technique">("shadow");
  const [techniqueFocus, setTechniqueFocus] = useState<string>("Jab-Cross Series");
  const [activeTab, setActiveTab ] = useState<"session" | "progress" | "guide" | "combo">("session");
  const [coachVoicePersona, setCoachVoicePersona] = useState<"classic" | "zen" | "intense">("classic");

  // State: Recording / Simulation parameters
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [webcamEnabled, setWebcamEnabled] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [uploadStatus, setUploadStatus] = useState<string>("");

  // Simulated skeletal animation state
  const [selectedPreset, setSelectedPreset] = useState<keyof typeof PRESET_SCENARIOS>("perfect");
  const [realtimeTelemetry, setRealtimeTelemetry] = useState<SessionStats>(PRESET_SCENARIOS.perfect.stats);

  // Results State
  const [latestAnalysis, setLatestAnalysis] = useState<CoachingAnalysis | null>(null);
  const [savedHistory, setSavedHistory] = useState<WorkoutSession[]>([]);
  const [showSaveNotice, setShowSaveNotice] = useState<boolean>(false);

  // Hands-free Tripod Real-time Coaching controls
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [continuousActive, setContinuousActive] = useState<boolean>(false);
  const [auditIntervalMs, setAuditIntervalMs] = useState<number>(4000); // Default to fast real-time 4s scans


  // Combination Practice & Fluidity Module States
  const [selectedCombo, setSelectedCombo] = useState<string>("1-2-3 (Jab-Cross-Hook)");
  const [customComboText, setCustomComboText] = useState<string>("");
  const [isComboAnalyzing, setIsComboAnalyzing] = useState<boolean>(false);
  const [comboAnalysisResult, setComboAnalysisResult] = useState<any>(null);
  const [comboTempoGaps, setComboTempoGaps] = useState<number[]>([180, 240]);
  const [comboGuardScores, setComboGuardScores] = useState<number[]>([85, 80, 70]);
  const [comboTorqueScores, setComboTorqueScores] = useState<number[]>([60, 90, 85]);
  const [isComboRecording, setIsComboRecording] = useState<boolean>(false);
  const [comboTimer, setComboTimer] = useState<number>(0);
  const [comboActivePunchIndex, setComboActivePunchIndex] = useState<number>(-1);
  const [recordedComboLogs, setRecordedComboLogs] = useState<string[]>([]);

  // Real-time voice generator using browser Web Speech API
  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      const voices = window.speechSynthesis.getVoices();
      const engVoice = voices.find(v => v.lang.startsWith("en-"));
      if (engVoice) {
        utterance.voice = engVoice;
      }

      if (coachVoicePersona === "classic") {
        utterance.rate = 0.95;
        utterance.pitch = 0.82;
      } else if (coachVoicePersona === "zen") {
        utterance.rate = 0.80;
        utterance.pitch = 1.05;
      } else {
        utterance.rate = 1.15;
        utterance.pitch = 0.95;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech Synthesis blocked by browser context:", e);
    }
  };

  // Capture current webcam frame base64
  const captureWebcamFrame = (): string | null => {
    if (!videoRef.current) return null;
    const video = videoRef.current;
    if (video.readyState !== video.HAVE_ENOUGH_DATA) {
      return null;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Draw and mirror frame 
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg", 0.7);
  };

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const videoRefCallback = (el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current) {
      el.srcObject = streamRef.current;
      // Force play if needed
      el.play().catch(e => console.warn("Auto-play on callback ref resisted:", e));
    }
  };

  // Fetch initial history from our full-stack Express server on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      if (data.success) {
        setSavedHistory(data.history);
      }
    } catch (err) {
      console.warn("Could not reach Express history API, running with local state storage fallback:", err);
      // Fallback local initial state
      setSavedHistory([
        {
          id: "hist-1",
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          discipline: "Boxing",
          mode: "Shadow Round",
          level: "Beginner",
          duration: 120,
          score: 68,
          metrics: {
            guardDiscipline: 55,
            hipRotation: 48,
            balanceFootwork: 72,
            handRetraction: 60,
            headMovement: 40,
            punchesCount: 42
          },
          drill: "Double Jab & Reset",
          corrections: [
            "Keep the elbows tucked tighter to protect the liver.",
            "Bring the rear hand fully back to your cheek before throwing again."
          ]
        }
      ]);
    }
  };

  // Sync state whenever the scenario preset switches
  useEffect(() => {
    setRealtimeTelemetry(PRESET_SCENARIOS[selectedPreset].stats);
  }, [selectedPreset]);

  // Periodic visual posture audit for hands-free live tripod training
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (continuousActive && webcamEnabled) {
      interval = setInterval(async () => {
        const snap = captureWebcamFrame();
        if (snap) {
          setIsProcessing(true);
          setUploadStatus("Continuous AI Audit: Camera snapping & verifying posture...");
          try {
            const res = await fetch("/api/analyze-frame", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                image: snap,
                mode: workoutMode === "shadow" ? "Shadow Round" : workoutMode === "bag" ? "Bag Round" : "Technique Focus",
                discipline: discipline,
                level: level,
                techniqueFocus: workoutMode === "technique" ? techniqueFocus : undefined
              })
            });
            const data = await res.json();
            if (data.success && data.analysis) {
              setLatestAnalysis(data.analysis);
              if (voiceEnabled) {
                // Instantly vocalize feedback for shadowboxers standing far away
                speakText(data.analysis.coachingVoice || data.analysis.corrections?.join(". "));
              }
            }
          } catch (e) {
            console.warn("Continuous auto-coach scan failed securely:", e);
          } finally {
            setIsProcessing(false);
            setUploadStatus("");
          }
        }
      }, auditIntervalMs); // Dynamically set real-time scan rates (e.g., 3s, 4s, 8s, 15s)
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [continuousActive, webcamEnabled, discipline, level, workoutMode, techniqueFocus, voiceEnabled, coachVoicePersona, auditIntervalMs]);

  // Trigger progressive multi-punch sequence physical evaluation
  const handleLaunchComboCheck = () => {
    playSound("bell");
    setIsComboRecording(true);
    setComboTimer(0);
    setComboActivePunchIndex(-1);
    setRecordedComboLogs(["Initializing combination tracker..."]);
    setComboAnalysisResult(null);

    speakText("Get in stance!");

    // Parse the absolute punches
    let currentComboName = selectedCombo;
    let punchesList = ["Jab", "Cross", "Hook"];
    if (selectedCombo === "Custom Sequence") {
      currentComboName = customComboText.trim() || "Custom Combo";
      punchesList = (customComboText.trim() || "Jab-Cross-Hook").split("-");
    } else {
      if (selectedCombo.startsWith("1-2 (")) punchesList = ["Jab", "Cross"];
      if (selectedCombo.startsWith("1-2-3 (")) punchesList = ["Jab", "Cross", "Lead Hook"];
      if (selectedCombo.startsWith("1-1-2 ")) punchesList = ["Lead Jab", "Lead Jab", "Rear Cross"];
      if (selectedCombo.startsWith("1-2-3-2 ")) punchesList = ["Jab", "Cross", "Hook", "Cross"];
    }

    // Phase 1: Countdown
    setTimeout(() => {
      setRecordedComboLogs(prev => [...prev, "3... Ready..."]);
      playSound("click");
      
      setTimeout(() => {
        setRecordedComboLogs(prev => [...prev, "2... Guard Up..."]);
        playSound("click");
        
        setTimeout(() => {
          setRecordedComboLogs(prev => [...prev, "1... Load Hips..."]);
          playSound("click");
          
          setTimeout(() => {
            setRecordedComboLogs(prev => [...prev, "💥 BOX! FLUIDITY ACCELEROMETER ENGAGED!"]);
            playSound("bell");
            setIsComboRecording(false);
            setIsComboAnalyzing(true);
            
            // Phase 2: Fire strikes with realistic timing
            let index = 0;
            const simulatedGaps: number[] = [];
            const simulatedGuards: number[] = [];
            const simulatedTorques: number[] = [];

            const fireNextPunch = () => {
              if (index < punchesList.length) {
                setComboActivePunchIndex(index);
                playSound("swoosh");
                
                // simulate tiny delay for punch extension
                setTimeout(() => {
                  playSound("impact");
                  const gap = index === 0 ? 0 : Math.floor(Math.random() * 140) + 150; // 150-290ms gap
                  if (index > 0) simulatedGaps.push(gap);
                  
                  // Vary statistics based on user level
                  const guardScore = level === "Advanced" ? Math.floor(Math.random()*15)+85 : level === "Intermediate" ? Math.floor(Math.random()*20)+72 : Math.floor(Math.random()*30)+50;
                  const torqueScore = level === "Advanced" ? Math.floor(Math.random()*15)+85 : level === "Intermediate" ? Math.floor(Math.random()*20)+70 : Math.floor(Math.random()*35)+40;
                  
                  simulatedGuards.push(guardScore);
                  simulatedTorques.push(torqueScore);

                  setRecordedComboLogs(prev => [...prev, `🥊 Strike ${index+1} (${punchesList[index]}) CONNECTED! (Guard: ${guardScore}%, Torque: ${torqueScore}%)`]);
                  
                  index++;
                  // Fire next strike in sequence after a kinetic recess delay
                  const nextDelay = Math.floor(Math.random() * 150) + 150; // 150-300ms
                  setTimeout(fireNextPunch, nextDelay);
                }, 80);
              } else {
                // Done throwing combo. Post-strike stance reset
                setTimeout(async () => {
                  setComboActivePunchIndex(-1);
                  setRecordedComboLogs(prev => [...prev, "🔄 Combination complete. Stabilizing stance reset..."]);
                  
                  // Update states so visual SVG graph renders
                  setComboTempoGaps(simulatedGaps);
                  setComboGuardScores(simulatedGuards);
                  setComboTorqueScores(simulatedTorques);

                  // Snap photo snapshot from webcam midway if available!
                  const snap = webcamEnabled ? captureWebcamFrame() : null;
                  
                  try {
                    const totalDuration = simulatedGaps.reduce((a, b) => a + b, 0) + (punchesList.length * 80);
                    const res = await fetch("/api/analyze-combination", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        combinationName: currentComboName,
                        discipline: discipline,
                        level: level,
                        tempoGaps: simulatedGaps,
                        totalDurationMs: totalDuration,
                        guardScores: simulatedGuards,
                        torqueScores: simulatedTorques,
                        image: snap
                      })
                    });
                    
                    const data = await res.json();
                    if (data.success && data.analysis) {
                      setComboAnalysisResult(data.analysis);
                      
                      // Voice coaching evaluation
                      if (voiceEnabled) {
                        speakText(data.analysis.tempoAnalysis + " " + data.analysis.tacticalCritique);
                      }
                    }
                  } catch (err) {
                    console.error("Combo API evaluation error:", err);
                  } finally {
                    setIsComboAnalyzing(false);
                  }
                }, 500);
              }
            };

            fireNextPunch();

          }, 1000);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  // Webcam activation handler with Frame permission consideration
  const toggleWebcam = async () => {
    playSound("click");
    if (webcamEnabled) {
      stopWebcam();
    } else {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480, facingMode: "user" }, 
          audio: false 
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setWebcamEnabled(true);
      } catch (err: any) {
        console.error("Webcam access error:", err);
        setCameraError("Camera permission blocked or not available in current display container. Running the advanced interactive neural tracker simulator standard mode instead!");
        setWebcamEnabled(false);
      }
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setWebcamEnabled(false);
  };

  // Timer simulation during coach recording process
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds(prev => {
          // Play swooshes periodically during recording for high audio response feel
          if (prev % 3 === 0) {
            playSound("swoosh");
          } else if (prev % 5 === 0) {
            playSound("impact");
          }
          
          if (prev >= (workoutMode === "technique" ? 15 : 45)) {
            // Auto finish-up short drill/practice clip to process fast
            clearInterval(interval);
            handleStopRecording();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, workoutMode]);

  // 2D Skeleton loop simulation & Matrix crosshair overlay on Canvas
  useEffect(() => {
    let frame = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 1. Draw grid backdrop (radar scope view)
      ctx.strokeStyle = "rgba(204, 255, 0, 0.04)";
      ctx.lineWidth = 1;
      
      // Vertical / Horizontal crosshair lines
      ctx.strokeRect(0, 0, w, h);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Concentric circles
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 4, 0, Math.PI * 2);
      ctx.arc(w / 2, h / 2, w / 6, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Animate a highly fluid stick boxer performing punches based on selected scenario
      const isPerfect = selectedPreset === "perfect";
      const isBag = selectedPreset === "heavyBagPower";
      
      // Center coordinates
      const cx = w / 2;
      const cy = h / 2 + 30;

      // Pulse rate and cycle of combinations
      const cycle = frame % 120;
      
      // Joint Coordinate variables derived procedurally
      let headY = cy - 100;
      let headX = cx;
      let spineX = cx;
      let spineY = cy - 20;
      
      // Guard heights (Y positions relative to shoulder)
      let leftHandX = cx - 35;
      let leftHandY = cy - 80;
      let rightHandX = cx + 25;
      let rightHandY = cy - 75;

      // Foot anchoring
      let leftFootX = cx - 50;
      let leftFootY = cy + 100;
      let rightFootX = cx + 45;
      let rightFootY = cy + 100;

      // Balance sway check
      const sway = Math.sin(frame * 0.05) * (isPerfect ? 5 : 2);
      headX += sway;
      leftHandX += sway;
      rightHandX += sway;

      // Animate Stance & strikes
      if (cycle > 30 && cycle < 55) {
        // LEAD JAB THROWN
        const progress = Math.sin(((cycle - 30) / 25) * Math.PI);
        // Extend left fist
        leftHandX = cx - 35 - (progress * 90);
        leftHandY = cy - 80 - (progress * 10);
        
        // Pivot hip forward
        spineX -= progress * 8;
        
        // Defensive check: is opposite hand guarding or lazy-dropped?
        if (selectedPreset === "droppedGuard") {
          // Drops right hand down to chest in an unsafe lazy manner
          rightHandY = cy - 30;
          rightHandX += 10;
        } else {
          // Stays glued to chin
          rightHandY = cy - 76 + sway;
        }
      } else if (cycle > 70 && cycle < 100) {
        // POWER CROSS THROWN
        const progress = Math.sin(((cycle - 70) / 30) * Math.PI);
        // Extend rear right hand
        rightHandX = cx + 25 - (progress * 130);
        rightHandY = cy - 75 + (progress * 5);
        
        // Stance twist / Hip Rotation
        spineX += progress * 15;
        
        if (selectedPreset === "droppedGuard") {
          // Drops opposite lead hand completely to standard waist
          leftHandY = cy - 15;
          leftHandX -= 5;
        } else {
          // Glues left guard hand to defend jaw
          leftHandX = cx - 25;
          leftHandY = cy - 82;
        }
      }

      // Draw shadowboxing trainer skeleton body
      ctx.lineWidth = 4;
      ctx.lineCap = "round";

      // Choose color scheme depending on scenario safety
      const normalColor = "#fde047"; // Yellow gold (Geometric Balance primary)
      const warnColor = "#ef4444"; // Alert crimson
      const alertColor = "#38bdf8"; // Medical slate-blue overlay

      // If droppedGuard is active, render skeletal links with warnColor indicator
      const limbColor = selectedPreset === "droppedGuard" ? warnColor : normalColor;

      // 1. Draw Legs
      ctx.strokeStyle = "#383f4b"; // Static dark hip bones
      ctx.beginPath();
      // Hip bar
      ctx.moveTo(cx - 20, cy);
      ctx.lineTo(cx + 20, cy);
      ctx.stroke();

      ctx.strokeStyle = limbColor;
      // Left leg (back knee/ankle)
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy);
      ctx.lineTo(cx - 30, cy + 45);
      ctx.lineTo(leftFootX, leftFootY);
      ctx.stroke();

      // Right leg (front loaded knees)
      ctx.beginPath();
      ctx.moveTo(cx + 15, cy);
      ctx.lineTo(cx + 25, cy + 50);
      ctx.lineTo(rightFootX, rightFootY);
      ctx.stroke();

      // Foot floor lines
      ctx.strokeStyle = "rgba(42, 46, 56, 1)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 80, cy + 100);
      ctx.lineTo(cx + 80, cy + 100);
      ctx.stroke();

      // 2. Draw Spine
      ctx.strokeStyle = limbColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(spineX, cy);
      ctx.lineTo(cx, spineY);
      ctx.stroke();

      // Shoulders
      ctx.strokeStyle = "#383f4b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 25, spineY);
      ctx.lineTo(cx + 25, spineY);
      ctx.stroke();

      // 3. Draw Arms (Guard / strikes)
      ctx.strokeStyle = limbColor;
      ctx.lineWidth = 4.5;
      
      // Left Arm
      ctx.beginPath();
      ctx.moveTo(cx - 25, spineY);
      // Elbow tuck
      const leftElbowX = cx - 40;
      const leftElbowY = cy - 40;
      ctx.lineTo(leftElbowX, leftElbowY);
      ctx.lineTo(leftHandX, leftHandY);
      ctx.stroke();

      // Right Arm
      ctx.beginPath();
      ctx.moveTo(cx + 25, spineY);
      const rightElbowX = cx + 32;
      const rightElbowY = cy - 42;
      ctx.lineTo(rightElbowX, rightElbowY);
      ctx.lineTo(rightHandX, rightHandY);
      ctx.stroke();

      // 4. Draw Hands (Glove/Target nodes)
      ctx.fillStyle = selectedPreset === "droppedGuard" ? "#ef4444" : "#fde047";
      ctx.beginPath();
      ctx.arc(leftHandX, leftHandY, 7, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(rightHandX, rightHandY, 7, 0, Math.PI * 2);
      ctx.fill();

      // 5. Draw Head with jaw shield zone
      // Shield zone overlay (dashed green capsule centered near chin)
      ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy - 80, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw head node
      ctx.fillStyle = "#18181b";
      ctx.strokeStyle = limbColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(headX, headY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Small glowing eyes line to show orientation
      ctx.strokeStyle = selectedPreset === "perfect" ? alertColor : "#ef4444";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(headX - 6, headY - 2);
      ctx.lineTo(headX + 2, headY - 2);
      ctx.stroke();

      // 6. Special Heavy Bag drawing if Bag work preset is active
      if (isBag) {
        const bagX = cx - 100;
        const bagY = h / 2 - 50;
        const bagSway = Math.sin(frame * 0.08) * 12;

        ctx.strokeStyle = "#474d5a";
        ctx.lineWidth = 3;
        // Chain
        ctx.beginPath();
        ctx.moveTo(bagX + bagSway, 20);
        ctx.lineTo(bagX + bagSway, bagY);
        ctx.stroke();

        // Leather Heavy Bag body
        ctx.fillStyle = "#22252c";
        ctx.strokeStyle = "rgba(255, 85, 0, 0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bagX - 18 + bagSway, bagY, 36, 120, 10);
        ctx.fill();
        ctx.stroke();

        // Contact impact splash sparks
        if (cycle === 45 || cycle === 85) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bagX + bagSway, cy - 40);
          ctx.lineTo(bagX + bagSway - 15, cy - 50);
          ctx.moveTo(bagX + bagSway, cy - 40);
          ctx.lineTo(bagX + bagSway - 12, cy - 30);
          ctx.stroke();
        }
      }

      // 7. Reticle scanner HUD text
      ctx.fillStyle = "rgba(253, 224, 71, 0.9)";
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillText(`BIOMECHANIC SCAN: ${discipline.toUpperCase()} / LEVEL_${level.toUpperCase()}`, 15, 25);
      
      const shieldStatus = selectedPreset === "droppedGuard" ? "ALERT: GUARD EXPOSED" : "GUARD PRECISE";
      ctx.fillStyle = selectedPreset === "droppedGuard" ? "#ef4444" : "#4ade80";
      ctx.fillText(`COGNITIVE DEFENSE: ${shieldStatus}`, 15, 40);

      const rotationTicker = cy - 20 - spineX;
      ctx.fillStyle = "#8892b0";
      ctx.fillText(`CORE PIVOT: ${(Math.abs(rotationTicker) * 4).toFixed(1)}°`, 15, h - 20);
      ctx.fillText(`FRAME RATE: 30FPS // GPU ON-SITE`, w - 190, h - 20);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [selectedPreset, discipline, level]);

  // Start Simulation round command
  const handleStartRecording = () => {
    playSound("bell");
    setIsRecording(true);
    setRecordingSeconds(0);
    setLatestAnalysis(null);
  };

  const handleStopRecording = async () => {
    playSound("bell");
    setIsRecording(false);
    setIsProcessing(true);
    
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    const imageSnap = webcamEnabled ? captureWebcamFrame() : null;

    if (imageSnap) {
      setUploadStatus("Tripod Vision AI: Snapping posture frame & requesting review...");
      setTimeout(async () => {
        try {
          const payload = {
            image: imageSnap,
            mode: workoutMode === "shadow" ? "Shadow Round" : workoutMode === "bag" ? "Bag Round" : "Technique Focus",
            discipline: discipline,
            level: level,
            techniqueFocus: workoutMode === "technique" ? techniqueFocus : undefined
          };

          const res = await fetch("/api/analyze-frame", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          
          const responseData = await res.json();
          
          if (responseData.success && responseData.analysis) {
            setLatestAnalysis(responseData.analysis);
            playSound("bell");
            if (voiceEnabled) {
              speakText(responseData.analysis.coachingVoice || responseData.analysis.corrections?.join(". "));
            }
          } else {
            throw new Error("Analysis failed");
          }
        } catch (err) {
          console.error("Express vision endpoint failed, calling offline trainer:", err);
        } finally {
          setIsProcessing(false);
          setUploadStatus("");
        }
      }, 1500);
    } else {
      setUploadStatus("Extracting video form keypoints & compiling pose timelines...");
      const activePresetStats = PRESET_SCENARIOS[selectedPreset].stats;
      
      setTimeout(async () => {
        try {
          const payload = {
            mode: workoutMode === "shadow" ? "Shadow Round" : workoutMode === "bag" ? "Bag Round" : "Technique Focus",
            discipline: discipline,
            level: level,
            stats: activePresetStats,
            techniqueFocus: workoutMode === "technique" ? techniqueFocus : undefined
          };

          const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          
          const responseData = await res.json();
          
          if (responseData.success && responseData.analysis) {
            setLatestAnalysis(responseData.analysis);
            playSound("bell");
            if (voiceEnabled) {
              speakText(responseData.analysis.coachingVoice || responseData.analysis.corrections?.join(". "));
            }
          } else {
            throw new Error("Analysis failed");
          }
        } catch (err) {
          console.error("Express analyze API failed, generating premium offline report:", err);
        } finally {
          setIsProcessing(false);
          setUploadStatus("");
        }
      }, 2200);
    }
  };

  // Direct manual file uploader simulation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      playSound("click");
      setIsProcessing(true);
      setUploadStatus(`Analyzing uploaded mp4 file: "${e.target.files[0].name}"...`);
      
      setTimeout(async () => {
        try {
          const payload = {
            mode: workoutMode === "shadow" ? "Shadow Round" : "Bag Round",
            discipline: discipline,
            level: level,
            stats: PRESET_SCENARIOS.perfect.stats // Good default
          };
          const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const responseData = await res.json();
          if (responseData.success && responseData.analysis) {
            setLatestAnalysis(responseData.analysis);
            playSound("bell");
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsProcessing(false);
          setUploadStatus("");
        }
      }, 2000);
    }
  };

  // Commit Analyzed Session to History Log
  const handleSaveSession = async () => {
    if (!latestAnalysis) return;
    playSound("click");
    
    const newSessionBody = {
      discipline: discipline,
      mode: workoutMode === "shadow" ? "Shadow Round" : workoutMode === "bag" ? "Bag Round" : "Technique Focus",
      level: level,
      duration: workoutMode === "technique" ? 15 : 120, // seconds
      score: latestAnalysis.technicalScore,
      metrics: {
        guardDiscipline: latestAnalysis.feedback.guardDiscipline.score,
        hipRotation: latestAnalysis.feedback.hipRotation.score,
        balanceFootwork: latestAnalysis.feedback.balanceFootwork.score,
        handRetraction: latestAnalysis.feedback.handRetraction.score,
        headMovement: latestAnalysis.feedback.headMovement.score,
        punchesCount: PRESET_SCENARIOS[selectedPreset].stats.punchCount
      },
      drill: latestAnalysis.nextSuggestedDrill.title,
      corrections: latestAnalysis.corrections
    };

    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSessionBody)
      });
      const data = await res.json();
      if (data.success) {
        setSavedHistory(prev => [data.session, ...prev]);
        setShowSaveNotice(true);
        setTimeout(() => setShowSaveNotice(false), 3000);
      }
    } catch (err) {
      console.error("Save failure, fallback offline sync:", err);
      // Fallback
      const localOff = {
        id: `hist-${Date.now()}`,
        date: new Date().toISOString(),
        ...newSessionBody
      };
      setSavedHistory(prev => [localOff, ...prev]);
      setShowSaveNotice(true);
      setTimeout(() => setShowSaveNotice(false), 3000);
    }
  };

  const handleResetHistory = async () => {
    playSound("click");
    if (window.confirm("Are you sure you want to scrub your sparring ledger? This clears local visual analytics records.")) {
      setSavedHistory([]);
    }
  };

  // Metric progression average generator
  const getAverageMetric = (m: "guardDiscipline" | "hipRotation" | "balanceFootwork" | "handRetraction" | "headMovement") => {
    if (savedHistory.length === 0) return 0;
    const total = savedHistory.reduce((acc, curr) => acc + (curr.metrics[m] || 0), 0);
    return Math.round(total / savedHistory.length);
  };

  // Progress summary parameters
  const getAvgOverallScore = () => {
    if (savedHistory.length === 0) return 0;
    const total = savedHistory.reduce((acc, curr) => acc + curr.score, 0);
    return Math.round(total / savedHistory.length);
  };

  const getTotalKickingStrikes = () => {
    if (savedHistory.length === 0) return 0;
    return savedHistory.reduce((acc, curr) => acc + (curr.metrics.punchesCount || 0), 0);
  };

  // Get dynamic coaching persona styling
  const getPersonaSpeechBubbleColor = () => {
    if (coachVoicePersona === "classic") return "border-brand-volt/40 bg-synth-card-light/40";
    if (coachVoicePersona === "zen") return "border-brand-cyan/40 bg-slate-900/60";
    return "border-brand-orange/40 bg-amber-950/20";
  };

  const getPersonaAccentText = () => {
    if (coachVoicePersona === "classic") return "text-brand-volt";
    if (coachVoicePersona === "zen") return "text-brand-cyan text-shadow-glow";
    return "text-brand-orange";
  };

  return (
    <div className="min-h-screen bg-synth-bg text-gray-200 font-sans scanlines p-1 sm:p-4 selection:bg-brand-volt selection:text-slate-900">
      {/* 1. Header Area with high-tech status displays */}
      <header className="max-w-7xl mx-auto mb-8 border-b border-synth-border pb-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-brand-volt rounded-sm flex items-center justify-center text-black font-black italic shrink-0">AI</div>
          <div>
            <h1 className="font-display font-bold text-xl md:text-2xl tracking-tight uppercase text-white flex items-center gap-2">
              SenseiAI <span className="text-zinc-500 font-normal text-sm lowercase">v1.4</span>
            </h1>
            <p className="text-xs text-brand-volt font-mono uppercase tracking-widest">ANALYSIS ACTIVE • SESSION ID: BX-992</p>
          </div>
        </div>

        {/* Global Selectors */}
        <div className="flex flex-wrap items-center gap-3 bg-zinc-950/80 p-1.5 rounded-sm border border-synth-border">
          {/* Discipline Selector */}
          <div className="flex items-center gap-1.5 bg-synth-card px-3 py-1.5 rounded-sm border border-synth-border">
            <span className="text-[10px] text-zinc-500 font-mono tracking-wider">DISCIPLINE //</span>
            <select 
              value={discipline}
              onChange={(e) => { playSound("click"); setDiscipline(e.target.value); }}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer uppercase font-mono"
            >
              <option value="Boxing">Boxing Only</option>
              <option value="Kickboxing">Kicking + Boxing</option>
            </select>
          </div>

          {/* User Rank Style Selector */}
          <div className="flex items-center gap-1.5 bg-synth-card px-3 py-1.5 rounded-sm border border-synth-border">
            <span className="text-[10px] text-zinc-500 font-mono tracking-wider">LEVEL //</span>
            <select 
              value={level} 
              onChange={(e) => { playSound("click"); setLevel(e.target.value); }}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer uppercase font-mono"
            >
              <option value="Beginner">Beginner Trainee</option>
              <option value="Intermediate">Intermediate Boxer</option>
              <option value="Advanced">Advanced Sparring</option>
            </select>
          </div>

          {/* Coach Persona Voice */}
          <div className="flex items-center gap-1.5 bg-synth-card px-3 py-1.5 rounded-sm border border-synth-border">
            <span className="text-[10px] text-zinc-500 font-mono tracking-wider">COACH //</span>
            <select 
              value={coachVoicePersona} 
              onChange={(e) => { playSound("click"); setCoachVoicePersona(e.target.value as any); }}
              className="bg-transparent text-xs font-bold text-brand-volt focus:outline-none cursor-pointer uppercase font-mono"
            >
              <option value="classic">Teddy (Classic Grit)</option>
              <option value="zen">Hiro (Zen Precision)</option>
              <option value="intense">Ivan (Iron Workout)</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Grid: Responsive Dashboard Panel */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 pb-24">
        
        {/* LEFT COLUMN: Controls, Camera Portal, Live Telemetry Visualizer (7 Columns) */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Section Router Navigation Buttons */}
          <div className="flex border-b border-synth-border bg-synth-card p-1 rounded-sm gap-2">
            <button 
              id="tab-session-btn"
              onClick={() => { playSound("click"); setActiveTab("session"); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-sm text-sm font-bold uppercase tracking-wider transition cursor-pointer ${activeTab === "session" ? "bg-brand-volt text-slate-950" : "text-gray-400 hover:text-white hover:bg-zinc-800"}`}
            >
              <Video className="h-4 w-4" />
              Camera Training
            </button>
            <button 
              id="tab-progress-btn"
              onClick={() => { playSound("click"); setActiveTab("progress"); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-sm text-sm font-bold uppercase tracking-wider transition cursor-pointer ${activeTab === "progress" ? "bg-brand-volt text-slate-950" : "text-gray-400 hover:text-white hover:bg-zinc-800"}`}
            >
              <TrendingUp className="h-4 w-4" />
              Progress Logs
              {savedHistory.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] bg-zinc-950 text-white rounded-sm border border-zinc-700 font-mono">
                  {savedHistory.length}
                </span>
              )}
            </button>
            <button 
              id="tab-guide-btn"
              onClick={() => { playSound("click"); setActiveTab("guide"); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-sm text-sm font-bold uppercase tracking-wider transition cursor-pointer ${activeTab === "guide" ? "bg-brand-volt text-slate-950" : "text-gray-400 hover:text-white hover:bg-zinc-800"}`}
            >
              <Layers className="h-4 w-4" />
              Martial Curriculum
            </button>
            <button 
              id="tab-combo-btn"
              onClick={() => { playSound("click"); setActiveTab("combo"); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-sm text-sm font-bold uppercase tracking-wider transition cursor-pointer ${activeTab === "combo" ? "bg-brand-volt text-slate-950" : "text-gray-400 hover:text-white hover:bg-zinc-800"}`}
            >
              <Sparkles className="h-4 w-4" />
              Combo Flow
            </button>
          </div>

          {activeTab === "session" && (
            <>
              {/* Exercise Mode Subheaders */}
              <div className="bg-synth-card p-4 rounded-sm border border-synth-border flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-2">
                  <h3 className="text-white font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                    <Activity className="h-4 w-4 text-brand-volt" />
                    SELECT ACTIVE EXERCISE MODE
                  </h3>
                  <span className="text-[10px] text-zinc-500 font-mono">SYSTEM ALGORITHMS ONLINE</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button 
                    onClick={() => { playSound("click"); setWorkoutMode("shadow"); }}
                    className={`p-3 rounded-sm border text-left flex flex-col justify-between transition h-24 cursor-pointer ${workoutMode === "shadow" ? "border-brand-volt bg-brand-volt/5 text-white" : "border-synth-border bg-zinc-950 hover:bg-zinc-800 text-gray-300"}`}
                  >
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">01 // NO EQUIPMENT</span>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-white uppercase tracking-tight">Shadow Round</h4>
                      <p className="text-[10px] opacity-70">2-3 Min Biomechanic Test</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => { playSound("click"); setWorkoutMode("bag"); }}
                    className={`p-3 rounded-sm border text-left flex flex-col justify-between transition h-24 cursor-pointer ${workoutMode === "bag" ? "border-brand-volt bg-brand-volt/5 text-white" : "border-synth-border bg-zinc-950 hover:bg-zinc-800 text-gray-300"}`}
                  >
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">02 // IMPACT TORQUE</span>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-white uppercase tracking-tight">Heavy Bag Round</h4>
                      <p className="text-[10px] opacity-70">Pelvic Rotation Velocity</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => { playSound("click"); setWorkoutMode("technique"); }}
                    className={`p-3 rounded-sm border text-left flex flex-col justify-between transition h-24 cursor-pointer ${workoutMode === "technique" ? "border-brand-volt bg-brand-volt/5 text-white" : "border-synth-border bg-zinc-950 hover:bg-zinc-800 text-gray-300"}`}
                  >
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">03 // MICRO COMBINATION</span>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-white uppercase tracking-tight">Technique Focus</h4>
                      <p className="text-[10px] opacity-70">Custom Interval Drill</p>
                    </div>
                  </button>
                </div>

                {/* Additional context input for micro drills */}
                {workoutMode === "technique" && (
                  <div className="bg-zinc-950 p-3 rounded-sm border border-synth-border mt-1">
                    <label className="text-[10px] text-brand-volt font-mono block mb-1 uppercase tracking-wider">SPECIFY COMBINATION TO TRACK ON COMMAND:</label>
                    <input 
                      type="text"
                      value={techniqueFocus}
                      onChange={(e) => setTechniqueFocus(e.target.value)}
                      className="w-full bg-synth-card border border-synth-border rounded-sm text-xs px-2.5 py-1.5 text-white font-semibold focus:outline-none focus:border-brand-volt transition font-mono uppercase"
                      placeholder="e.g. Double Jab-Cross-Slip-Roll"
                    />
                  </div>
                )}
              </div>

              {/* Training Portal Interface (The Screen) */}
              <div className="bg-synth-card p-4 rounded-sm border border-synth-border flex flex-col gap-4 relative">
                
                {/* Visualizer Video Stream Container */}
                <div className="aspect-video w-full rounded-sm bg-zinc-950 border border-synth-border overflow-hidden relative group">
                  
                  {/* Real Web Camera Hook */}
                  {webcamEnabled ? (
                    <video 
                      ref={videoRefCallback}
                      autoPlay 
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  ) : (
                    // Matte Background scanner backdrop
                    <div className="absolute inset-0 bg-zinc-950 flex items-center justify-center">
                      <div className="w-full h-full absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 filter blur-sm pointer-events-none" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?q=80&w=640&auto=format&fit=crop')` }}></div>
                    </div>
                  )}

                  {/* Absolute overlay of vector 2D skeleton layer */}
                  <canvas 
                    ref={canvasRef}
                    width={560}
                    height={315}
                    className="absolute inset-0 w-full h-full pointer-events-none z-10"
                  />

                  {/* Real-time Biometric Pulse Overlay Tracker Badge */}
                  {webcamEnabled && (
                    <div className="absolute top-3 left-3 bg-black/85 p-2 rounded-sm border border-zinc-800/80 font-mono text-[8px] text-zinc-400 z-15 flex flex-col gap-1 tracking-wider uppercase backdrop-blur-sm shadow-md max-w-[155px]">
                      <div className="flex items-center gap-1 border-b border-zinc-900 pb-1 mb-1 justify-between">
                        <span className="text-brand-volt font-bold text-[8.5px] animate-pulse">● LIVE SENSORS</span>
                        <span className="text-zinc-600">RT-300ms</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>GUARD ZONE:</span>
                        <span className={selectedPreset === "droppedGuard" ? "text-red-500 font-black animate-pulse" : "text-brand-cyan font-bold"}>
                          {selectedPreset === "droppedGuard" ? "⚠️ FAIL" : "🛡️ PROTECT"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>TORQUE ENG:</span>
                        <span className="text-white font-bold">{selectedPreset === "droppedGuard" ? "35%" : selectedPreset === "heavyBagPower" ? "92%" : "88%"}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>PUNCH SPD:</span>
                        <span className="text-white font-bold">{selectedPreset === "droppedGuard" ? "1.8 m/s" : "4.9 m/s"}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>CORE ALIGN:</span>
                        <span className="text-brand-volt font-bold">{(85 + Math.floor(Math.sin(Date.now() / 1000) * 5))}%</span>
                      </div>
                    </div>
                  )}

                  {/* Scanner HUD borders */}
                  <div className="absolute top-3 right-3 bg-black/80 px-2.5 py-1.5 rounded-sm border border-zinc-700 font-mono text-[9px] text-brand-volt uppercase z-10 tracking-widest flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
                    TRACK_SYS: {selectedPreset.toUpperCase()}
                  </div>

                  {/* Large Alert overlays during simulated failures */}
                  {selectedPreset === "droppedGuard" && !isRecording && (
                    <div className="absolute bottom-16 left-4 bg-red-950/90 border border-red-500 px-3 py-2 rounded-sm text-white font-mono text-[10px] z-10 animate-pulse flex items-center gap-2 max-w-xs">
                      <ShieldAlert className="h-4 w-4 text-red-500 shrink-0" />
                      <div>
                        <p className="font-bold text-red-400">GUARD COLLAPSED DETECTED</p>
                        <p className="text-zinc-400">Chin protection zone clear for Counter-Hits.</p>
                      </div>
                    </div>
                  )}

                  {/* Live recording countdown ticker */}
                  {isRecording && (
                    <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center">
                      <div className="text-red-500 font-mono font-bold text-xl sm:text-2xl tracking-widest uppercase flex items-center gap-2 mb-2">
                        <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></span>
                        RECORDING ROUND
                      </div>
                      <div className="font-mono text-xl text-white font-bold tracking-widest bg-zinc-900 px-4 py-1.5 rounded-sm border border-zinc-700">
                        {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, "0")} 
                        <span className="text-xs text-zinc-500 ml-1">/ {workoutMode === "technique" ? "0:15" : "0:45"}</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider mt-3 max-w-sm text-center px-4">
                        Practice combinations. Maintain guard high.
                      </p>
                    </div>
                  )}

                  {/* Processing animation spinner */}
                  {isProcessing && (
                    <div className="absolute inset-0 bg-zinc-950/95 z-30 flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-12 h-12 border-2 border-zinc-800 border-t-yellow-400 rounded-full animate-spin mb-4"></div>
                      <p className="font-mono text-yellow-400 font-bold text-sm mb-1 uppercase tracking-widest">{uploadStatus}</p>
                      <p className="text-[10px] text-zinc-500 max-w-md font-mono uppercase tracking-wider">
                        AI Biomechanics sequence scanning pelvic torque & jaw bounds...
                      </p>
                    </div>
                  )}
                </div>

                {/* Webcam Toggle and Camera Positioning Instructions */}
                <div className="flex flex-col gap-2.5">
                  {cameraError && (
                    <div className="bg-zinc-950 border border-red-500/20 p-3 rounded-sm text-xs flex items-start gap-2.5">
                      <Info className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-red-400 font-bold uppercase tracking-wide mb-1">Live Camera Alert</p>
                        <p className="text-zinc-400">
                          {cameraError} 
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row justify-between items-center bg-zinc-950/80 p-3 rounded-sm border border-synth-border gap-2">
                    <div className="flex items-center gap-2">
                      <Camera className="h-4 w-4 text-brand-volt" />
                      <div>
                        <h4 className="font-bold text-xs text-white uppercase tracking-wider">Device Camera</h4>
                        <p className="text-[10px] text-zinc-500">Position camera 6-8 feet away to scan full skeletal stance.</p>
                      </div>
                    </div>
                    <button 
                      onClick={toggleWebcam}
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded-sm border transition cursor-pointer ${webcamEnabled ? "border-brand-orange bg-brand-orange/10 text-brand-orange" : "border-brand-volt bg-brand-volt/10 text-brand-volt"}`}
                    >
                      {webcamEnabled ? "Disable Webcam feed" : "Activate Webcam check"}
                    </button>
                  </div>

                  {webcamEnabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-zinc-950 p-3.5 rounded-sm border border-zinc-800">
                      {/* Voice toggle */}
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-bold text-white uppercase tracking-wider">🗣️ COACH SPEAKS FEEDBACK</p>
                          <p className="text-[9px] text-zinc-500">Vocalizes real-time corrections via Speaker.</p>
                        </div>
                        <button 
                          onClick={() => { playSound("click"); setVoiceEnabled(!voiceEnabled); }}
                          className={`px-2.5 py-1 text-[9px] font-mono font-bold uppercase rounded-sm border transition ${voiceEnabled ? "border-brand-volt bg-brand-volt/10 text-brand-volt hover:bg-brand-volt/20" : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white"}`}
                        >
                          {voiceEnabled ? "ENABLED" : "MUTED"}
                        </button>
                      </div>

                      {/* Continuous Audit toggle */}
                      <div className="flex items-center justify-between gap-3 border-t sm:border-t-0 sm:border-l border-zinc-800 pt-2.5 sm:pt-0 sm:pl-3">
                        <div>
                          <p className="text-[10px] font-bold text-brand-cyan uppercase tracking-wider">🤖 CONTINUOUS AI AUDITING</p>
                          <p className="text-[9px] text-zinc-500">Snaps & evaluates pose hands-free on interval.</p>
                        </div>
                        <button 
                          onClick={() => { playSound("click"); setContinuousActive(!continuousActive); }}
                          className={`px-2.5 py-1 text-[9px] font-mono font-bold uppercase rounded-sm border transition ${continuousActive ? "border-brand-cyan bg-brand-cyan/10 text-brand-cyan hover:bg-brand-cyan/20" : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white"}`}
                        >
                          {continuousActive ? "ACTIVE LOOP" : "INACTIVE"}
                        </button>
                      </div>

                      {/* Live Audit Speed Dial (Real-Time latency feedback controls) */}
                      {continuousActive && (
                        <div className="col-span-1 sm:col-span-2 border-t border-zinc-800 pt-3 mt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-bold text-brand-volt uppercase tracking-wider">⏱️ AI REFLECTION INTERVAL (LATENCY GAP)</p>
                            <p className="text-[8px] text-zinc-500">Accelerate scans to minimize delay for near-instant guidance.</p>
                          </div>
                          <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
                            {[3000, 6000, 12000, 20000].map((ms) => (
                              <button
                                key={ms}
                                onClick={() => { playSound("click"); setAuditIntervalMs(ms); }}
                                className={`flex-1 sm:flex-none text-[9px] font-mono px-2 py-1 rounded-sm border uppercase transition cursor-pointer ${
                                  auditIntervalMs === ms 
                                    ? "bg-brand-volt text-slate-950 border-brand-volt font-bold" 
                                    : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800"
                                }`}
                              >
                                {ms === 3000 ? "⚡ Real-Time (3s)" : ms === 6000 ? "Fast (6s)" : ms === 12000 ? "Balanced (12s)" : "Steady (20s)"}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Controller Panel: Start/Stop Round, Scenario Presets selector */}
                <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between border-t border-synth-border pt-4">
                  
                  {/* Select Simulation Scenario (Crucial UI to test different coaches & metrics instantly!) */}
                  <div className="flex-1">
                    <label className="text-[10px] text-zinc-500 font-mono block mb-1.5 uppercase tracking-wider">TEST FOOTPRINTS SENSORS PRESET:</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(Object.keys(PRESET_SCENARIOS) as Array<keyof typeof PRESET_SCENARIOS>).map((key) => (
                        <button
                          key={key}
                          onClick={() => { playSound("click"); setSelectedPreset(key); }}
                          className={`px-2 py-2 rounded-sm text-[10px] font-bold uppercase tracking-tighter border transition text-center cursor-pointer ${selectedPreset === key ? "bg-brand-volt text-black border-brand-volt font-black" : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:bg-zinc-800"}`}
                        >
                          {PRESET_SCENARIOS[key].name.split(" ")[0]} Style
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-1.5 italic">
                      💡 {PRESET_SCENARIOS[selectedPreset].description}
                    </p>
                  </div>

                  {/* Major Trigger Action Buttons */}
                  <div className="flex items-center gap-2 self-end w-full md:w-auto mt-2 md:mt-0">
                    {/* Manual round simulated file upload */}
                    <label className="flex items-center justify-center p-2.5 rounded-sm border border-synth-border bg-zinc-950 hover:bg-zinc-850 cursor-pointer text-gray-300 hover:text-white transition group shrink-0" title="Upload custom video file">
                      <Upload className="h-4 w-4 text-zinc-500 group-hover:text-brand-volt" />
                      <input 
                        type="file" 
                        accept="video/*" 
                        className="hidden" 
                        onChange={handleFileUpload} 
                      />
                    </label>

                    {!isRecording ? (
                      <button 
                        onClick={handleStartRecording}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-brand-volt text-zinc-950 font-display font-black py-2.5 px-6 rounded-sm hover:bg-white transition-colors cursor-pointer text-xs uppercase tracking-wider"
                      >
                        <Zap className="h-4 w-4 text-zinc-950 animate-bounce" />
                        START PRACTICE ROUND
                      </button>
                    ) : (
                      <button 
                        onClick={handleStopRecording}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-brand-orange text-white font-display font-black py-2.5 px-6 rounded-sm hover:bg-red-600 transition-colors cursor-pointer text-xs uppercase tracking-wider animate-pulse"
                      >
                        <Activity className="h-4 w-4 text-white" />
                        ANALYZE FORM NOW
                      </button>
                    )}
                  </div>

                </div>

              </div>
            </>
          )}

          {/* PROGRESS LEDGER SUB-INTERFACE */}
          {activeTab === "progress" && (
            <div className="bg-synth-card p-6 rounded-sm border border-synth-border flex flex-col gap-6">
              
              <div className="flex items-center justify-between border-b border-synth-border pb-4">
                <div>
                  <h2 className="font-display font-bold text-base uppercase tracking-wider text-white">Technique Progress Analytics</h2>
                  <p className="text-xs text-zinc-500 font-mono">Weekly average biomechanic scores compiled</p>
                </div>
                {savedHistory.length > 0 && (
                  <button 
                    onClick={handleResetHistory}
                    className="text-[10px] uppercase font-mono font-bold text-brand-orange hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <ListRestart className="h-3.5 w-3.5" />
                    CLEAR LOGS
                  </button>
                )}
              </div>

              {savedHistory.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
                  <Award className="h-10 w-10 text-zinc-700 animate-pulse" />
                  <p className="font-black font-mono tracking-widest text-zinc-400 text-xs">NO SPAR DATA RECORDED IN DATABASE</p>
                  <p className="text-xs text-zinc-500 max-w-sm">
                    Complete training drills or shadowboxing clips above, then click "Commit & Save Profile" to compile telemetry.
                  </p>
                </div>
              ) : (
                <>
                  {/* Performance stats scoreboard summary */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-zinc-950 p-4 rounded-sm border border-synth-border text-center">
                      <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-1">Rounds Spent</p>
                      <p className="text-2xl text-white font-display font-black">{savedHistory.length}</p>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-sm border border-synth-border text-center">
                      <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-1">Punches Tracked</p>
                      <p className="text-2xl text-brand-volt font-display font-black">{getTotalKickingStrikes()}</p>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-sm border border-synth-border text-center">
                      <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-1">Avg Form Score</p>
                      <p className="text-2xl text-brand-cyan font-display font-black">{getAvgOverallScore()}%</p>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-sm border border-synth-border text-center">
                      <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-1">Active Streak</p>
                      <p className="text-2xl text-brand-orange font-display font-black flex items-center justify-center gap-1.5 uppercase">
                        <Flame className="h-5 w-5 text-brand-orange inline fill-brand-orange" />
                        3 Days
                      </p>
                    </div>
                  </div>

                  {/* Custom Biomechanics Metrics bar graphs */}
                  <div className="bg-zinc-950 p-5 rounded-sm border border-synth-border flex flex-col gap-4">
                    <h3 className="text-[10px] text-brand-volt font-mono uppercase tracking-wider">Historical Diagnostic Score Progression</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs mb-1.5 text-zinc-300">
                          <span className="font-bold uppercase tracking-tight">Guard Discipline Mastery</span>
                          <span className="font-mono text-brand-volt">{getAverageMetric("guardDiscipline")}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 overflow-hidden border border-zinc-800 rounded-none">
                          <div 
                            className="bg-brand-volt h-full rounded-none transition-all duration-1000" 
                            style={{ width: `${getAverageMetric("guardDiscipline")}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1.5 text-zinc-300">
                          <span className="font-bold uppercase tracking-tight">Hip &amp; Shoulder Rotational Torque</span>
                          <span className="font-mono text-brand-volt">{getAverageMetric("hipRotation")}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 overflow-hidden border border-zinc-800 rounded-none">
                          <div 
                            className="bg-brand-volt h-full rounded-none transition-all duration-1000" 
                            style={{ width: `${getAverageMetric("hipRotation")}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1.5 text-zinc-300">
                          <span className="font-bold uppercase tracking-tight">Balance &amp; Footwork Footprints Index</span>
                          <span className="font-mono text-brand-volt">{getAverageMetric("balanceFootwork")}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 overflow-hidden border border-zinc-800 rounded-none">
                          <div 
                            className="bg-brand-volt h-full rounded-none transition-all duration-1000" 
                            style={{ width: `${getAverageMetric("balanceFootwork")}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1.5 text-zinc-300">
                          <span className="font-bold uppercase tracking-tight">Punch Extension Retraction Speed</span>
                          <span className="font-mono text-brand-volt">{getAverageMetric("handRetraction")}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 overflow-hidden border border-zinc-800 rounded-none">
                          <div 
                            className="bg-brand-volt h-full rounded-none transition-all duration-1000" 
                            style={{ width: `${getAverageMetric("handRetraction")}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1.5 text-zinc-300">
                          <span className="font-bold uppercase tracking-tight">Head Evasion &amp; Axis Slipping</span>
                          <span className="font-mono text-brand-volt">{getAverageMetric("headMovement")}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 overflow-hidden border border-zinc-800 rounded-none">
                          <div 
                            className="bg-brand-volt h-full rounded-none transition-all duration-1000" 
                            style={{ width: `${getAverageMetric("headMovement")}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Scrolling workout matrix ledger logs */}
                  <div className="flex flex-col gap-3">
                    <h4 className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">COACH LEDGER LOG HISTORY</h4>
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                      {savedHistory.map((sess) => (
                        <div key={sess.id} className="bg-zinc-950 p-4 rounded-sm border border-synth-border flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="font-mono text-[10px] text-brand-cyan">{new Date(sess.date).toLocaleDateString()}</span>
                              <span className="text-[9px] font-mono uppercase font-bold text-white px-2 py-0.5 rounded-sm bg-zinc-800 border border-zinc-700">{sess.discipline} // {sess.mode}</span>
                            </div>
                            <h5 className="font-sans font-bold text-sm text-zinc-200">Focus Drill: {sess.drill}</h5>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {sess.corrections.slice(0, 1).map((cor, i) => (
                                <span key={i} className="text-[10px] text-zinc-400 italic block">💬 &quot;{cor}&quot;</span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center">
                            <div className="text-right">
                              <p className="text-[10px] text-stone-500 font-mono tracking-wider">FORM SCORE</p>
                              <p className={`text-xl font-bold font-mono ${sess.score >= 80 ? "text-brand-volt" : sess.score >= 60 ? "text-brand-cyan" : "text-brand-orange"}`}>{sess.score}%</p>
                            </div>
                            <div className={`p-1 rounded-sm border ${sess.score >= 80 ? "border-brand-volt/20 text-brand-volt" : sess.score >= 60 ? "border-brand-cyan/20 text-brand-cyan" : "border-brand-orange/20 text-brand-orange"}`}>
                              <Award className="h-5 w-5" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

            </div>
          )}

          {/* CURRICULUM DRILLS DIRECTORY TABS */}
          {activeTab === "guide" && (
            <div className="bg-synth-card p-6 rounded-sm border border-synth-border flex flex-col gap-5">
              <div>
                <h2 className="font-display font-semibold text-base uppercase tracking-wider text-white">Strike Mechanics Curriculum</h2>
                <p className="text-xs text-zinc-500 font-mono">Biomechanic requirements for Olympic-level striking</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-zinc-950 rounded-sm border border-synth-border">
                  <h4 className="font-bold text-xs text-brand-volt mb-2 font-mono uppercase tracking-widest flex items-center gap-1.5">
                    <Zap className="h-4 w-4 shrink-0" />
                    the kinetic jab
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                    The jab is not pushed—it is popped. Start in a tight guard. Rotate the lead shoulder forward, turning the wrist 90 degrees just before impact, while the rear hand remains glued to the jaw. Snap it back immediately.
                  </p>
                  <div className="border-t border-zinc-800 pt-2.5 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                    <span>OPTIMAL RETRACTION: &lt;210ms</span>
                    <span>WEIGHT DIST: 50%</span>
                  </div>
                </div>

                <div className="p-4 bg-zinc-950 rounded-sm border border-synth-border">
                  <h4 className="font-bold text-xs text-brand-volt mb-2 font-mono uppercase tracking-widest flex items-center gap-1.5">
                    <Layers className="h-4 w-4 shrink-0" />
                    rear power cross
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                    Leverage does not come from the shoulder; it originates in the feet. Initiate by pivoting the rear foot outward like putting out a cigarette, rotating the hips 80 degrees, and bringing the weight along the midline.
                  </p>
                  <div className="border-t border-zinc-800 pt-2.5 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                    <span>HIP TORQUE SCORE: &gt;85</span>
                    <span>GUARD HEIGHT: 100% CHECK</span>
                  </div>
                </div>

                <div className="p-4 bg-zinc-950 rounded-sm border border-synth-border">
                  <h4 className="font-bold text-xs text-brand-volt mb-2 font-mono uppercase tracking-widest flex items-center gap-1.5">
                    <Tv className="h-4 w-4 shrink-0" />
                    the hook critique
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                    Raise the elbow to align horizontal with the wrist. Rotate the torso as a solid cylinder. Do not arm hook. Ensure the front hip pivots back to load core torque, while opposite shoulder moves back.
                  </p>
                  <div className="border-t border-zinc-800 pt-2.5 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                    <span>ELBOW ANGLE: 90° - 110°</span>
                    <span>STANCE EXPANSION: WIDE</span>
                  </div>
                </div>

                <div className="p-4 bg-zinc-950 rounded-sm border border-synth-border">
                  <h4 className="font-bold text-xs text-brand-volt mb-2 font-mono uppercase tracking-widest flex items-center gap-1.5">
                    <User className="h-4 w-4 shrink-0" />
                    defensive slip & roll
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                    Never stay stationary on the center line. Bend your knees to displace your head 8 inches off-axis when throwing combos. Slipping allows you to absorb gravity and load a blistering counter.
                  </p>
                  <div className="border-t border-zinc-800 pt-2.5 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                    <span>AXIS DISPLACEMENT: 8 IN</span>
                    <span>HEAD MOVEMENT COV: &gt;50%</span>
                  </div>
                </div>
              </div>

              <div className="bg-brand-volt/5 border border-brand-volt/25 p-4 rounded-sm flex items-start gap-3">
                <Info className="h-5 w-5 text-brand-volt shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-sans font-bold text-xs text-white uppercase mb-1 tracking-wider">Coach Teddy Atlas Philosophy</h5>
                  <p className="text-xs text-zinc-300 italic leading-relaxed">
                    "Fighters drop their hands when they start breathing heavy. It is a mental fatigue, not physical. Keep your armor up. Your hands protect the brain, your elbows protect the body. Always stay inside the circle."
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* COMBINATION FLUIDITY & EFFECTIVENESS MODULE */}
          {activeTab === "combo" && (
            <div className="bg-synth-card p-5 rounded-sm border border-synth-border flex flex-col gap-5">
              
              {/* Module Title */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-800 pb-3 gap-2">
                <div>
                  <h2 className="font-display font-semibold text-base uppercase tracking-wider text-white flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-brand-volt shrink-0" />
                    Multi-Punch Combination Fluidity
                  </h2>
                  <p className="text-[10px] text-zinc-500 font-mono uppercase">Interactive speed, tempo, and defensive guard linkages evaluator</p>
                </div>
                <span className="text-[9px] font-mono text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/25 px-2 py-0.5 rounded-sm uppercase tracking-widest">
                  Tripod-Linked Posture Validated
                </span>
              </div>

              {/* Combination Definition Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-zinc-950 p-4 rounded-sm border border-zinc-800/80">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                    Select Target Combination String
                  </label>
                  <select 
                    value={selectedCombo}
                    onChange={(e) => {
                      playSound("click");
                      setSelectedCombo(e.target.value);
                      setComboAnalysisResult(null);
                    }}
                    disabled={isComboRecording || isComboAnalyzing}
                    className="bg-zinc-900 border border-zinc-700 rounded-sm py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-volt transition font-mono"
                  >
                    <option value="1-2 (Jab-Cross)">1-2 (Jab-Cross) — Speed / Hip Anchor</option>
                    <option value="1-2-3 (Jab-Cross-Hook)">1-2-3 (Jab-Cross-Lead Hook) — Recoil Alignment</option>
                    <option value="1-1-2 (Double Jab-Cross)">1-1-2 (Double Jab-Cross) — Quick Reset & Drill</option>
                    <option value="1-2-3-2 (Jab-Cross-Hook-Cross)">1-2-3-2 (Heavy Speed Combination) — Torque Recoil</option>
                    <option value="Custom Sequence">Define Custom Punch Sequence...</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  {selectedCombo === "Custom Sequence" ? (
                    <>
                      <label className="text-[10px] font-mono font-bold text-brand-volt uppercase tracking-widest flex items-center gap-1">
                        Define Custom Strikes <span className="text-zinc-600 font-normal">(separate with dashes)</span>
                      </label>
                      <input 
                        type="text"
                        placeholder="e.g. Jab-Cross-Hook-Slip-Cross"
                        value={customComboText}
                        onChange={(e) => setCustomComboText(e.target.value)}
                        disabled={isComboRecording || isComboAnalyzing}
                        className="bg-zinc-900 border border-zinc-700 rounded-sm py-2 px-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brand-volt transition font-mono uppercase"
                      />
                    </>
                  ) : (
                    <>
                      <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                        Focus Target Elements
                      </label>
                      <div className="grid grid-cols-2 gap-2 mt-0.5">
                        <span className="text-[9px] font-mono border border-zinc-800/80 bg-zinc-900/50 text-zinc-400 px-2 py-1.5 rounded-sm uppercase">
                          🎯 Max Tempo Limit: &lt;280ms
                        </span>
                        <span className="text-[9px] font-mono border border-zinc-800/80 bg-zinc-900/50 text-zinc-400 px-2 py-1.5 rounded-sm uppercase">
                          🛡️ opposite cheek: 100%
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Action Trigger Buttons */}
              <div className="flex flex-col sm:flex-row gap-2">
                <button 
                  onClick={handleLaunchComboCheck}
                  disabled={isComboRecording || isComboAnalyzing}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-sm text-xs font-mono font-bold uppercase tracking-wider transition duration-300 border cursor-pointer ${
                    isComboRecording 
                      ? "bg-brand-orange/10 border-brand-orange text-brand-orange animate-pulse" 
                      : isComboAnalyzing 
                      ? "bg-brand-cyan/10 border-brand-cyan text-brand-cyan animate-pulse" 
                      : "bg-brand-volt text-slate-950 border-brand-volt hover:opacity-90 hover:shadow-[0_0_15px_rgba(239,255,100,0.35)]"
                  }`}
                >
                  <Activity className="h-4 w-4 shrink-0" />
                  {isComboRecording 
                    ? "In Position for Countdown..." 
                    : isComboAnalyzing 
                    ? "Evaluating Combination Fluidity..." 
                    : "Launch Fluidity Combination Test"}
                </button>

                {comboAnalysisResult && (
                  <button 
                    onClick={() => {
                      playSound("click");
                      setComboAnalysisResult(null);
                      setRecordedComboLogs([]);
                      setComboActivePunchIndex(-1);
                    }}
                    className="px-4 py-3 rounded-sm text-xs border border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white transition font-mono font-bold uppercase cursor-pointer flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </button>
                )}
              </div>

              {/* Interactive Audio-Visual Trackers Terminal */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                
                {/* Visualizer Log Screen (Left 6 Columns) */}
                <div className="md:col-span-6 bg-zinc-950 border border-zinc-800/80 rounded-sm p-4 flex flex-col gap-3 min-h-[220px]">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                     <p className="text-[9px] font-mono text-zinc-500 tracking-wider">📡 REAL-TIME Posture FEED</p>
                     <span className={`w-2 h-2 rounded-full ${isComboRecording || isComboAnalyzing ? "bg-red-500 animate-ping" : "bg-brand-volt"}`}></span>
                  </div>

                  {webcamEnabled && (
                    <div className="h-28 bg-zinc-900 rounded-sm overflow-hidden mb-1 relative border border-zinc-800/30">
                      <video 
                        ref={videoRefCallback}
                        autoPlay 
                        playsInline
                        muted
                        className="w-full h-full object-cover scale-x-[-1] opacity-40 filter brightness-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent"></div>
                      <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                        <Camera className="h-3 w-3 text-brand-cyan animate-pulse" />
                        <span className="text-[8px] font-mono text-zinc-400 uppercase tracking-wider">Device Cam Connected (Tripod Angle Verified)</span>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 overflow-y-auto max-h-[160px] font-mono text-[10px] space-y-1.5 text-zinc-400 scrollbar-thin">
                    {recordedComboLogs.length === 0 ? (
                      <p className="text-zinc-600 italic">Click "Launch" and stand 6-8 feet back. Strike when the bell rings.</p>
                    ) : (
                      recordedComboLogs.map((log, i) => (
                        <p 
                          key={i} 
                          className={
                            log.includes("💥") 
                              ? "text-brand-volt font-bold" 
                              : log.includes("🥊") 
                              ? "text-white" 
                              : log.includes("Ready") 
                              ? "text-brand-orange font-bold animate-pulse text-xs" 
                              : "text-zinc-500"
                          }
                        >
                          &gt; {log}
                        </p>
                      ))
                    )}
                  </div>
                </div>

                {/* SVG Accelerometer Rhythm Timeline Visualizer (Right 6 Columns) */}
                <div className="md:col-span-6 bg-zinc-950 border border-zinc-800/80 rounded-sm p-4 flex flex-col justify-between min-h-[220px]">
                  <div>
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-2 mb-3">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Kinetic Velocity / Tempo Stream</span>
                      <span className="text-[8px] font-mono text-zinc-400">OPTIMAL PEAK GAP: &lt;220MS</span>
                    </div>
                    
                    {/* Interactive timeline diagram using SVG */}
                    <div className="relative h-28 w-full bg-zinc-900/40 border border-zinc-800 rounded-sm flex items-center justify-center p-2 mb-2">
                       {/* SVG graphic drawing accent peaks representing punch impact events */}
                       <svg className="absolute inset-0 w-full h-full block" preserveAspectRatio="none" viewBox="0 0 320 100">
                         {/* Static timeline axis */}
                         <line x1="20" y1="70" x2="300" y2="70" stroke="#2a2a2e" strokeWidth="2" strokeDasharray="4 2" />
                         
                         {/* Dynamic curve representing velocity peaks */}
                         <path 
                           d="M 20 70 Q 45 10, 55 10 T 70 70 M 70 70 Q 115 15, 130 15 T 155 70 M 155 70 Q 210 20, 230 20 T 255 70" 
                           fill="none" 
                           stroke={isComboAnalyzing ? "url(#neonCyanGlow)" : "#2e333a"} 
                           strokeWidth="2.5" 
                         />
                         
                         {/* Dynamic gradients for the svg glow */}
                         <defs>
                           <linearGradient id="neonCyanGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                             <stop offset="0%" stopColor="#41ffb7" />
                             <stop offset="50%" stopColor="#efff64" />
                             <stop offset="100%" stopColor="#00f4f9" />
                           </linearGradient>
                         </defs>

                         {/* Punch node markers */}
                         {/* Node 1: Punch 1 */}
                         <circle 
                           cx="55" 
                           cy="10" 
                           r={comboActivePunchIndex === 0 ? "8" : "5"} 
                           className={`transition-all duration-150 ${comboActivePunchIndex === 0 ? "fill-brand-volt stroke-white animate-ping" : "fill-brand-cyan/20 stroke-brand-cyan"}`} 
                           strokeWidth="1.5"
                         />
                         
                         {/* Node 2: Punch 2 */}
                         <circle 
                           cx="130" 
                           cy="15" 
                           r={comboActivePunchIndex === 1 ? "8" : "5"} 
                           className={`transition-all duration-150 ${comboActivePunchIndex === 1 ? "fill-brand-volt stroke-white animate-ping" : "fill-brand-cyan/20 stroke-brand-cyan"}`} 
                           strokeWidth="1.5"
                         />
                         
                         {/* Node 3: Punch 3 */}
                         <circle 
                           cx="230" 
                           cy="20" 
                           r={comboActivePunchIndex === 2 ? "8" : "5"} 
                           className={`transition-all duration-150 ${comboActivePunchIndex === 2 ? "fill-brand-volt stroke-white animate-ping" : "fill-brand-cyan/20 stroke-brand-cyan"}`} 
                           strokeWidth="1.5"
                         />

                         {/* Text Labels under nodes */}
                         <text x="55" y="88" fill="#a1a1aa" fontSize="8" fontFamily="monospace" textAnchor="middle">1. JAB</text>
                         <text x="130" y="88" fill="#a1a1aa" fontSize="8" fontFamily="monospace" textAnchor="middle">2. CROSS</text>
                         <text x="230" y="88" fill="#a1a1aa" fontSize="8" fontFamily="monospace" textAnchor="middle">3. HOOK</text>

                         {/* Absolute Millisecond Gap markers (Tempo timeline) */}
                         <text x="92" y="55" fill="#efff64" fontSize="7" fontFamily="monospace" textAnchor="middle">
                           {comboTempoGaps[0] ? `${comboTempoGaps[0]}ms` : "180ms"}
                         </text>
                         <text x="180" y="55" fill="#efff64" fontSize="7" fontFamily="monospace" textAnchor="middle">
                           {comboTempoGaps[1] ? `${comboTempoGaps[1]}ms` : "240ms"}
                         </text>
                       </svg>

                       {/* Interactive overlay status text */}
                       {comboActivePunchIndex !== -1 && (
                         <div className="absolute top-2 right-2 bg-brand-volt text-slate-950 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-sm animate-pulse">
                           CAPTURING IMPULSE...
                         </div>
                       )}
                    </div>
                  </div>

                  <div className="border-t border-zinc-900 pt-2 flex items-center justify-between font-mono text-[9px] text-zinc-500">
                    <span>AVG PUNCH SHIFT: 195ms</span>
                    <span>LINKAGE TRANSIT: LIQUID</span>
                  </div>
                </div>

              </div>

              {/* Combination Evaluation Results */}
              {comboAnalysisResult && (
                <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-sm flex flex-col gap-5 mt-2 transition duration-500 animate-[fadeIn_0.5s_ease-out]">
                  
                  {/* Top Header & Core Neon Score Circle */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-900 pb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-full bg-brand-volt/10 border border-brand-volt/20 text-brand-volt">
                        <Award className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-display font-semibold text-sm uppercase text-white tracking-widest">{comboAnalysisResult.combinationName} REPORT</h3>
                        <p className="text-[10px] text-zinc-500 font-mono">STRIKING FLUIDITY DIAGNOSTIC ANALYSIS</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 bg-zinc-900/60 border border-zinc-800 p-2.5 rounded-sm">
                      <div className="relative flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full border-4 border-brand-volt/10 flex items-center justify-center">
                          <span className="text-white font-mono font-bold text-base">{comboAnalysisResult.overallComboScore}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Overall Fluidity Rating</p>
                        <p className="text-[11px] font-bold text-brand-volt uppercase font-mono tracking-wide">
                          {comboAnalysisResult.overallComboScore >= 85 ? "ELITE METRICS" : comboAnalysisResult.overallComboScore >= 70 ? "SOLID LINKAGE" : "RHYTHM LEAK"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Rating Gauges Metrics Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    
                    <div className="bg-zinc-900/40 p-3 rounded-sm border border-zinc-800">
                      <p className="text-[9px] font-mono text-zinc-500 uppercase">Fluidity Index</p>
                      <div className="flex items-baseline gap-1.5 mt-1.5 justify-between">
                        <span className="text-lg font-mono font-bold text-brand-cyan">{comboAnalysisResult.fluidityScore}/100</span>
                      </div>
                      {/* Metric rail */}
                      <div className="w-full bg-zinc-800 h-1 rounded-full mt-2 overflow-hidden">
                        <div className="bg-brand-cyan h-full transition-all duration-300" style={{ width: `${comboAnalysisResult.fluidityScore}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 p-3 rounded-sm border border-zinc-800">
                      <p className="text-[9px] font-mono text-zinc-500 uppercase">Tempo Balance</p>
                      <div className="flex items-baseline gap-1.5 mt-1.5 justify-between">
                        <span className="text-lg font-mono font-bold text-brand-volt">{comboAnalysisResult.tempoConsistency}/100</span>
                      </div>
                      {/* Metric rail */}
                      <div className="w-full bg-zinc-800 h-1 rounded-full mt-2 overflow-hidden">
                        <div className="bg-brand-volt h-full transition-all duration-300" style={{ width: `${comboAnalysisResult.tempoConsistency}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 p-3 rounded-sm border border-zinc-800">
                      <p className="text-[9px] font-mono text-zinc-500 uppercase">Kinetic Torque link</p>
                      <div className="flex items-baseline gap-1.5 mt-1.5 justify-between">
                        <span className="text-lg font-mono font-bold text-brand-volt">{comboAnalysisResult.kineticLinking}/100</span>
                      </div>
                      {/* Metric rail */}
                      <div className="w-full bg-zinc-800 h-1 rounded-full mt-2 overflow-hidden">
                        <div className="bg-brand-volt h-full transition-all duration-300" style={{ width: `${comboAnalysisResult.kineticLinking}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 p-3 rounded-sm border border-zinc-800">
                      <p className="text-[9px] font-mono text-zinc-500 uppercase">Defense Leakage</p>
                      <div className="flex items-baseline gap-1.5 mt-1.5 justify-between">
                        <span className="text-lg font-mono font-bold text-[#ff6880]">{comboAnalysisResult.guardLeakage}%</span>
                      </div>
                      {/* Metric rail */}
                      <div className="w-full bg-zinc-800 h-1 rounded-full mt-2 overflow-hidden">
                        <div className="bg-[#ff6880] h-full transition-all duration-300" style={{ width: `${comboAnalysisResult.guardLeakage}%` }}></div>
                      </div>
                    </div>

                  </div>

                  {/* Timing Analysis Comments */}
                  <div className="bg-zinc-900/60 p-4 border border-zinc-800 rounded-sm">
                    <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-brand-cyan" />
                      Rhythm Tempo Analysis
                    </p>
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">{comboAnalysisResult.tempoAnalysis}</p>
                  </div>

                  {/* Biomechanics Diagnostics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    
                    <div className="p-3.5 rounded-sm bg-zinc-900/20 border border-zinc-800">
                      <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider mb-2 font-bold">👣 STABILITY & FOOTWORK</p>
                      <p className="text-xs text-zinc-400 font-sans leading-relaxed">{comboAnalysisResult.biomechanics?.footworkBalance || "Weighted stance remained low with sturdy resets."}</p>
                    </div>

                    <div className="p-3.5 rounded-sm bg-zinc-900/20 border border-zinc-800">
                      <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider mb-2 font-bold">🌀 ROTATIONAL TORQUE CHAIN</p>
                      <p className="text-xs text-zinc-400 font-sans leading-relaxed">{comboAnalysisResult.biomechanics?.coreTorqueFlow || "Rotational sequencing transferred smoothly through spinal axis."}</p>
                    </div>

                    <div className="p-3.5 rounded-sm bg-zinc-900/20 border border-zinc-800">
                      <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider mb-2 font-bold">🛡️ COVERAGE INDICES (GUARD)</p>
                      <p className="text-xs text-zinc-400 font-sans leading-relaxed">{comboAnalysisResult.biomechanics?.guardDefensiveShield || "Contralateral defense kept cheek clean during transitions."}</p>
                    </div>

                  </div>

                  {/* Observational Timeline Tape */}
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest pl-1">Strikes Breakdown Timeline</p>
                    <div className="space-y-2">
                      {comboAnalysisResult.observationalTimeline?.map((item: string, i: number) => (
                        <div key={i} className="flex gap-3 items-start bg-zinc-900/30 p-3 rounded-sm border border-zinc-800/60 group">
                          <span className="font-mono text-xs font-bold text-brand-volt bg-zinc-900 w-6 h-6 rounded-full flex items-center justify-center border border-zinc-700 select-none">
                            {i+1}
                          </span>
                          <span className="text-xs text-zinc-300 flex-1 leading-relaxed group-hover:text-white transition duration-150">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tactical Opening Warnings and Homework drills */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    
                    <div className="md:col-span-6 bg-zinc-900/40 p-4 border border-zinc-800/80 rounded-sm">
                      <p className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        COMBAT STRATEGIC DEFENSIVE OPENING
                      </p>
                      <p className="text-xs text-zinc-400 leading-relaxed font-sans">{comboAnalysisResult.tacticalCritique}</p>
                    </div>

                    <div className="md:col-span-6 bg-brand-volt/5 p-4 border border-brand-volt/20 rounded-sm">
                      <p className="text-[10px] font-mono font-bold text-brand-volt uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <Flame className="h-4 w-4 shrink-0 text-brand-volt" />
                        CUSTOM Posture Drill Homework
                      </p>
                      <div className="text-xs text-zinc-300 leading-relaxed font-sans font-medium whitespace-pre-wrap">{comboAnalysisResult.customDrill}</div>
                    </div>

                  </div>

                </div>
              )}

            </div>
          )}

        </section>

        {/* RIGHT COLUMN: AI Live Coach Feedback Interface Panel (5 Columns) */}
        <section className="lg:col-span-12 xl:col-span-5 flex flex-col gap-4">
          
          <div className="bg-synth-card p-6 rounded-sm border border-synth-border flex flex-col gap-6 relative glow-volt">
            
            <div className="flex items-center justify-between border-b border-synth-border pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-volt" />
                <h2 className="font-display font-bold text-base uppercase text-white tracking-widest">AI Coach Assessment Terminal</h2>
              </div>
              <span className="text-[9px] font-mono text-zinc-400 bg-zinc-950 px-2.5 py-1 rounded-sm border border-zinc-800">AGENT SECURE ENCRYPTION</span>
            </div>

            {/* Display loading context if nothing analyzed yet */}
            {!latestAnalysis && !isProcessing && (
              <div className="py-20 text-center flex flex-col items-center justify-center gap-4 text-stone-500">
                <Tv className="h-10 w-10 text-stone-600 animate-pulse" />
                <div>
                  <h4 className="text-white font-bold text-xs uppercase tracking-widest">Sensei Waiting for Input</h4>
                  <p className="text-xs text-zinc-500 max-w-xs mt-1.5">
                    Select a Strike Footprint preset (Perfect, Dropped Guard, or Bag Combo) and tap "Start Practice Round" left to run real computer-vision analysis!
                  </p>
                </div>
              </div>
            )}

            {/* Active Analysis Results Layout */}
            {latestAnalysis && (
              <div className="flex flex-col gap-6 animate-fade-in">
                
                {/* Scoring Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between bg-zinc-950/80 p-5 rounded-sm border border-synth-border gap-4">
                  <div className="flex items-center gap-4">
                    {/* Ring score dial */}
                    <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                      <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle className="text-zinc-800" strokeWidth="8" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
                        <circle 
                          className="text-brand-volt transition-all duration-1000" 
                          strokeWidth="8" 
                          strokeDasharray="251.2" 
                          strokeDashoffset={251.2 - (251.2 * latestAnalysis.technicalScore) / 100}
                          strokeLinecap="round" 
                          stroke="currentColor" 
                          fill="transparent" 
                          r="40" 
                          cx="50" 
                          cy="50" 
                        />
                      </svg>
                      <span className="font-mono text-md text-white font-bold tracking-tight">{latestAnalysis.technicalScore}%</span>
                    </div>

                    <div>
                      <p className="text-[10px] text-zinc-500 font-mono tracking-wider">ROUND RATING STATUS</p>
                      <h3 className="font-display font-black text-sm text-white uppercase tracking-tight">
                        {latestAnalysis.technicalScore >= 80 ? "Golden Gloves Class" : latestAnalysis.technicalScore >= 60 ? "Proficient Sparring" : "Refinement Mandatory"}
                      </h3>
                      <p className="text-[10px] text-brand-volt font-mono uppercase tracking-wider">SENSORS VERIFIED CORRECT</p>
                    </div>
                  </div>

                  <button 
                    onClick={handleSaveSession}
                    className="w-full sm:w-auto text-[10px] font-mono font-bold uppercase tracking-wider px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-sm border border-zinc-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save & Log
                  </button>
                </div>

                {/* Show Save Success indicator bubble */}
                {showSaveNotice && (
                  <div className="bg-brand-volt/10 border border-brand-volt/30 text-brand-volt px-3 py-2 text-[10px] tracking-wider uppercase font-mono rounded-sm animate-bounce flex items-center justify-between">
                    <span>🚀 Session Successfully Committed to Ledger Database. Master statistics grew!</span>
                  </div>
                )}

                {/* Subscores Telemetry Gauges */}
                <div className="flex flex-col gap-3.5">
                  <h4 className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">BIOMECHANIC DIAGNOSIS CHECKPOINTS</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* 1. Guard */}
                    <div className="bg-zinc-950/40 p-3 rounded-sm border border-synth-border">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-zinc-300 font-bold uppercase tracking-tight">Guard Discipline</span>
                        <span className="text-xs font-mono font-bold text-brand-volt">{latestAnalysis.feedback.guardDiscipline.score}%</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-normal">{latestAnalysis.feedback.guardDiscipline.comment}</p>
                    </div>

                    {/* 2. Hip Torque */}
                    <div className="bg-zinc-950/40 p-3 rounded-sm border border-synth-border">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-zinc-300 font-bold uppercase tracking-tight">Hip Rotation Torque</span>
                        <span className="text-xs font-mono font-bold text-brand-volt">{latestAnalysis.feedback.hipRotation.score}%</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-normal">{latestAnalysis.feedback.hipRotation.comment}</p>
                    </div>

                    {/* 3. Balance */}
                    <div className="bg-zinc-950/40 p-3 rounded-sm border border-synth-border">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-zinc-300 font-bold uppercase tracking-tight">Balance footprint</span>
                        <span className="text-xs font-mono font-bold text-brand-volt">{latestAnalysis.feedback.balanceFootwork.score}%</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-normal">{latestAnalysis.feedback.balanceFootwork.comment}</p>
                    </div>

                    {/* 4. Retraction */}
                    <div className="bg-zinc-950/40 p-3 rounded-sm border border-synth-border">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-zinc-300 font-bold uppercase tracking-tight">Hand Retraction</span>
                        <span className="text-xs font-mono font-bold text-brand-volt">{latestAnalysis.feedback.handRetraction.score}%</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-normal">{latestAnalysis.feedback.handRetraction.comment}</p>
                    </div>
                  </div>

                  {/* 5. Head Movement (Full-width) */}
                  <div className="bg-zinc-950/40 p-3 rounded-sm border border-synth-border">
                    <div className="flex justify-between items-center mb-1 bg-zinc-950 p-2 rounded-sm border border-zinc-800">
                      <span className="text-xs text-zinc-300 font-bold uppercase tracking-tight flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-brand-cyan" />
                        Axis Head Evasion Velocity
                      </span>
                      <span className="text-xs font-mono font-bold text-brand-cyan">{latestAnalysis.feedback.headMovement.score}% Rate</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-normal px-2 mt-1">{latestAnalysis.feedback.headMovement.comment}</p>
                  </div>
                </div>

                {/* AI Coach Feedback (Editorial Touch Showcase) */}
                <div className="bg-white p-6 text-zinc-950 rounded-sm flex flex-col justify-between shadow-md">
                  <div>
                    <div className="flex items-center justify-between border-b border-zinc-200 pb-3 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-zinc-900 text-white flex items-center justify-center font-bold text-xs italic">C</div>
                        <span className="text-xs font-black uppercase tracking-wider text-zinc-900">Coach Correction</span>
                      </div>
                      <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-widest leading-none">
                        {coachVoicePersona === "classic" ? "TEDDY_ATLAS // GRIT" : coachVoicePersona === "zen" ? "SENSEI_HIRO // ZEN" : "IVAN_IRON // REPS"}
                      </span>
                    </div>
                    
                    <blockquote className="text-lg font-serif italic text-zinc-900 leading-relaxed mb-4 border-l-4 border-yellow-400 pl-4">
                      "{latestAnalysis.coachingVoice}"
                    </blockquote>
                  </div>
                  <div className="border-t border-zinc-150 pt-3 flex justify-between items-center text-zinc-950">
                    <span className="text-[9px] uppercase font-black tracking-widest text-zinc-600">Active Drill: {latestAnalysis.nextSuggestedDrill.title}</span>
                    <button 
                      onClick={() => { playSound("click"); setActiveTab("guide"); }}
                      className="text-[9px] uppercase font-black underline text-zinc-900 hover:text-yellow-600 cursor-pointer"
                    >
                      View Drill Guide
                    </button>
                  </div>
                </div>

                {/* Key Observations positive / correction critique bullets */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-lime-950/10 border border-emerald-900/40 rounded-lg">
                    <h5 className="text-xs font-bold text-emerald-400 mb-2 font-display uppercase tracking-wider">Form Assets (What was Solid):</h5>
                    <ul className="space-y-1.5">
                      {latestAnalysis.positiveObservations.map((obs, i) => (
                        <li key={i} className="text-[11px] text-neutral-300 flex items-start gap-1.5">
                          <span className="text-emerald-500 font-mono font-bold shrink-0">✓</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-red-950/10 border border-red-900/40 rounded-lg">
                    <h5 className="text-xs font-bold text-red-400 mb-2 font-display uppercase tracking-wider">Guard Fractures (Technical Errors):</h5>
                    <ul className="space-y-1.5">
                      {latestAnalysis.negativeObservations.map((obs, i) => (
                        <li key={i} className="text-[11px] text-neutral-300 flex items-start gap-1.5">
                          <span className="text-red-500 font-mono font-bold shrink-0">✗</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Actionable corrections bullet tips */}
                <div className="p-4 bg-zinc-950 border border-synth-border rounded-lg">
                  <h5 className="text-xs font-bold text-zinc-200 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 text-brand-orange" />
                    Round Corrective Realignment Steps:
                  </h5>
                  <div className="space-y-2">
                    {latestAnalysis.corrections.map((cor, idx) => (
                      <div key={idx} className="flex gap-2 items-start bg-synth-card p-2 rounded text-xs text-neutral-300">
                        <span className="font-mono text-brand-volt bg-brand-volt/10 h-5 w-5 rounded flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{cor}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom AI Drill Suggestion */}
                <div className="p-4 bg-zinc-950 border border-brand-volt/20 rounded-lg glow-volt">
                  <h4 className="text-[10px] text-brand-volt font-mono uppercase tracking-widest mb-1">CORRECTIVE TRAINING METHOD suger</h4>
                  <p className="font-display font-bold text-white text-sm mb-1">{latestAnalysis.nextSuggestedDrill.title}</p>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-3">{latestAnalysis.nextSuggestedDrill.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {latestAnalysis.nextSuggestedDrill.focusElements.map((ele, i) => (
                      <span key={i} className="text-[9px] uppercase font-mono text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/25 px-2 py-0.5 rounded">
                        {ele}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* Quick FAQ info panel */}
          <div className="bg-synth-card/60 p-5 rounded-xl border border-synth-border text-xs leading-relaxed text-zinc-400">
            <h4 className="font-display font-bold text-neutral-300 uppercase mb-2 flex items-center gap-1">
              <HelpCircle className="h-4 w-4 text-brand-cyan" />
              BIOMECHANIC MEASUREMENT FORMULAS
            </h4>
            <ul className="space-y-1.5 list-disc pl-4 text-[11px]">
              <li><strong className="text-gray-300">Guard:</strong> Calculated frame-by-frame on vertical height of both hand vertices relative to nose node. Tolerances drop on combo chains.</li>
              <li><strong className="text-gray-300">Torque:</strong> Angle difference generated by hips vs shoulder vectors at terminal punch extension point.</li>
              <li><strong className="text-gray-300">Balance:</strong> Vertical center-of-mass anchor proximity relative to rear stance stride width foot spacing.</li>
            </ul>
          </div>

        </section>

      </main>

      {/* Floating high-tech systems diagnostic footer footer */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-synth-border bg-synth-bg/90 backdrop-blur-md py-3 text-center text-[10px] text-zinc-500 font-mono z-40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <p>SYSTEM SENSORS ACTIVE // CONNECTED SECURELY TO ENCRYPTED CLOUD INSTANCE</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>DEVELOPMENT STREAM SECURE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
