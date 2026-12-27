// Exercise library for Amy's App. Her workouts use only the machines in her
// section of the gym (GYM_IDS). `home` is the stand-in for "At home today".
// Everything else is kept so older workouts in History still show their names.

export type Gear = "machine" | "cable" | "db" | "kb" | "bench" | "box";
export type Role = "main" | "accessory" | "core";
export type Mode = "reps" | "time";

export interface Exercise {
  id: string;
  name: string;
  gear: Gear[]; // everything needed; [] = body weight only
  muscles: string; // plain language
  pattern: string;
  weighted: boolean;
  pair?: boolean; // two dumbbells, each at the logged weight
  mode: Mode;
  perSide?: boolean;
  setup: string[]; // how to get into position / adjust the machine
  cues: string[];
  avoid: string;
  swaps: string[]; // offered when a machine is taken, best match first
  mat?: boolean; // done on a mat, no equipment
  home?: string; // dumbbell or mat stand-in
  cardio?: Record<30 | 45 | 60, number>; // seconds, by session length
  start?: number; // cautious first-time weight in lb (a guess to adjust, not a target)
  inc?: { lb: number; kg: number }; // one step up or down
  fixedTarget?: [string, string, string]; // core reps per phase
  seconds?: [number, number, number]; // timed work per phase
}

const STACK = { lb: 10, kg: 5 };
const LIGHT_STACK = { lb: 5, kg: 2.5 };
const DB = { lb: 5, kg: 2 };
const SMALL_DB = { lb: 2.5, kg: 1 };
const KB = { lb: 5, kg: 4 };

