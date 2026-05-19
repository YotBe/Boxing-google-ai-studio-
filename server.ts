import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// High limit to allow image or data payloads if sent
app.use(express.json({ limit: '10mb' }));

// Initial mock-up workout history data to make the app feel alive and fully loaded on first launch
let workoutHistory = [
  {
    id: "hist-1",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    discipline: "Boxing",
    mode: "Shadow Round",
    level: "Beginner",
    duration: 120, // 2 minutes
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
  },
  {
    id: "hist-2",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    discipline: "Boxing",
    mode: "Technique Focus",
    level: "Beginner",
    duration: 60, // 1 minute
    score: 74,
    metrics: {
      guardDiscipline: 75,
      hipRotation: 60,
      balanceFootwork: 68,
      handRetraction: 80,
      headMovement: 35,
      punchesCount: 22
    },
    drill: "Slow Jab-Cross with Retraction Check",
    corrections: [
      "Stance is too narrow. Keep feet shoulder-width apart to boost balance.",
      "Good guard retention! Guard score grew to 75%."
    ]
  }
];

// Initialize Gemini SDK with User-Agent telemetry
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini SDK successfully initialized.");
  } catch (err) {
    console.error("Error initializing Gemini SDK:", err);
  }
} else {
  console.log("No GEMINI_API_KEY environment variable found. Server will run with custom deterministic coach engine.");
}

// 1. API: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConnected: !!ai });
});

// 2. API: Get Session History
app.get("/api/history", (req, res) => {
  res.json({ success: true, history: workoutHistory });
});

// 3. API: Add/Save Session
app.post("/api/history", (req, res) => {
  const newSession = {
    id: `hist-${Date.now()}`,
    date: new Date().toISOString(),
    ...req.body
  };
  workoutHistory.unshift(newSession);
  res.json({ success: true, session: newSession });
});