const LIST: Exercise[] = [
  // ---------- Legs and glutes ----------
  {
    id: "leg-press", name: "Leg Press", gear: ["machine"], muscles: "Front of thighs, glutes", pattern: "Legs", weighted: true, mode: "reps", start: 50, inc: STACK,
    setup: [
      "Slide the seat so your knees are bent to about 90° at the start",
      "Feet flat in the middle of the plate, hip-width apart",
      "Pin machine: put the pin in the weight. Plate machine: ask staff to show you the safety handles the first time",
    ],
    cues: ["Lower back and hips stay against the pad", "Push through your whole foot", "Straighten your legs but stop just before your knees lock", "Come back slowly, about 2 seconds"],
    avoid: "Locking your knees or letting your hips roll off the seat",
    swaps: ["leg-extension"], home: "goblet-squat",
  },
  {
    id: "leg-press-high", name: "Leg Press, Feet High", gear: ["machine"], muscles: "Glutes, back of thighs", pattern: "Glutes", weighted: true, mode: "reps", start: 50, inc: STACK,
    setup: [
      "Same machine as the regular leg press",
      "Place your feet near the top of the plate, a little wider than your hips",
      "Slide the seat so your knees are bent to about 90° at the start",
    ],
    cues: ["Lower back and hips stay against the pad", "Push through your heels and squeeze your glutes", "Stop just before your knees lock", "Come back slowly, about 2 seconds"],
    avoid: "Letting your hips roll up off the seat at the bottom",
    swaps: ["glute-bridge", "leg-press"], home: "db-split-squat",
  },
  {
    id: "goblet-squat", name: "Goblet Squat", gear: ["db"], muscles: "Thighs, glutes, core", pattern: "Legs", weighted: true, mode: "reps", start: 10, inc: DB,
    setup: ["Hold one dumbbell upright against your chest, hands under the top end", "Feet a little wider than your hips, toes slightly out"],
    cues: ["Sit down between your heels", "Chest stays tall", "Knees point the same way as your toes", "Push the floor away to stand"],
    avoid: "Heels lifting off the floor. Going less deep is fine",
    swaps: ["leg-press", "bodyweight-squat", "db-split-squat"],
  },
  {
    id: "bodyweight-squat", name: "Sit-to-Stand Squat", gear: [], muscles: "Thighs, glutes", pattern: "Legs", weighted: false, mode: "reps",
    setup: ["Stand in front of a bench or sturdy chair, feet hip-width"],
    cues: ["Reach your hips back and lower slowly", "Lightly touch the seat, don't flop onto it", "Stand up tall and squeeze your glutes"],
    avoid: "Knees falling inward",
    swaps: ["goblet-squat"],
  },
  {
    id: "db-split-squat", name: "Dumbbell Split Squat", gear: ["db"], muscles: "Thighs, glutes, balance", pattern: "Legs", weighted: true, pair: true, mode: "reps", perSide: true, start: 5, inc: DB,
    setup: ["Dumbbells by your sides", "Take a long step forward and stay there, both feet planted"],
    cues: ["Drop straight down like an elevator", "Back knee moves toward the floor", "Push up through your front foot"],
    avoid: "A stance so narrow that you wobble. Feet on two train tracks, not one rail",
    swaps: ["db-step-up", "bodyweight-squat"],
  },
  {
    id: "db-step-up", name: "Dumbbell Step-Up", gear: ["db", "box"], muscles: "Glutes, thighs, balance", pattern: "Legs", weighted: true, pair: true, mode: "reps", perSide: true, start: 5, inc: DB,
    setup: ["Use a step or box around mid-shin to knee height, and start low", "Dumbbells by your sides. Leave them out until it feels steady"],
    cues: ["Whole foot on the step", "Lean slightly forward and stand up tall", "Lower yourself slowly"],
    avoid: "Jumping off the back foot",
    swaps: ["db-split-squat", "bodyweight-squat"],
  },
  {
    id: "leg-extension", name: "Leg Extension", gear: ["machine"], muscles: "Front of thighs", pattern: "Legs", weighted: true, mode: "reps", start: 20, inc: STACK,
    setup: ["Move the back pad until your knees line up with the machine's pivot point", "Ankle pad rests just above your feet"],
    cues: ["Hold the handles and sit tall", "Straighten your legs smoothly and pause for a second", "Lower slowly"],
    avoid: "Kicking the weight up with a swing",
    swaps: ["leg-press"], home: "bodyweight-squat",
  },
  {
    id: "leg-curl", name: "Seated Leg Curl", gear: ["machine"], muscles: "Back of thighs", pattern: "Legs", weighted: true, mode: "reps", start: 30, inc: STACK,
    setup: ["Move the back pad until your knees line up with the machine's pivot point", "Bring the thigh pad down so it's snug", "Only a lying version? It works the same way"],
    cues: ["Pull your heels down and under you", "Pause for a second", "Let the weight return slowly"],
    avoid: "Lifting your hips off the seat",
    swaps: ["prone-leg-curl"], home: "heel-walkout",
  },
  {
    id: "prone-leg-curl", name: "Prone Leg Curl", gear: ["machine"], muscles: "Back of thighs", pattern: "Legs", weighted: true, mode: "reps", start: 20, inc: LIGHT_STACK,
    setup: ["Lie face down with your knees just past the edge of the pad", "Set the ankle pad so it rests just above your heels", "Line your knees up with the machine's pivot point"],
    cues: ["Hold the handles and press your hips into the pad", "Curl your heels toward your butt", "Pause for a second, then lower slowly"],
    avoid: "Letting your hips lift off the pad",
    swaps: ["leg-curl"], home: "heel-walkout",
  },
  {
    id: "heel-walkout", name: "Bridge Heel Walkout", gear: [], muscles: "Back of thighs, glutes", pattern: "Legs", weighted: false, mode: "reps",
    setup: ["Lie on your back, knees bent, hips lifted into a bridge"],
    cues: ["Take small steps out with your heels", "Walk back in the same way", "Out and back is one rep. Keep hips up"],
    avoid: "Hips sagging. Walk out less far if they do",
    swaps: ["db-glute-bridge"],
  },
  {
    id: "db-rdl", name: "Dumbbell Romanian Deadlift", gear: ["db"], muscles: "Back of thighs, glutes, back", pattern: "Hips", weighted: true, pair: true, mode: "reps", start: 10, inc: DB,
    setup: ["Stand tall, dumbbells in front of your thighs", "Knees soft, not locked"],
    cues: ["Push your hips back as if closing a car door", "Slide the dumbbells down your legs to about mid-shin", "Back stays flat; you'll feel a stretch behind your thighs", "Squeeze your glutes to stand up"],
    avoid: "Rounding your back or turning it into a squat",
    swaps: ["kb-deadlift", "db-glute-bridge"],
  },
  {
    id: "kb-deadlift", name: "Kettlebell Deadlift", gear: ["kb"], muscles: "Glutes, back of thighs, back", pattern: "Hips", weighted: true, mode: "reps", start: 25, inc: KB,
    setup: ["Kettlebell on the floor between your ankles", "Feet a bit wider than your hips"],
    cues: ["Hips back, flat back, grab the handle", "Squeeze your armpits to switch your back on", "Stand up tall by pushing the floor away", "Set it down with the same control"],
    avoid: "Yanking it up with a rounded back",
    swaps: ["db-rdl", "db-glute-bridge"],
  },
  {
    id: "db-hip-thrust", name: "Dumbbell Hip Thrust", gear: ["db", "bench"], muscles: "Glutes", pattern: "Hips", weighted: true, mode: "reps", start: 15, inc: DB,
    setup: ["Sit on the floor, shoulder blades against the long side of a bench", "One dumbbell across your hips, with a towel or mat for padding", "Feet flat, hip-width"],
    cues: ["Tuck your chin slightly", "Drive through your heels until your body is flat like a table", "Squeeze your glutes for a second at the top"],
    avoid: "Arching your lower back to get higher",
    swaps: ["db-glute-bridge"],
  },
  {
    id: "db-glute-bridge", name: "Dumbbell Glute Bridge", gear: ["db"], muscles: "Glutes, back of thighs", pattern: "Hips", weighted: true, mode: "reps", start: 15, inc: DB,
    setup: ["Lie on a mat, knees bent, feet flat", "Hold one dumbbell across your hips"],
    cues: ["Push through your heels and lift your hips", "Squeeze your glutes for 2 seconds", "Lower slowly"],
    avoid: "Pushing from your toes",
    swaps: ["db-hip-thrust", "heel-walkout"],
  },
  {
    id: "glute-bridge", name: "Mat Glute Bridge", gear: [], mat: true, muscles: "Glutes", pattern: "Glutes", weighted: false, mode: "reps", fixedTarget: ["12", "15", "20"],
    setup: ["Lie on a mat, knees bent, feet flat and hip-width apart"],
    cues: ["Push through your heels and lift your hips", "Squeeze your glutes for 2 seconds at the top", "Lower slowly"],
    avoid: "Arching your lower back to get higher",
    swaps: ["side-lying-raise"],
  },
  {
    id: "hip-abduction", name: "Hip Abduction Machine", gear: ["machine"], muscles: "Side of hips and glutes", pattern: "Hips", weighted: true, mode: "reps", start: 40, inc: STACK,
    setup: ["Pads go on the outside of your knees", "Use the lever to bring the pads together before you sit back"],
    cues: ["Press your knees apart", "Pause for a second at the widest point", "Return slowly without letting the weights bang"],
    avoid: "Rocking your body to get the weight moving",
    swaps: ["side-lying-raise"],
  },
  {
    id: "side-lying-raise", name: "Side-Lying Leg Raise", gear: [], mat: true, muscles: "Side of hips and glutes", pattern: "Hips", weighted: false, mode: "reps", perSide: true,
    setup: ["Lie on your side in a straight line, bottom knee bent for balance"],
    cues: ["Lift the top leg slightly behind you", "Toes point forward, not up", "Lower slowly"],
    avoid: "Rolling backward",
    swaps: ["glute-bridge"],
  },

  {
    id: "glute-kickback", name: "Glute Kickback", gear: ["cable"], muscles: "Glutes", pattern: "Hips", weighted: true, mode: "reps", perSide: true, start: 10, inc: LIGHT_STACK,
    setup: ["Set the cable at the bottom and strap the cuff around one ankle", "Face the machine, hold on, and lean forward slightly", "Glute kickback machine in your gym? Use that instead, same movement"],
    cues: ["Tummy tight, standing knee soft", "Sweep your leg back until you feel your glute squeeze", "Pause for a second, then return slowly"],
    avoid: "Arching your lower back to kick higher. Small and controlled works best",
    swaps: ["db-glute-bridge", "db-hip-thrust", "side-lying-raise"],
  },
  {
    id: "db-reverse-lunge", name: "Dumbbell Reverse Lunge", gear: ["db"], muscles: "Glutes, thighs, balance", pattern: "Legs", weighted: true, pair: true, mode: "reps", perSide: true, start: 5, inc: DB,
    setup: ["Stand tall, dumbbells by your sides", "Leave the dumbbells out, or hold on to something, until it feels steady"],
    cues: ["Step one foot straight back", "Lower until your back knee is just above the floor", "Push through your front heel to stand up", "Finish all reps on one leg, then switch"],
    avoid: "Front knee falling inward",
    swaps: ["db-split-squat", "bodyweight-squat"],
  },

  // ---------- Chest and shoulders ----------
  {
    id: "chest-press", name: "Chest Press", gear: ["machine"], muscles: "Chest, front of shoulders, triceps", pattern: "Push", weighted: true, mode: "reps", start: 20, inc: LIGHT_STACK,
    setup: ["Set the seat height so the handles are level with the middle of your chest", "Some machines have a foot lever that brings the handles forward for you"],
    cues: ["Shoulder blades back against the pad", "Press out smoothly until arms are nearly straight", "Come back slowly until you feel a light stretch"],
    avoid: "Shrugging your shoulders toward your ears",
    swaps: ["chest-fly"], home: "db-floor-press",
  },
  {
    id: "chest-fly", name: "Pec Fly", gear: ["machine"], muscles: "Chest, front of shoulders", pattern: "Push", weighted: true, mode: "reps", start: 20, inc: LIGHT_STACK,
    setup: ["Set the seat so the handles are level with the middle of your chest", "Set the arms so you feel only a light stretch at the start"],
    cues: ["Back flat against the pad, elbows slightly bent", "Bring your hands together like you're hugging a big tree", "Pause, then open slowly"],
    avoid: "Letting your arms go far behind your shoulders",
    swaps: ["chest-press"], home: "incline-push-up",
  },
  {
    id: "lateral-raise-machine", name: "Lateral Raise Machine", gear: ["machine"], muscles: "Shoulders", pattern: "Shoulders", weighted: true, mode: "reps", start: 10, inc: LIGHT_STACK,
    setup: ["Set the seat so your shoulders line up with the machine's pivot points", "Rest your arms against the pads and hold the handles lightly"],
    cues: ["Lift out to the sides, leading with your elbows", "Stop at shoulder height", "Lower slowly"],
    avoid: "Shrugging your shoulders toward your ears",
    swaps: ["shoulder-press-machine"], home: "db-lateral-raise",
  },
  {
    id: "db-bench-press", name: "Dumbbell Bench Press", gear: ["db", "bench"], muscles: "Chest, shoulders, triceps", pattern: "Push", weighted: true, pair: true, mode: "reps", start: 8, inc: DB,
    setup: ["Sit on a flat bench with a dumbbell on each thigh", "Lie back and bring them up with your knees"],
    cues: ["Feet flat on the floor", "Lower until your elbows are just below the bench", "Press up and slightly together"],
    avoid: "Elbows flaring straight out. Aim for a 45° angle",
    swaps: ["chest-press", "db-floor-press", "incline-push-up"],
  },
  {
    id: "db-incline-press", name: "Incline Dumbbell Press", gear: ["db", "bench"], muscles: "Upper chest, shoulders, triceps", pattern: "Push", weighted: true, pair: true, mode: "reps", start: 8, inc: DB,
    setup: ["Set the bench back to a low slope, one or two notches up from flat", "Rest a dumbbell on each thigh, then lean back and bring them up"],
    cues: ["Dumbbells start beside your chest", "Press up over your collarbones", "Lower slowly"],
    avoid: "Setting the bench too upright, which turns it into a shoulder press",
    swaps: ["chest-press", "db-floor-press", "incline-push-up"],
  },
  {
    id: "db-floor-press", name: "Dumbbell Floor Press", gear: ["db"], muscles: "Chest, triceps", pattern: "Push", weighted: true, pair: true, mode: "reps", start: 8, inc: DB,
    setup: ["Lie on a mat, knees bent, a dumbbell in each hand"],
    cues: ["Upper arms rest lightly on the floor", "Press up until arms are straight", "Lower until your arms touch the floor softly"],
    avoid: "Bouncing your elbows off the floor",
    swaps: ["db-bench-press", "incline-push-up"],
  },
  {
    id: "incline-push-up", name: "Incline Push-Up", gear: [], muscles: "Chest, triceps, core", pattern: "Push", weighted: false, mode: "reps",
    setup: ["Hands on a bench, counter or wall. Higher is easier", "Walk your feet back until your body is one straight line"],
    cues: ["Lower your chest toward your hands", "Keep your tummy and glutes tight", "Push away"],
    avoid: "Hips sagging",
    swaps: ["db-floor-press"],
  },
  {
    id: "db-shoulder-press", name: "Seated Dumbbell Shoulder Press", gear: ["db", "bench"], muscles: "Shoulders, triceps", pattern: "Push", weighted: true, pair: true, mode: "reps", start: 5, inc: DB,
    setup: ["Set the bench back nearly upright", "Dumbbells at shoulder height, palms forward or facing each other"],
    cues: ["Back against the pad, tummy tight", "Press up until arms are nearly straight", "Lower slowly to ear level"],
    avoid: "Arching your lower back",
    swaps: ["db-standing-press", "shoulder-press-machine"],
  },
  {
    id: "shoulder-press-machine", name: "Shoulder Press", gear: ["machine"], muscles: "Shoulders, triceps", pattern: "Push", weighted: true, mode: "reps", start: 10, inc: LIGHT_STACK,
    setup: ["Set the seat so the handles are level with your shoulders"],
    cues: ["Back against the pad", "Press up smoothly", "Lower slowly to shoulder height"],
    avoid: "Shrugging",
    swaps: ["lateral-raise-machine"], home: "db-standing-press",
  },
  {
    id: "db-standing-press", name: "Standing Dumbbell Press", gear: ["db"], muscles: "Shoulders, triceps, core", pattern: "Push", weighted: true, pair: true, mode: "reps", start: 5, inc: DB,
    setup: ["Stand tall, dumbbells at your shoulders, palms facing each other"],
    cues: ["Squeeze your glutes and tummy", "Press straight up", "Lower slowly"],
    avoid: "Leaning back",
    swaps: ["db-shoulder-press"],
  },
  {
    id: "db-lateral-raise", name: "Dumbbell Lateral Raise", gear: ["db"], muscles: "Sides of shoulders", pattern: "Shoulders", weighted: true, pair: true, mode: "reps", start: 3, inc: SMALL_DB,
    setup: ["Light dumbbells by your sides. This one is hard even with very little weight"],
    cues: ["Slight bend in your elbows", "Lift out to the sides, stopping at shoulder height", "Lower slowly"],
    avoid: "Swinging or shrugging",
    swaps: ["db-standing-press"],
  },

  // ---------- Back ----------
  {
    id: "cable-row", name: "Seated Row", gear: ["cable"], muscles: "Middle of back, biceps", pattern: "Pull", weighted: true, mode: "reps", start: 30, inc: LIGHT_STACK,
    setup: ["If there is a chest pad, set it so you can just reach the handles with straight arms", "Set the seat so the handles are level with your lower ribs", "No chest pad? Feet on the plates, knees slightly bent"],
    cues: ["Sit tall", "Pull the handles toward your lower ribs", "Squeeze your shoulder blades together", "Let your arms reach forward slowly"],
    avoid: "Rocking back and forth",
    swaps: ["lat-pulldown"], home: "db-bent-row",
  },
  {
    id: "lat-pulldown", name: "Lat Pulldown", gear: ["cable"], muscles: "Back, biceps", pattern: "Pull", weighted: true, mode: "reps", start: 40, inc: LIGHT_STACK,
    setup: ["Set the thigh pad snug so you stay in the seat", "Hold the bar a bit wider than your shoulders, then sit down with it"],
    cues: ["Lean back slightly, chest up", "Pull your elbows down toward your back pockets", "Bar comes to your upper chest", "Let it rise slowly"],
    avoid: "Pulling the bar behind your neck",
    swaps: ["cable-row"], home: "db-pullover",
  },
  {
    id: "db-row", name: "One-Arm Dumbbell Row", gear: ["db", "bench"], muscles: "Back, biceps", pattern: "Pull", weighted: true, mode: "reps", perSide: true, start: 10, inc: DB,
    setup: ["One hand and the same-side knee on a flat bench", "Other foot on the floor, dumbbell hanging straight down"],
    cues: ["Back flat like a table", "Pull your elbow toward your hip", "Lower until your arm is straight"],
    avoid: "Twisting your body to lift the weight",
    swaps: ["db-bent-row", "cable-row"],
  },
  {
    id: "db-bent-row", name: "Bent-Over Dumbbell Row", gear: ["db"], muscles: "Back, biceps", pattern: "Pull", weighted: true, pair: true, mode: "reps", start: 8, inc: DB,
    setup: ["Dumbbells in hand, knees soft", "Push your hips back and lean forward with a flat back"],
    cues: ["Pull both elbows toward your hips", "Squeeze your shoulder blades", "Lower slowly"],
    avoid: "Standing up as you pull",
    swaps: ["db-row", "cable-row"],
  },
  {
    id: "db-pullover", name: "Dumbbell Pullover", gear: ["db"], muscles: "Back, chest", pattern: "Pull", weighted: true, mode: "reps", start: 8, inc: DB,
    setup: ["Lie on a mat, knees bent", "Hold one dumbbell with both hands over your chest"],
    cues: ["Slight bend in your elbows", "Reach back over your head as far as is comfortable", "Pull it back over your chest"],
    avoid: "Ribs popping up",
    swaps: ["lat-pulldown", "db-bent-row"],
  },
  {
    id: "face-pull", name: "Cable Face Pull", gear: ["cable"], muscles: "Back of shoulders, upper back", pattern: "Pull", weighted: true, mode: "reps", start: 10, inc: LIGHT_STACK,
    setup: ["Set the cable at about eye height with the rope attached", "Hold the rope with thumbs toward you and step back"],
    cues: ["Pull the rope toward your forehead", "Hands move apart as they come in", "Squeeze between your shoulder blades"],
    avoid: "Leaning back to move the weight",
    swaps: ["db-rear-fly"],
  },
  {
    id: "db-rear-fly", name: "Dumbbell Rear Fly", gear: ["db"], muscles: "Back of shoulders, upper back", pattern: "Pull", weighted: true, pair: true, mode: "reps", start: 3, inc: SMALL_DB,
    setup: ["Light dumbbells, hips back, chest leaning toward the floor"],
    cues: ["Open your arms out like wings", "Squeeze your shoulder blades", "Lower slowly"],
    avoid: "Using momentum",
    swaps: ["face-pull"],
  },

  // ---------- Arms ----------
  {
    id: "db-curl", name: "Dumbbell Curl", gear: ["db"], muscles: "Front of arms (biceps)", pattern: "Arms", weighted: true, pair: true, mode: "reps", start: 5, inc: SMALL_DB,
    setup: ["Stand tall, dumbbells by your sides, palms forward"],
    cues: ["Elbows stay by your ribs", "Curl up without swinging", "Lower slowly"],
    avoid: "Leaning back",
    swaps: ["db-hammer-curl"],
  },
  {
    id: "db-hammer-curl", name: "Dumbbell Hammer Curl", gear: ["db"], muscles: "Arms and forearms", pattern: "Arms", weighted: true, pair: true, mode: "reps", start: 5, inc: SMALL_DB,
    setup: ["Stand tall, dumbbells by your sides, palms facing in"],
    cues: ["Thumbs point up the whole way", "Elbows stay still", "Lower slowly"],
    avoid: "Swinging",
    swaps: ["db-curl"],
  },
  {
    id: "biceps-machine", name: "Independent Biceps Curl", gear: ["machine"], muscles: "Front of arms (biceps)", pattern: "Arms", weighted: true, mode: "reps", start: 10, inc: LIGHT_STACK,
    setup: ["Each arm moves on its own, so set the same weight for both", "Set the seat so the backs of your arms rest flat on the pad", "Line your elbows up with the machine's pivot point"],
    cues: ["Curl both handles up toward your shoulders", "Squeeze for a second at the top", "Lower slowly until your arms are almost straight"],
    avoid: "Lifting your elbows or shoulders off the pad",
    swaps: ["cable-row", "lat-pulldown"], home: "db-curl",
  },
  {
    id: "triceps-pushdown", name: "Cable Triceps Pushdown", gear: ["cable"], muscles: "Back of arms (triceps)", pattern: "Arms", weighted: true, mode: "reps", start: 15, inc: LIGHT_STACK,
    setup: ["Set the cable at the top with the rope or short straight handle", "Stand close, elbows tucked by your ribs"],
    cues: ["Push down until your arms are straight", "Only your forearms move", "Let it rise slowly to chest height"],
    avoid: "Elbows drifting forward",
    swaps: ["triceps-press"],
  },
  {
    id: "triceps-press", name: "Triceps Press Machine", gear: ["machine"], muscles: "Back of arms (triceps)", pattern: "Arms", weighted: true, mode: "reps", start: 20, inc: LIGHT_STACK,
    setup: ["Set the seat so the handles are by your ribs and your elbows are bent to about 90°", "Sit back against the pad. Buckle the belt if there is one"],
    cues: ["Keep your elbows close to your sides", "Press down until your arms are nearly straight", "Let the handles rise slowly"],
    avoid: "Shrugging your shoulders toward your ears",
    swaps: ["chest-press", "shoulder-press-machine"], home: "db-overhead-triceps",
  },
  {
    id: "db-overhead-triceps", name: "Dumbbell Overhead Triceps", gear: ["db"], muscles: "Back of arms (triceps)", pattern: "Arms", weighted: true, mode: "reps", start: 8, inc: SMALL_DB,
    setup: ["Hold one dumbbell with both hands above your head"],
    cues: ["Elbows point forward", "Lower the weight behind your head", "Straighten your arms"],
    avoid: "Arching your back",
    swaps: ["triceps-pushdown"],
  },

  // ---------- Abs ----------
  {
    id: "ab-crunch-machine", name: "Ab Crunch Machine", gear: ["machine"], muscles: "Front of abs", pattern: "Abs", weighted: true, mode: "reps", start: 20, inc: LIGHT_STACK, fixedTarget: ["12", "12", "15"],
    setup: ["Set the seat so the pads or handles are level with your shoulders", "Hook your feet behind the foot pads if there are any"],
    cues: ["Breathe out and curl your ribs toward your hips", "Let your abs do the work and keep your arms relaxed", "Come back up slowly"],
    avoid: "Pulling with your arms or yanking your neck",
    swaps: ["mat-crunch", "reverse-crunch"], home: "db-crunch",
  },
  {
    id: "rotary-torso", name: "Rotary Torso", gear: ["machine"], muscles: "Sides of waist, abs", pattern: "Abs", weighted: true, mode: "reps", perSide: true, start: 15, inc: LIGHT_STACK, fixedTarget: ["10", "10", "12"],
    setup: ["Set the starting position to a small, comfortable twist", "Sit tall with your chest against the pads and your knees held snugly", "After one side, move the start position to the other side"],
    cues: ["Turn slowly using your waist, not your arms", "Stop where it feels comfortable", "Return slowly"],
    avoid: "Heavy weight or fast twisting. Light and slow is best for your back",
    swaps: ["bicycle-crunch"], home: "db-russian-twist",
  },
  {
    id: "mat-crunch", name: "Mat Crunch", gear: [], mat: true, muscles: "Front of abs", pattern: "Abs", weighted: false, mode: "reps", fixedTarget: ["12", "15", "20"],
    setup: ["Lie on a mat, knees bent, feet flat", "Fingertips lightly behind your ears"],
    cues: ["Breathe out and lift your shoulder blades off the mat", "Pause for a second", "Lower slowly"],
    avoid: "Pulling on your neck",
    swaps: ["reverse-crunch", "bicycle-crunch"],
  },
  {
    id: "reverse-crunch", name: "Reverse Crunch", gear: [], mat: true, muscles: "Lower abs", pattern: "Abs", weighted: false, mode: "reps", fixedTarget: ["8", "10", "12"],
    setup: ["Lie on a mat with your arms by your sides", "Lift your feet so your knees are above your hips"],
    cues: ["Breathe out and curl your knees toward your chest", "Let your hips lift just off the mat", "Lower slowly"],
    avoid: "Swinging your legs for momentum",
    swaps: ["mat-crunch", "bicycle-crunch"],
  },
  {
    id: "bicycle-crunch", name: "Bicycle Crunch", gear: [], mat: true, muscles: "Abs, sides of waist", pattern: "Abs", weighted: false, mode: "reps", fixedTarget: ["12", "16", "20"],
    setup: ["Lie on a mat, fingertips lightly behind your ears", "Lift your feet and bend your knees"],
    cues: ["Turn one shoulder toward the opposite knee as the other leg reaches out", "Switch sides slowly", "Each side counts as one rep"],
    avoid: "Rushing or pulling on your neck. Slower is harder and better",
    swaps: ["mat-crunch", "reverse-crunch"],
  },
  {
    id: "hanging-leg-raise", name: "Hanging Knee Lift", gear: ["machine"], muscles: "Lower abs, front of hips", pattern: "Abs", weighted: false, mode: "reps", fixedTarget: ["6", "8", "10"],
    setup: ["Use the step to reach the straps, and slide your upper arms into them", "Hold the top of the straps and let your legs hang", "Keep your knees bent. That's the beginner version"],
    cues: ["Press your shoulders down, away from your ears", "Breathe out and lift your knees to hip height", "Lower slowly, without swinging", "Do as many as you can with control, even if it's only 3 or 4"],
    avoid: "Swinging your legs to get them up",
    swaps: ["reverse-crunch", "mat-crunch"], home: "db-crunch",
  },
  {
    id: "cable-crunch", name: "Kneeling Cable Crunch", gear: ["cable"], muscles: "Front of abs", pattern: "Abs", weighted: true, mode: "reps", start: 20, inc: LIGHT_STACK, fixedTarget: ["12", "12", "15"],
    setup: ["Set the cable at the top with the rope attached", "Kneel on a mat facing the machine and hold the rope beside your head"],
    cues: ["Keep your hips still", "Breathe out and curl your elbows toward your thighs", "Rise slowly until your abs feel stretched"],
    avoid: "Sitting back on your heels or pulling with your arms",
    swaps: ["ab-crunch-machine", "db-crunch"],
  },
  {
    id: "db-crunch", name: "Dumbbell Crunch", gear: ["db"], muscles: "Front of abs", pattern: "Abs", weighted: true, mode: "reps", start: 5, inc: DB, fixedTarget: ["12", "12", "15"],
    setup: ["Lie on a mat, knees bent, feet flat", "Hold one light dumbbell against your chest. No weight is fine to start"],
    cues: ["Breathe out and lift your shoulder blades off the mat", "Pause for a second", "Lower slowly"],
    avoid: "Tucking your chin hard. Imagine holding a peach under it",
    swaps: ["ab-crunch-machine", "cable-crunch"],
  },
  {
    id: "cable-woodchop", name: "Cable Woodchop", gear: ["cable"], muscles: "Sides of waist, abs", pattern: "Abs", weighted: true, mode: "reps", perSide: true, start: 10, inc: LIGHT_STACK, fixedTarget: ["10", "10", "12"],
    setup: ["Set the cable above shoulder height with a single handle", "Stand side-on to the machine and hold the handle with both hands"],
    cues: ["Arms long but not locked", "Pull down and across your body toward the opposite hip", "Turn your hips and chest together", "Return slowly"],
    avoid: "Twisting only your lower back. Let your back foot pivot",
    swaps: ["pallof-press", "db-russian-twist"],
  },
  {
    id: "pallof-press", name: "Pallof Press", gear: ["cable"], muscles: "Deep abs, sides of waist", pattern: "Abs", weighted: true, mode: "reps", perSide: true, start: 10, inc: LIGHT_STACK, fixedTarget: ["10", "10", "12"],
    setup: ["Set the cable at chest height with a single handle", "Stand side-on to the machine, take a step away, and hold the handle at your chest"],
    cues: ["Feet hip-width, tummy tight", "Press the handle straight out in front of you", "Pause for 2 seconds without letting it turn you", "Bring it back to your chest"],
    avoid: "Letting the cable pull you around. Go lighter if it does",
    swaps: ["cable-woodchop", "db-russian-twist"],
  },
  {
    id: "db-russian-twist", name: "Dumbbell Russian Twist", gear: ["db"], muscles: "Sides of waist, abs", pattern: "Abs", weighted: true, mode: "reps", start: 5, inc: DB, fixedTarget: ["16", "20", "20"],
    setup: ["Sit on a mat, knees bent, heels on the floor", "Hold one light dumbbell with both hands and lean back a little"],
    cues: ["Keep your chest tall", "Turn your ribs to one side, then the other", "Each side counts as one rep"],
    avoid: "Rounding your back or rushing. Slow is harder and better",
    swaps: ["cable-woodchop", "pallof-press"],
  },

  // ---------- Retired core moves ----------
  {
    id: "dead-bug", name: "Dead Bug", gear: [], muscles: "Deep core", pattern: "Core", weighted: false, mode: "reps", perSide: true, fixedTarget: ["6", "8", "10"],
    setup: ["On your back, arms up, knees over hips"],
    cues: ["Press your lower back into the mat", "Reach the opposite arm and leg away", "Breathe out as you reach"],
    avoid: "Lower back lifting off the mat. Reach less far if it does",
    swaps: ["bird-dog"],
  },
  {
    id: "bird-dog", name: "Bird Dog", gear: [], muscles: "Core, lower back, glutes", pattern: "Core", weighted: false, mode: "reps", perSide: true, fixedTarget: ["6", "8", "10"],
    setup: ["On hands and knees, back flat"],
    cues: ["Reach the opposite arm and leg out long", "Pause for 2 seconds", "Hips stay level"],
    avoid: "Kicking the leg too high",
    swaps: ["dead-bug"],
  },
  {
    id: "side-plank", name: "Side Plank", gear: [], muscles: "Side of waist, hips", pattern: "Core", weighted: false, mode: "time", perSide: true, seconds: [15, 25, 35],
    setup: ["On your side, elbow under your shoulder", "Bend your knees to make it easier; straighten your legs when that feels solid"],
    cues: ["Lift your hips in a straight line", "Push the floor away", "Keep breathing"],
    avoid: "Hips sagging",
    swaps: ["plank"],
  },
  {
    id: "plank", name: "Plank", gear: [], muscles: "Whole core", pattern: "Core", weighted: false, mode: "time", seconds: [20, 30, 45],
    setup: ["On your forearms, elbows under shoulders", "Knees down is a great place to start"],
    cues: ["One straight line from head to heels, or knees", "Squeeze your glutes", "Keep breathing"],
    avoid: "Hips sagging or piking up",
    swaps: ["dead-bug"],
  },
  {
    id: "suitcase-carry", name: "Suitcase Carry", gear: ["db"], muscles: "Side of waist, grip, posture", pattern: "Core", weighted: true, mode: "time", perSide: true, start: 15, inc: DB, seconds: [25, 30, 40],
    setup: ["One dumbbell in one hand, like a suitcase", "Find a clear path to walk. Marching on the spot works too"],
    cues: ["Walk slowly and tall", "Don't let the weight pull you sideways", "Shoulders level"],
    avoid: "Leaning toward or away from the weight",
    swaps: ["side-plank"],
  },

  // ---------- Cardio ----------
  {
    id: "treadmill", name: "Treadmill Incline Walk", gear: ["machine"], muscles: "Glutes, legs, heart", pattern: "Cardio", weighted: false, mode: "time", cardio: { 30: 300, 45: 480, 60: 720 },
    setup: ["Clip the safety key to your top", "Start flat and slow, then set the incline to about 4 to 6", "Pick a speed where you can still talk, around 2.5 to 3.5"],
    cues: ["Walk tall and swing your arms", "Push off through your heels", "Slow it down and lower the incline for the last minute"],
    avoid: "Holding on and leaning back. Lower the incline instead",
    swaps: ["stair-climber"], home: "brisk-walk",
  },
  {
    id: "stair-climber", name: "Stair Climber", gear: ["machine"], muscles: "Glutes, thighs, heart", pattern: "Cardio", weighted: false, mode: "time", cardio: { 30: 180, 45: 300, 60: 480 },
    setup: ["Hold the rails as you step on", "Start at a low level, around 2 to 4"],
    cues: ["Put your whole foot on each step", "Stand tall and push through your heel", "Rest your hands lightly on the rails", "Slow down for the last minute"],
    avoid: "Leaning your weight on the rails. Lower the level instead",
    swaps: ["treadmill"], home: "brisk-walk",
  },
  {
    id: "brisk-walk", name: "Brisk Walk", gear: [], muscles: "Legs, heart", pattern: "Cardio", weighted: false, mode: "time", cardio: { 30: 300, 45: 480, 60: 720 },
    setup: ["Head outside, or march on the spot"],
    cues: ["Walk tall and swing your arms", "Go fast enough that you breathe harder but can still talk"],
    avoid: "Slouching or looking down at your phone",
    swaps: [],
  },
];

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(LIST.map((e) => [e.id, e]));