// 4. API: Analyze Strike
app.post("/api/analyze", async (req, res) => {
  const { mode, discipline, level, stats, techniqueFocus } = req.body;

  const currentStats = stats || {
    guardDropCount: 4,
    punchCount: 35,
    averageRetractionMs: 320,
    hipRotationScore: 65,
    headMovementRate: 28,
    balanceIndex: 70
  };

  const calculatedSubscores = {
    guardDiscipline: Math.max(15, Math.min(100, 100 - (currentStats.guardDropCount * 12))),
    hipRotation: currentStats.hipRotationScore,
    balanceFootwork: currentStats.balanceIndex,
    handRetraction: Math.max(15, Math.min(100, Math.round(100 - (currentStats.averageRetractionMs - 200) / 4))),
    headMovement: currentStats.headMovementRate
  };

  const calculatedOverallScore = Math.round(
    (calculatedSubscores.guardDiscipline * 0.25) +
    (calculatedSubscores.hipRotation * 0.2) +
    (calculatedSubscores.balanceFootwork * 0.2) +
    (calculatedSubscores.handRetraction * 0.2) +
    (calculatedSubscores.headMovement * 0.15)
  );

  const promptText = `
    You are an elite, legendary professional boxing/martial arts coach (like Teddy Atlas, Cus D'Amato, or a wise dojo master).
    Analyze this training clip with the following specifications:
    - Martial Arts Discipline: ${discipline}
    - Level: ${level}
    - Workout Mode: ${mode} ${techniqueFocus ? `(Specific technique focus: ${techniqueFocus})` : ""}
    - Biomechanical metrics recorded:
      - Guard dropped below chin: ${currentStats.guardDropCount} times
      - Hand retraction speed (average): ${currentStats.averageRetractionMs}ms (optimal is <220ms)
      - Hip & Shoulder rotation angle check: ${currentStats.hipRotationScore}/100
      - Head movement rate (avoiding stationary targets): ${currentStats.headMovementRate}%
      - Footwork/Balance index: ${currentStats.balanceIndex}/100
      - Punches thrown: ${currentStats.punchCount}

    Determine a highly detailed, professional analysis.
    You must respond strictly in JSON with the exact fields detailed below. Do not output any markdown code blocks other than pure json or formatting.
    Fields required in your JSON:
    {
      "technicalScore": ${calculatedOverallScore},
      "feedback": {
        "guardDiscipline": { "score": ${calculatedSubscores.guardDiscipline}, "comment": "detailed review about guard height, elbow tuck, protect chin" },
        "hipRotation": { "score": ${calculatedSubscores.hipRotation}, "comment": "detailed critique of hips/shoulders pivot, kinetic chain, punch leverage" },
        "balanceFootwork": { "score": ${calculatedSubscores.balanceFootwork}, "comment": "detailed advice on stance width, weight distribution, keeping a solid base" },
        "handRetraction": { "score": ${calculatedSubscores.handRetraction}, "comment": "critique regarding retracting punches quickly to jaw without lazy drops" },
        "headMovement": { "score": ${calculatedSubscores.headMovement}, "comment": "critique about slipping, rolling, head off the center-line" }
      },
      "positiveObservations": ["Positive observation point 1", "Positive observation point 2"],
      "negativeObservations": ["Observation error 1", "Observation error 2"],
      "corrections": [
        "Specifically, corrective step 1 written in classic coach voice (e.g. 'Turn that rear foot like putting out a cigarette to whip the hip...').",
        "Corrective step 2"
      ],
      "nextSuggestedDrill": {
        "title": "Title of custom training drill",
        "description": "Full instruction on how to perform this corrective drill",
         "focusElements": ["Focus element 1", "Focus element 2"]
      },
      "coachingVoice": "A paragraph inside the head of an elite master coach. Connect mentally with the student. Talk raw, visceral technique and combat philosophy in 3-4 sentences. Use punchy terms."
    }
  `;

  if (ai) {
    try {
      // Call Gemini 3 Flash Preview as defined in SDK instructions
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [promptText],
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text;
      if (responseText) {
        const parsed = JSON.parse(responseText.trim());
        return res.json({ success: true, analysis: parsed });
      }
    } catch (err) {
      console.error("Gemini API error, falling back to local analysis engine:", err);
    }
  }

  // Graceful deterministic fallback if Gemini is offline or API key isn't provided
  const mockCoaches = [
    {
      name: "Coach Teddy",
      voice: "Listen to me! In this ring, your guard is your life insurance. When you dropped it today, you left the front door open for a counter-hook. Punch extension was decent, but you've got to snap that hand back to your jaw like it's attached by an elastic band. Work on planting your feet, rotating your core, and staying calm under pressure!"
    },
    {
      name: "Sensei Hiro",
      voice: "Balance is the mother of all martial arts technique. Today your stance was slightly off-axis, bleeding power from your cross. To strike like lightning, you must return your fist to the chin with equal speed. Retraction must match extension. Breathe with every punch and pivot from the center."
    }
  ];

  const selectedCoach = mockCoaches[Math.floor(Math.random() * mockCoaches.length)];

  // Generate nice semantic commentaries based on the numbers
  const guardComment = calculatedSubscores.guardDiscipline < 60
    ? "Your hands drop below the chin when throwing combos, especially after jabs. Keep that lead elbow glued to your ribs."
    : "Excellent hands-up posture! You did a fine job keeping your guard high and ears covered during movements.";

  const hipComment = calculatedSubscores.hipRotation < 60
    ? "You're arm-punching. Turn that rear foot and pivot the hip fully to unlock the bone-shattering leverage of the cross."
    : "Terrific kinetic pivot! Hips turned in sync with your shoulders, driving momentum right through the punches.";

  const balanceComment = calculatedSubscores.balanceFootwork < 60
    ? "Foot stance is occasionally crossing. Stumbling back weakens your defense. Keep a wide, dynamic base."
    : "Solid weight distribution. Leg stance remains wide with knees bent, providing exceptional stability and reaction speed.";

  const retractionComment = calculatedSubscores.handRetraction < 60
    ? "A split second delay on punch recovery leaves your cheek wide open. Snap that fist back before you even land the strike!"
    : "Incredible whip-like retraction! Fists are firing out and popping right back into the guard zone.";

  const headComment = calculatedSubscores.headMovement < 40
    ? "Your head stays too still on the center line. Become a moving target! Slip, bob, and weave after your combinations."
    : "Wicked evasive motion. You are keeping your opponent guessing by changing levels and slipping off-line.";

  const drillSug = calculatedSubscores.guardDiscipline < 60
    ? {
        title: "The Chin-Tether Drill",
        description: "Hold a tennis ball or soft glove between your shoulder and chin while shadowboxing using only your lead hand. This locks your rear hand to your shield and forces defensive habits.",
        focusElements: ["Cheek Guard Retention", "Single Lead Arm Throwing", "Tucked Chin Muscle Memory"]
      }
    : {
        title: "The Pivot-Pop Routine",
        description: "Slow down your combinations to 30% speed. Emphasize rotating your rear foot 90 degrees outward upon delivering the cross. Hold the extension for 1 second to confirm hip alignment before retracting.",
        focusElements: ["Full Hip Rotation", "Rear Foot Pivot Check", "Static Alignment Balance"]
      };

  const responseJson = {
    technicalScore: calculatedOverallScore,
    feedback: {
      guardDiscipline: { score: calculatedSubscores.guardDiscipline, comment: guardComment },
      hipRotation: { score: calculatedSubscores.hipRotation, comment: hipComment },
      balanceFootwork: { score: calculatedSubscores.balanceFootwork, comment: balanceComment },
      handRetraction: { score: calculatedSubscores.handRetraction, comment: retractionComment },
      headMovement: { score: calculatedSubscores.headMovement, comment: headComment }
    },
    positiveObservations: [
      calculatedSubscores.guardDiscipline >= 60 ? "Defensive shield was robust throughout the drill" : "Showed relentless offensive output",
      "Stance remains athletic with knees slightly loaded for movement"
    ],
    negativeObservations: [
      calculatedSubscores.guardDiscipline < 60 ? "Rear fist drops below chin height on strike extension" : "Weight shifts too forward on hooks",
      "Head stays stationary on the center line for consecutive seconds"
    ],
    corrections: [
      "Bring your lead fist back in a straight horizontal line to your cheek after the jab.",
      "Bend your knees slightly more and pivot your back foot down to drive hips forward."
    ],
    nextSuggestedDrill: drillSug,
    coachingVoice: `${selectedCoach.voice} This feedback was prepared using local analytics metrics. (Configure GEMINI_API_KEY in Settings to get real-time dynamic AI transcripts!)`
  };

  res.json({ success: true, analysis: responseJson });
});

// 5. API: Analyze Live Frame from Webcam
app.post("/api/analyze-frame", async (req, res) => {
  const { image, mode, discipline, level, techniqueFocus } = req.body;

  if (!image) {
    return res.status(400).json({ success: false, error: "Missing image attachment" });
  }

  try {
    // Extract base64 image data and mime type
    const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let base64Data = image;
    let mimeType = "image/jpeg";

    if (matches && matches.length === 3) {
      mimeType = matches[1];
      base64Data = matches[2];
    }

    const promptText = `
      You are an elite, legendary professional boxing/martial arts coach.
      Analyze this dynamic training snapshot photo of the user's technique.
      
      Training Context:
      - Martial Arts Discipline: ${discipline}
      - Athlete Level: ${level}
      - Workout Mode: ${mode} ${techniqueFocus ? `(Specific technique focus: ${techniqueFocus})` : ""}
      
      Analyze their biomechanics from the image:
      1. Guard Height: Are hands up covering the face/cheeks, or dropped down?
      2. Elbow Position: Are elbows tucked strictly in (rib support) or flared out?
      3. Balance & Footwork Stance: Look at the legs/stance in the photo - is it wide, athletic, unaligned, or crossed?
      4. Hip & Shoulder rotation / punch commitment: Are they rotating their hips and shoulders into the strike, or is their torso static?
      5. Head Position: Is their head stationary on the center-line, or slipped off-axis safely?

      Determine a highly detailed, professional, supportive, but tough critique.
      You must respond strictly in JSON with the exact fields detailed below. Do not output any markdown code blocks other than pure json formatting.
      
      JSON Fields required:
      {
        "technicalScore": <overall integer score from 20 to 100>,
        "feedback": {
          "guardDiscipline": { "score": <integer 0-100>, "comment": "precise description of hand/shield height seen in the photo" },
          "hipRotation": { "score": <integer 0-100>, "comment": "assessment of waist, hip pivot and shoulder torque commitment seen in the photo" },
          "balanceFootwork": { "score": <integer 0-100>, "comment": "evaluation of lower balance, foot spacing, stance width seen in the photo" },
          "handRetraction": { "score": <integer 0-100>, "comment": "posture speed and form control critique based on current pose" },
          "headMovement": { "score": <integer 0-100>, "comment": "defense assessment of head placement relative to chest midline seen in the photo" }
        },
        "positiveObservations": ["Positive observation 1 from the image context", "Positive observation 2"],
        "negativeObservations": ["Observed error 1 in the photo", "Observed error 2"],
        "corrections": [
          "Actionable coaching correction 1 in high-spirit boxing trainer voice based on the camera view",
          "Actionable coaching correction 2"
        ],
        "nextSuggestedDrill": {
          "title": "Name of custom posture corrective drill",
          "description": "Step-by-step coaching guidance on how to perform this drill to fix the flaws",
          "focusElements": ["Focus element 1", "Focus element 2"]
        },
        "coachingVoice": "A highly passionate, short coaching remark from the trainer directly addressing the student based on their current posture in the photo. Keep it raw, visceral, and filled with combat wisdom in 3 sentences max! Start by acknowledging their stance captured on camera. Make it feel live."
      }
    `;

    if (ai) {
      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: base64Data,
        },
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          { parts: [imagePart, { text: promptText }] }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text;
      if (responseText) {
        const parsed = JSON.parse(responseText.trim());
        return res.json({ success: true, analysis: parsed });
      }
    }
  } catch (err) {
    console.error("Gemini API error analyzing image stream, falling back:", err);
  }

  // Fallback diagnostic if Gemini API is not setup or fails
  const mockCoaches = [
    {
      name: "Coach Teddy (Fallback)",
      voice: "I see you shadowboxing on camera! Keep those knuckles up guarding your cheeks and tuck your elbows tighter to protect your body. Remember, balance is everything in combat. (Add your GEMINI_API_KEY in Secrets to get real-time dynamic AI commentary on your actual camera frames!)"
    },
    {
      name: "Sensei Hiro (Fallback)",
      voice: "I can observe your stance through the video stream. Keep your center of gravity low and flow your breathing. Do not allow your guard to lazily drop on the retraction. (Connect your GEMINI_API_KEY in Secrets to activate computer-vision tracking of your training!)"
    }
  ];

  const coach = mockCoaches[Math.floor(Math.random() * mockCoaches.length)];
  const randomScore = Math.floor(Math.random() * 20) + 65;

  const mockAnalysis = {
    technicalScore: randomScore,
    feedback: {
      guardDiscipline: { score: randomScore + 2, comment: "Hands are held reasonably well around the lower cheek. Keep your knuckles high to deflect jabs." },
      hipRotation: { score: randomScore - 6, comment: "Pivoting looks decent, but you can twist your hips further to maximize power and length." },
      balanceFootwork: { score: randomScore + 4, comment: "Good athletic knee bend. Stance is wide enough to resist impact, but avoid crossing your feet." },
      handRetraction: { score: randomScore - 1, comment: "Strikes are crisp but snap them back even faster to protect your face before any counter." },
      headMovement: { score: randomScore - 8, comment: "Your head is slightly centered. Work on displacing your torso off-axis during your drills." }
    },
    positiveObservations: [
      "Stance looks athletic with knees loaded for quick action.",
      "Keeps a constructive focus in front of the tripod."
    ],
    negativeObservations: [
      "Elbows are slightly flared, leaving the ribs vulnerable to body strikes.",
      "Head is on the center line. Move your weight side-to-side."
    ],
    corrections: [
      "Pinch those elbows in to lock up your defense and create a neat shield.",
      "Slightly shift your weight back to improve stance springiness."
    ],
    nextSuggestedDrill: {
      title: "The Webcam Horizon Pivot Series",
      description: "Perform 10 slow cross-punches in front of your camera. Verify that your rear foot pivots 90 degrees and that your chin stays protected behind your lead shoulder.",
      focusElements: ["Foot Alignment Check", "Shoulder Shielding", "Slow Speed Form Precision"]
    },
    coachingVoice: coach.voice
  };

  res.json({ success: true, analysis: mockAnalysis });
});