// Everything in Amy's section of the gym, plus cardio
export const GYM_IDS = [
  "leg-press", "leg-press-high", "leg-extension", "leg-curl", "prone-leg-curl", "glute-bridge", "side-lying-raise",
  "ab-crunch-machine", "rotary-torso", "hanging-leg-raise", "mat-crunch", "reverse-crunch", "bicycle-crunch",
  "biceps-machine", "triceps-press", "shoulder-press-machine", "lateral-raise-machine",
  "chest-press", "chest-fly", "lat-pulldown", "cable-row", "treadmill", "stair-climber",
];
export const HOME_IDS = [...new Set(GYM_IDS.map((id) => EXERCISES[id].home).filter((id): id is string => !!id))];

export type EquipmentSettings = Record<Gear, boolean>;

export const GEAR_LABEL: Record<Gear, string> = {
  machine: "Machine",
  cable: "Cable",
  db: "Dumbbells",
  kb: "Kettlebell",
  bench: "Bench",
  box: "Step",
};

export function gearText(ex: Exercise) {
  if (!ex.gear.length) return ex.mat ? "Mat" : "Body weight";
  return ex.gear.map((g) => (g === "db" && !ex.pair ? "Dumbbell" : GEAR_LABEL[g])).join(" + ");
}

export const isHome = (eq: EquipmentSettings) => !eq.machine;

// The planned exercise, or its stand-in on an "At home today" day.
export function resolveExercise(id: string, eq: EquipmentSettings): Exercise {
  const ex = EXERCISES[id];
  return isHome(eq) && ex.home ? EXERCISES[ex.home] : ex;
}