// 6. API: Evaluate Combination Fluidity and Effectiveness
app.post("/api/analyze-combination", async (req, res) => {
  const {
    combinationName,
    discipline,
    level,
    tempoGaps, // number[] e.g. [180, 240, 310]
    totalDurationMs,
    guardScores, // number[] e.g. [80, 75, 50, 85]
    torqueScores, // number[] e.g. [55, 88, 92, 45]
    image
  } = req.body;

  try {
    const promptText = `
      You are an elite, Olympic-level combat sports head coach specializing in striking biomechanics, rapid kinetic transfer, and multi-punch combination fluidity.
      Evaluate this multi-punch combination training sequence:
      - Combination Name: ${combinationName}
      - Discipline: ${discipline}
      - Athlete Level: ${level}
      - Combination Metrics:
        - Absolute time intervals between successive strikes (tempoGaps): [${tempoGaps ? tempoGaps.join(", ") : "N/A"}] ms
        - Total Combo Execution Duration: ${totalDurationMs || 800} ms
        - Stance/Guard protection rating during combinations (guardScores): [${guardScores ? guardScores.join(", ") : "N/A"}]%
        - Hip & shoulder rotational commitment rating per strike (torqueScores): [${torqueScores ? torqueScores.join(", ") : "N/A"}]%

      Analyze the relationship between tempo, fluid recoil, and hand defense.
      - Under 220ms is blazing professional; over 350ms exhibits rhythm lag.
      - Check if the kinetic rotation torque transfers smoothly from one strike to the next (e.g. shifting weight from lead to rear).
      - Pinpoint where the guard leaks in the sequence (e.g. dropping the opposite hand when executing the center punch).

      Give a highly detailed technical breakdown in strict JSON format. Do not use any markdown formatting blocks except pure json.
      
      JSON Scheme required:
      {
        "combinationName": "${combinationName}",
        "fluidityScore": <integer 0-100 evaluating tempo speed & transition smoothness>,
        "tempoConsistency": <integer 0-100 evaluating standard deviation balance of transitions>,
        "kineticLinking": <integer 0-100 evaluating sequence of hip/shoulder rotation transfer>,
        "guardLeakage": <integer 0-100 evaluating percentage of unprotected moments>,
        "overallComboScore": <integer average combo score>,
        "observationalTimeline": [
          "Detailed, technical sentence 1 on the timing and form of Punch 1 in the combination. E.g., 'Jab popped at 0ms with sharp extension, protecting chin with shoulder.'",
          "Detailed, technical sentence 2 on Punch 2. E.g., 'Cross fired at 180ms with excellent hip torque, but left hand drifted below eye line.'",
          "Detailed, technical sentence 3 on Punch 3..."
        ],
        "tempoAnalysis": "A 2-sentence coaching insight evaluating the exact tempoGaps. E.g., 'Your 180ms Jab-to-Cross gap is outstanding, but the 310ms delay before the Lead Hook is too long. Turn the shoulder recoil of the Cross directly into the launching force of the Hook to erase this lag.'",
        "biomechanics": {
          "footworkBalance": "Sentence discussing center of gravity, foot rotation, and post-strike reset stability.",
          "coreTorqueFlow": "Sentence on rotational kinetic sequence, pelvic movement, and spinal axis stance.",
          "guardDefensiveShield": "Sentence on defensive hand placement, opposite cheek coverage, and elbow tight protection."
        },
        "tacticalCritique": "A professional assessment of the combination's tactical combat risk (e.g. counter openings, punch utility).",
        "customDrill": "A unique named training drill (e.g. 'Dotted Rhythm Recoil Shadow Drill') with quick bullet steps on how to execute it to solve the specific combination lag or guard droppings."
      }
    `;

    if (ai) {
      let imagePart = null;
      if (image) {
        const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        let base64Data = image;
        let mimeType = "image/jpeg";
        if (matches && matches.length === 3) {
          mimeType = matches[1];
          base64Data = matches[2];
        }
        imagePart = {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        };
      }

      const contents = imagePart 
        ? [ { parts: [imagePart, { text: promptText }] } ] 
        : [ { parts: [{ text: promptText }] } ];

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: contents,
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text;
      if (responseText) {
        const parsed = JSON.parse(responseText.trim());
        return res.json({ success: true, analysis: parsed });
      }
    }
  } catch (err) {
    console.error("Gemini API error during combination analysis:", err);
  }

  // Pure deterministic rules engine fallback for combination reviews
  const avgGuard = guardScores ? Math.round(guardScores.reduce((a:number,b:number)=>a+b, 0) / guardScores.length) : 72;
  const avgTorque = torqueScores ? Math.round(torqueScores.reduce((a:number,b:number)=>a+b, 0) / torqueScores.length) : 68;
  const highestGap = tempoGaps ? Math.max(...tempoGaps) : 320;
  
  // Calculate fluidity based on highest gap or variance
  const fluidity = Math.max(30, Math.min(100, 100 - (highestGap - 180) / 2.5));
  const leakage = 100 - avgGuard;
  const overall = Math.round((fluidity * 0.35) + (avgTorque * 0.35) + (avgGuard * 0.3));

  const offlineAnalysis = {
    combinationName: combinationName || "Jab-Cross-Hook",
    fluidityScore: Math.round(fluidity),
    tempoConsistency: Math.round(100 - (highestGap - (tempoGaps ? Math.min(...tempoGaps) : 0)) / 3),
    kineticLinking: avgTorque,
    guardLeakage: leakage,
    overallComboScore: overall,
    observationalTimeline: [
      `Punch 1 was thrown at 0ms. Hand extension was crisp, keeping a solid defensive alignment.`,
      `Punch 2 followed after a ${tempoGaps ? tempoGaps[0] : 180}ms delay. Hips pivoted with moderate torque, though the reverse wrist rotation was slightly lazy.`,
      `Punch 3 was delivered after a ${tempoGaps && tempoGaps[1] ? tempoGaps[1] : 310}ms delay. Elbow was high and supported, but opposite guard slightly dropped below jawline.`
    ],
    tempoAnalysis: `Your combination tempo is decent. There's a slight lag of ${highestGap}ms before the final punch in the string. Try to keep the tempo tight, treating the combination as one single continuous kinetic statement rather than individual strikes.`,
    biomechanics: {
      footworkBalance: "Stance was stable, but your center of gravity rises slightly between the second and third punches. Keep knees bent to retain leverage.",
      coreTorqueFlow: "Decent torso rotation. Remember that the shoulder recoil of the preceding punch acts as the launcher for the succeeding hand.",
      guardDefensiveShield: "While punching, your non-striking fist drifts towards your collarbone. Secure it tightly against your cheek to block any incoming counter hook."
    },
    tacticalCritique: "A solid sparring combination, but the lag before the hook leaves you open to an inside slip and a return cross. Eliminate the loaded pause to make this combination devastating.",
    customDrill: "Offline Fluid Combos Mastery:\n1. Perform the sequence at 40% speed, emphasizing defensive guard placement.\n2. Accelerate only when the kinetic recoil of the hips feels natural."
  };

  res.json({ success: true, analysis: offlineAnalysis });
});


// Serve static frontend assets in production and Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static assets.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Martial Arts Coach server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
