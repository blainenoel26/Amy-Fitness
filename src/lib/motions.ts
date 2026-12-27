// Animated demos. Each exercise is a start pose and a finish pose for a simple
// jointed figure; Motion.tsx blends between them. Drawing space: 220 wide,
// floor at y = 150, figure faces right in side view.

export type Pt = [number, number];

// A limb can be given three ways (start and finish must use the same one):
//  to:  hand/foot position (for arms, `rel` = measured from the shoulder)
//  ang: [upper, lower] segment angles, 0 = down, 90 = forward, 180 = up
//  pts: exact [elbow/knee, hand/foot] positions
export type Limb = { to: Pt } | { rel: Pt } | { ang: Pt } | { pts: [Pt, Pt] };

export interface Pose {
  hip: Pt;
  lean: number; // torso angle: 0 upright, 90 face-down, -90 on the back
  head?: number; // head angle if different from the torso
  arm: Limb;
  arm2?: Limb; // far arm (or right arm in front view); defaults to `arm`
  leg: Limb;
  leg2?: Limb;
}

export type Held = "dbSide" | "dbEnd" | "dbUp" | "kb" | "bar";
export type Part = "upperArm" | "foreArm" | "torso" | "thigh" | "shin" | "hip" | "shoulder";

export interface Motion {
  view?: "front";
  a: Pose;
  b: Pose;
  say: [string, string]; // caption going start -> finish, then back
  hot: Part[]; // working areas, highlighted
  held?: Held;
  oneWeight?: boolean; // only the near hand holds it
  props?: [number, number, number, number, number][]; // fixed lines: x1 y1 x2 y2 width
  cable?: Pt; // line from here to the hand
  cableToFoot?: boolean;
  lever?: Pt; // thick machine arm from here to the hand
  footplate?: boolean;
  anklePad?: "front" | "back";
  kneePads?: boolean;
  elbow?: 1 | -1;
  torso?: number; // torso length, when foreshortened
  hold?: number; // seconds to stay in the finish pose
  walk?: boolean;
}

const stand: Pt = [100, 84.6];
const feet: Limb = { to: [100, 148] };
const lyingFeet: Limb = { to: [136, 148] };
const frontLegs = { leg: { to: [98, 148] } as Limb, leg2: { to: [122, 148] } as Limb };
const seatedBack: Motion["props"] = [[64, 122, 100, 122, 8], [66, 116, 60, 58, 8], [82, 126, 82, 150, 5]];
const flatBench: Motion["props"] = [[52, 116, 122, 116, 8], [62, 120, 62, 150, 5], [112, 120, 112, 150, 5]];
const uprightBench: Motion["props"] = [[86, 120, 118, 120, 8], [86, 114, 84, 60, 8], [100, 124, 100, 150, 5]];

const frontSeat: Pick<Pose, "hip" | "lean" | "leg" | "leg2"> = { hip: [110, 112], lean: 0, leg: { pts: [[96, 120], [96, 147]] }, leg2: { pts: [[124, 120], [124, 147]] } };
const frontChair: Motion["props"] = [[110, 56, 110, 118, 18], [90, 122, 130, 122, 8], [110, 126, 110, 150, 5]];
const walking: Motion = {
  a: { hip: [98, 86], lean: 4, arm: { rel: [18, 36] }, arm2: { rel: [-14, 39] }, leg: { to: [80, 147] }, leg2: { to: [118, 147] } },
  b: { hip: [98, 86], lean: 4, arm: { rel: [-14, 39] }, arm2: { rel: [18, 36] }, leg: { to: [118, 147] }, leg2: { to: [80, 147] } },
  say: ["Walk tall", "Push off through your heels"], hot: ["hip", "thigh"], walk: true,
};

const pressUp = (arm: Limb): Pose => ({ hip: [100, 108], lean: -3, arm, leg: { to: [128, 148] } });
const onBack = (arm: Limb): Pose => ({ hip: [104, 142], lean: -90, arm, leg: lyingFeet });
const seated = (arm: Limb): Pose => ({ hip: [82, 110], lean: -5, arm, leg: { to: [112, 148] } });

export const MOTIONS: Record<string, Motion> = {
  "leg-press": {
    a: { hip: [70, 118], lean: -35, arm: { to: [68, 118] }, leg: { to: [106, 99] } },
    b: { hip: [70, 118], lean: -35, arm: { to: [68, 118] }, leg: { to: [126, 91] } },
    say: ["Push the plate away", "Slowly bend your knees"], hot: ["thigh", "hip"], footplate: true,
    props: [[56, 129, 92, 129, 8], [56, 122, 30, 80, 8], [74, 133, 74, 150, 5]],
  },
  "leg-press-high": {
    a: { hip: [70, 118], lean: -35, arm: { to: [68, 118] }, leg: { to: [100, 88] } },
    b: { hip: [70, 118], lean: -35, arm: { to: [68, 118] }, leg: { to: [117, 77] } },
    say: ["Push through your heels", "Slowly bend your knees"], hot: ["hip", "thigh"], footplate: true,
    props: [[56, 129, 92, 129, 8], [56, 122, 30, 80, 8], [74, 133, 74, 150, 5]],
  },
  "chest-fly": {
    view: "front",
    a: { ...frontSeat, arm: { to: [55, 72] }, arm2: { to: [165, 72] } },
    b: { ...frontSeat, arm: { to: [105, 84] }, arm2: { to: [115, 84] } },
    say: ["Bring your hands together", "Open slowly"], hot: ["shoulder", "upperArm"], held: "bar", props: frontChair,
  },
  "lateral-raise-machine": {
    view: "front",
    a: { ...frontSeat, arm: { ang: [14, 20] }, arm2: { ang: [14, 20] } },
    b: { ...frontSeat, arm: { ang: [86, 92] }, arm2: { ang: [86, 92] } },
    say: ["Lift out to shoulder height", "Lower slowly"], hot: ["shoulder"], held: "bar", props: frontChair,
  },
  "biceps-machine": {
    a: { hip: [78, 110], lean: 8, arm: { ang: [52, 58] }, leg: { to: [108, 148] } },
    b: { hip: [78, 110], lean: 8, arm: { ang: [52, 172] }, leg: { to: [108, 148] } },
    say: ["Curl toward your shoulders", "Lower slowly"], hot: ["upperArm"], held: "bar",
    props: [[88, 78, 112, 97, 8], [122, 100, 122, 150, 5], [110, 97, 122, 102, 5], [62, 121, 94, 121, 8], [78, 125, 78, 150, 5]],
  },
  "hanging-leg-raise": {
    a: { hip: [100, 74], lean: 0, arm: { pts: [[116, 20], [116, -2]] }, leg: { ang: [3, -8] } },
    b: { hip: [100, 74], lean: -3, arm: { pts: [[116, 20], [116, -2]] }, leg: { ang: [92, 6] } },
    say: ["Lift your knees to hip height", "Lower without swinging"], hot: ["torso", "hip"],
    props: [[80, -16, 160, -16, 6], [160, -16, 160, 150, 6], [120, -14, 120, 22, 4], [112, 24, 121, 24, 6]],
  },
  "prone-leg-curl": {
    a: { hip: [104, 114], lean: 90, arm: { to: [150, 142] }, leg: { ang: [-88, -88] } },
    b: { hip: [104, 114], lean: 90, arm: { to: [150, 142] }, leg: { ang: [-88, -188] } },
    say: ["Curl your heels toward your butt", "Lower slowly"], hot: ["thigh"], anklePad: "front",
    props: [[80, 125, 160, 125, 8], [90, 129, 90, 150, 5], [136, 129, 136, 150, 5]],
  },
  "triceps-press": {
    a: seated({ rel: [16, 14] }), b: seated({ rel: [12, 42] }),
    say: ["Press down until arms are nearly straight", "Let it rise slowly"], hot: ["upperArm"], held: "bar", props: seatedBack,
  },
  "rotary-torso": {
    view: "front",
    a: { ...frontSeat, lean: -5, arm: { to: [78, 82] }, arm2: { to: [94, 84] } },
    b: { ...frontSeat, lean: 5, arm: { to: [126, 84] }, arm2: { to: [142, 82] } },
    say: ["Turn slowly from your waist", "Return slowly"], hot: ["torso"], held: "bar", props: [[90, 122, 130, 122, 8], [110, 126, 110, 150, 5]],
  },
  "glute-bridge": {
    a: { hip: [104, 143], lean: -91, arm: { pts: [[82, 147], [101, 147]] }, leg: { to: [132, 148] } },
    b: { hip: [100, 122], lean: -115, head: -90, arm: { pts: [[82, 147], [101, 147]] }, leg: { to: [132, 148] } },
    say: ["Lift your hips and squeeze", "Lower slowly"], hot: ["hip"], hold: 1.6,
  },
  "mat-crunch": {
    a: { hip: [104, 143], lean: -90, arm: { rel: [-13, -9] }, leg: lyingFeet },
    b: { hip: [104, 143], lean: -66, head: -42, arm: { rel: [-7, -14] }, leg: lyingFeet },
    say: ["Lift your shoulder blades", "Lower slowly"], hot: ["torso"],
  },
  "reverse-crunch": {
    a: { hip: [104, 143], lean: -90, arm: { pts: [[82, 147], [103, 147]] }, leg: { ang: [172, 84] } },
    b: { hip: [98, 134], lean: -102, head: -90, arm: { pts: [[82, 147], [103, 147]] }, leg: { ang: [222, 140] } },
    say: ["Curl your knees toward your chest", "Lower slowly"], hot: ["torso"],
  },
  "bicycle-crunch": {
    a: { hip: [104, 143], lean: -66, head: -42, arm: { rel: [-7, -14] }, leg: { ang: [205, 100] }, leg2: { ang: [112, 104] } },
    b: { hip: [104, 143], lean: -66, head: -42, arm: { rel: [-7, -14] }, leg: { ang: [112, 104] }, leg2: { ang: [205, 100] } },
    say: ["Turn toward one knee", "Slowly switch sides"], hot: ["torso"],
  },
  treadmill: {
    ...walking, props: [[52, 152, 164, 152, 7], [160, 150, 168, 78, 5], [152, 80, 172, 76, 6]],
  },
  "stair-climber": {
    a: { hip: [100, 82], lean: 6, arm: { to: [130, 72] }, leg: { to: [92, 146] }, leg2: { to: [118, 122] } },
    b: { hip: [100, 82], lean: 6, arm: { to: [130, 72] }, leg: { to: [118, 122] }, leg2: { to: [92, 146] } },
    say: ["Whole foot on each step", "Push through your heel"], hot: ["hip", "thigh"], walk: true,
    props: [[80, 151, 106, 151, 6], [106, 151, 106, 127, 5], [106, 127, 132, 127, 6], [132, 127, 132, 103, 5], [132, 103, 158, 103, 6], [118, 76, 156, 64, 5], [156, 64, 156, 103, 5]],
  },
  "brisk-walk": walking,
  "goblet-squat": {
    a: { hip: stand, lean: 3, arm: { rel: [14, 14] }, leg: feet },
    b: { hip: [84, 118], lean: 28, head: 12, arm: { rel: [14, 14] }, leg: feet },
    say: ["Sit down slowly", "Push the floor away"], hot: ["thigh", "hip"], held: "dbUp", oneWeight: true,
  },
  "bodyweight-squat": {
    a: { hip: stand, lean: 3, arm: { rel: [30, 22] }, leg: feet },
    b: { hip: [78, 114], lean: 32, head: 14, arm: { rel: [40, 6] }, leg: feet },
    say: ["Reach back and lower to the seat", "Stand up tall"], hot: ["thigh", "hip"],
    props: [[42, 125, 84, 125, 8], [50, 129, 50, 150, 5], [78, 129, 78, 150, 5]],
  },
  "db-split-squat": {
    a: { hip: [98, 91], lean: 2, arm: { rel: [0, 43] }, leg: { to: [122, 148] }, leg2: { to: [72, 146] } },
    b: { hip: [98, 113], lean: 2, arm: { rel: [0, 43] }, leg: { to: [122, 148] }, leg2: { to: [72, 146] } },
    say: ["Drop straight down", "Push up through the front foot"], hot: ["thigh", "hip"], held: "dbSide",
  },
  "db-step-up": {
    a: { hip: [96, 91], lean: 12, arm: { rel: [0, 43] }, leg: { to: [124, 126] }, leg2: { to: [88, 148] } },
    b: { hip: [122, 64], lean: 2, arm: { rel: [0, 43] }, leg: { to: [124, 126] }, leg2: { to: [116, 126] } },
    say: ["Stand up tall on the step", "Lower yourself slowly"], hot: ["thigh", "hip"], held: "dbSide",
    props: [[106, 140, 154, 140, 20]],
  },
  "leg-extension": {
    a: { hip: [80, 108], lean: -8, arm: { to: [84, 114] }, leg: { ang: [90, -5] } },
    b: { hip: [80, 108], lean: -8, arm: { to: [84, 114] }, leg: { ang: [90, 82] } },
    say: ["Straighten your legs", "Lower slowly"], hot: ["thigh"], anklePad: "front",
    props: [[62, 119, 106, 119, 8], [64, 112, 56, 58, 8], [84, 123, 84, 150, 5]],
  },
  "leg-curl": {
    a: { hip: [80, 104], lean: -8, arm: { to: [100, 92] }, leg: { ang: [90, 78] } },
    b: { hip: [80, 104], lean: -8, arm: { to: [100, 92] }, leg: { ang: [90, -28] } },
    say: ["Pull your heels down and under", "Let them rise slowly"], hot: ["thigh"], anklePad: "back",
    props: [[62, 115, 98, 115, 8], [64, 108, 56, 54, 8], [80, 119, 80, 150, 5], [94, 94, 106, 94, 8]],
  },
  "heel-walkout": {
    a: { hip: [100, 122], lean: -115, head: -90, arm: { pts: [[80, 147], [101, 147]] }, leg: { to: [122, 148] } },
    b: { hip: [101, 126], lean: -111, head: -90, arm: { pts: [[80, 147], [101, 147]] }, leg: { to: [158, 148] } },
    say: ["Step your heels out, hips up", "Step them back in"], hot: ["thigh", "hip"],
  },
  "db-rdl": {
    a: { hip: stand, lean: 2, arm: { rel: [7, 42] }, leg: feet },
    b: { hip: [82, 92], lean: 74, arm: { rel: [-14, 40] }, leg: feet },
    say: ["Push your hips back", "Squeeze your glutes to stand"], hot: ["thigh", "hip"], held: "dbEnd",
  },
  "kb-deadlift": {
    a: { hip: [80, 106], lean: 56, arm: { to: [108, 122] }, leg: feet },
    b: { hip: stand, lean: 0, arm: { to: [106, 84] }, leg: feet },
    say: ["Stand up tall", "Hips back, set it down gently"], hot: ["thigh", "hip"], held: "kb", oneWeight: true,
  },
  "db-hip-thrust": {
    a: { hip: [97, 139], lean: -49, head: -30, arm: { to: [99, 128] }, leg: { to: [136, 148] } },
    b: { hip: [108, 112], lean: -87, head: -60, arm: { to: [106, 102] }, leg: { to: [136, 148] } },
    say: ["Drive your hips up", "Lower slowly"], hot: ["hip"], held: "dbEnd", oneWeight: true,
    props: [[24, 122, 60, 122, 10], [32, 126, 32, 150, 5], [52, 126, 52, 150, 5]],
  },
  "db-glute-bridge": {
    a: { hip: [104, 143], lean: -91, arm: { to: [101, 132] }, leg: { to: [132, 148] } },
    b: { hip: [100, 122], lean: -115, head: -90, arm: { to: [98, 111] }, leg: { to: [132, 148] } },
    say: ["Lift your hips and squeeze", "Lower slowly"], hot: ["hip"], held: "dbEnd", oneWeight: true,
  },
  "hip-abduction": {
    view: "front",
    a: { hip: [110, 104], lean: 0, arm: { to: [90, 106] }, arm2: { to: [130, 106] }, leg: { pts: [[104, 114], [104, 146]] }, leg2: { pts: [[116, 114], [116, 146]] } },
    b: { hip: [110, 104], lean: 0, arm: { to: [90, 106] }, arm2: { to: [130, 106] }, leg: { pts: [[82, 112], [84, 144]] }, leg2: { pts: [[138, 112], [136, 144]] } },
    say: ["Press your knees apart", "Bring them back slowly"], hot: ["thigh", "hip"], kneePads: true,
    props: [[84, 116, 136, 116, 8], [110, 112, 110, 50, 24], [110, 120, 110, 150, 6]],
  },
  "glute-kickback": {
    a: { hip: [96, 86], lean: 24, arm: { to: [150, 66] }, leg: { ang: [14, 4] }, leg2: { to: [96, 148] } },
    b: { hip: [96, 86], lean: 28, arm: { to: [150, 66] }, leg: { ang: [-38, -46] }, leg2: { to: [96, 148] } },
    say: ["Sweep your leg back and squeeze", "Return slowly"], hot: ["hip", "thigh"], cable: [170, 146], cableToFoot: true, hold: 0.9,
    props: [[170, 10, 170, 150, 6], [152, 66, 170, 66, 5]],
  },
  "db-reverse-lunge": {
    a: { hip: [104, 85], lean: 2, arm: { rel: [0, 43] }, leg: { to: [108, 148] }, leg2: { to: [100, 148] } },
    b: { hip: [92, 113], lean: 6, arm: { rel: [0, 43] }, leg: { to: [108, 148] }, leg2: { to: [60, 146] } },
    say: ["Step back and lower", "Push through your front heel"], hot: ["thigh", "hip"], held: "dbSide",
  },
  "side-lying-raise": {
    a: { hip: [100, 134], lean: -90, arm: { pts: [[74, 126], [95, 129]] }, arm2: { pts: [[42, 147], [26, 141]] }, leg: { ang: [90, 90] }, leg2: { pts: [[131, 141], [155, 147]] } },
    b: { hip: [100, 134], lean: -90, arm: { pts: [[74, 126], [95, 129]] }, arm2: { pts: [[42, 147], [26, 141]] }, leg: { ang: [126, 126] }, leg2: { pts: [[131, 141], [155, 147]] } },
    say: ["Lift the top leg", "Lower slowly"], hot: ["hip"],
  },

  "chest-press": {
    a: seated({ rel: [16, 8] }), b: seated({ rel: [43, 4] }),
    say: ["Press the handles away", "Come back slowly"], hot: ["shoulder", "upperArm"], lever: [104, 8], props: seatedBack,
  },
  "db-bench-press": {
    a: { hip: [110, 106], lean: -90, arm: { rel: [12, -10] }, leg: { to: [140, 148] } },
    b: { hip: [110, 106], lean: -90, arm: { rel: [2, -43] }, leg: { to: [140, 148] } },
    say: ["Press up", "Lower slowly"], hot: ["shoulder", "upperArm"], held: "dbEnd", props: flatBench,
  },
  "db-incline-press": {
    a: { hip: [112, 112], lean: -52, arm: { rel: [14, -10] }, leg: { to: [146, 148] } },
    b: { hip: [112, 112], lean: -52, arm: { rel: [6, -43] }, leg: { to: [146, 148] } },
    say: ["Press up over your collarbones", "Lower slowly"], hot: ["shoulder", "upperArm"], held: "dbEnd",
    props: [[102, 124, 128, 124, 8], [102, 120, 62, 89, 8], [104, 128, 104, 150, 5]],
  },
  "db-floor-press": {
    a: onBack({ rel: [15, -20] }), b: onBack({ rel: [2, -43] }),
    say: ["Press up", "Lower until your arms touch down"], hot: ["shoulder", "upperArm"], held: "dbEnd",
  },
  "incline-push-up": {
    a: { hip: [108, 105], lean: 48, arm: { to: [154, 112] }, leg: { to: [60, 148] } },
    b: { hip: [115, 116], lean: 60, arm: { to: [154, 112] }, leg: { to: [60, 148] } },
    say: ["Lower your chest to the bench", "Push away"], hot: ["shoulder", "upperArm"],
    props: [[140, 119, 190, 119, 10], [150, 123, 150, 150, 5], [180, 123, 180, 150, 5]],
  },
  "db-shoulder-press": {
    a: pressUp({ rel: [12, -8] }), b: pressUp({ rel: [3, -43] }),
    say: ["Press up", "Lower to ear level"], hot: ["shoulder", "upperArm"], held: "dbEnd", props: uprightBench,
  },
  "shoulder-press-machine": {
    a: pressUp({ rel: [14, -6] }), b: pressUp({ rel: [8, -42] }),
    say: ["Press the handles up", "Lower slowly"], hot: ["shoulder", "upperArm"], lever: [164, 60],
    props: [...uprightBench, [164, 60, 164, 150, 6]],
  },
  "db-standing-press": {
    a: { hip: stand, lean: 0, arm: { rel: [12, -4] }, leg: feet }, b: { hip: stand, lean: 0, arm: { rel: [3, -43] }, leg: feet },
    say: ["Press straight up", "Lower slowly"], hot: ["shoulder", "upperArm"], held: "dbSide",
  },
  "db-lateral-raise": {
    view: "front",
    a: { hip: [110, 84.8], lean: 0, arm: { ang: [8, 14] }, ...frontLegs }, b: { hip: [110, 84.8], lean: 0, arm: { ang: [84, 92] }, ...frontLegs },
    say: ["Lift out to shoulder height", "Lower slowly"], hot: ["shoulder"], held: "dbEnd",
  },

  "cable-row": {
    a: { hip: [78, 116], lean: 10, arm: { to: [128, 90] }, leg: { to: [137, 116] } },
    b: { hip: [78, 116], lean: -4, arm: { to: [90, 98] }, leg: { to: [137, 116] } },
    say: ["Pull to your belly button", "Reach forward slowly"], hot: ["upperArm", "torso"], cable: [206, 92], held: "bar",
    props: [[56, 128, 112, 128, 8], [70, 132, 70, 150, 5], [142, 100, 142, 132, 6], [206, 20, 206, 150, 6]],
  },
  "lat-pulldown": {
    a: { hip: [100, 112], lean: -6, arm: { to: [112, 26] }, leg: { to: [130, 148] } },
    b: { hip: [100, 112], lean: -14, arm: { to: [108, 66] }, leg: { to: [130, 148] } },
    say: ["Pull your elbows down", "Let the bar rise slowly"], hot: ["upperArm", "torso"], cable: [114, -12], held: "bar",
    props: [[84, 123, 116, 123, 8], [98, 127, 98, 150, 5], [126, 104, 138, 104, 8], [170, -12, 170, 150, 6], [114, -12, 170, -12, 5]],
  },
  "db-row": {
    a: { hip: [84, 90], lean: 80, arm: { to: [127, 124] }, arm2: { to: [138, 120] }, leg: { to: [74, 148] }, leg2: { pts: [[88, 119], [58, 119]] } },
    b: { hip: [84, 90], lean: 80, arm: { to: [108, 94] }, arm2: { to: [138, 120] }, leg: { to: [74, 148] }, leg2: { pts: [[88, 119], [58, 119]] } },
    say: ["Pull your elbow to your hip", "Lower slowly"], hot: ["upperArm", "torso"], held: "dbSide", oneWeight: true,
    props: [[54, 127, 154, 127, 8], [64, 131, 64, 150, 5], [146, 131, 146, 150, 5]],
  },
  "db-bent-row": {
    a: { hip: [82, 92], lean: 66, arm: { rel: [0, 43] }, leg: feet }, b: { hip: [82, 92], lean: 66, arm: { rel: [-18, 14] }, leg: feet },
    say: ["Pull your elbows back", "Lower slowly"], hot: ["upperArm", "torso"], held: "dbSide",
  },
  "db-pullover": {
    a: onBack({ rel: [3, -43] }), b: onBack({ rel: [-40, -14] }),
    say: ["Reach back over your head", "Pull it over your chest"], hot: ["torso", "upperArm"], held: "dbUp", oneWeight: true,
  },
  "face-pull": {
    a: { hip: [84, 86], lean: -3, arm: { to: [124, 34] }, leg: { to: [94, 148] }, leg2: { to: [74, 148] } },
    b: { hip: [84, 86], lean: -5, arm: { to: [100, 24] }, leg: { to: [94, 148] }, leg2: { to: [74, 148] } },
    say: ["Pull toward your forehead", "Reach forward slowly"], hot: ["shoulder", "upperArm"], cable: [202, 28], elbow: 1, held: "bar",
    props: [[202, -8, 202, 150, 6]],
  },
  "db-rear-fly": {
    view: "front", torso: 26,
    a: { hip: [110, 86], lean: 0, arm: { ang: [4, 4] }, ...frontLegs }, b: { hip: [110, 86], lean: 0, arm: { ang: [80, 90] }, ...frontLegs },
    say: ["Open your arms like wings", "Lower slowly"], hot: ["shoulder"], held: "dbEnd",
  },

  "db-curl": {
    a: { hip: stand, lean: 0, arm: { ang: [2, 8] }, leg: feet }, b: { hip: stand, lean: 0, arm: { ang: [6, 142] }, leg: feet },
    say: ["Curl up, elbows still", "Lower slowly"], hot: ["upperArm"], held: "dbEnd",
  },
  "db-hammer-curl": {
    a: { hip: stand, lean: 0, arm: { ang: [2, 8] }, leg: feet }, b: { hip: stand, lean: 0, arm: { ang: [6, 138] }, leg: feet },
    say: ["Curl up, thumbs on top", "Lower slowly"], hot: ["upperArm", "foreArm"], held: "dbSide",
  },
  "triceps-pushdown": {
    a: { hip: [92, 84.6], lean: 8, arm: { ang: [-4, 112] }, leg: { to: [92, 148] } }, b: { hip: [92, 84.6], lean: 8, arm: { ang: [-4, 6] }, leg: { to: [92, 148] } },
    say: ["Push down until arms are straight", "Let it rise slowly"], hot: ["upperArm"], cable: [126, -10], held: "bar",
    props: [[160, -10, 160, 150, 6], [126, -10, 160, -10, 5]],
  },
  "db-overhead-triceps": {
    a: { hip: stand, lean: 0, arm: { ang: [172, 292] }, leg: feet }, b: { hip: stand, lean: 0, arm: { ang: [176, 184] }, leg: feet },
    say: ["Straighten your arms", "Lower behind your head"], hot: ["upperArm"], held: "dbUp", oneWeight: true,
  },

  "ab-crunch-machine": {
    a: { hip: [82, 110], lean: -6, arm: { rel: [16, -10] }, leg: { to: [112, 148] } },
    b: { hip: [82, 110], lean: 38, arm: { rel: [18, 2] }, leg: { to: [112, 148] } },
    say: ["Curl your ribs to your hips", "Come back up slowly"], hot: ["torso"], lever: [58, 26], props: seatedBack,
  },
  "cable-crunch": {
    a: { hip: [84, 112], lean: 10, arm: { rel: [16, -12] }, leg: { pts: [[86, 146], [54, 147]] } },
    b: { hip: [82, 112], lean: 72, head: 105, arm: { rel: [18, 2] }, leg: { pts: [[86, 146], [54, 147]] } },
    say: ["Curl your elbows to your thighs", "Rise slowly"], hot: ["torso"], cable: [150, -12], held: "bar",
    props: [[190, -12, 190, 150, 6], [150, -12, 190, -12, 5]],
  },
  "db-crunch": {
    a: { hip: [104, 143], lean: -90, arm: { rel: [18, -12] }, leg: lyingFeet },
    b: { hip: [104, 143], lean: -66, head: -42, arm: { rel: [20, -6] }, leg: lyingFeet },
    say: ["Lift your shoulder blades", "Lower slowly"], hot: ["torso"], held: "dbEnd", oneWeight: true,
  },
  "cable-woodchop": {
    view: "front",
    a: { hip: [110, 84.8], lean: 3, arm: { to: [136, 24] }, arm2: { to: [138, 24] }, ...frontLegs },
    b: { hip: [110, 84.8], lean: -4, arm: { to: [90, 82] }, arm2: { to: [92, 80] }, ...frontLegs },
    say: ["Pull down across your body", "Return slowly"], hot: ["torso"], cable: [196, 4], held: "bar", oneWeight: true,
    props: [[196, -10, 196, 150, 6]],
  },
  "pallof-press": {
    a: { hip: stand, lean: 0, arm: { rel: [14, 12] }, leg: feet },
    b: { hip: stand, lean: 0, arm: { rel: [43, 8] }, leg: feet },
    say: ["Press straight out, don't turn", "Back to your chest"], hot: ["torso"], cable: [124, 54], held: "bar", oneWeight: true, hold: 1.4,
    props: [[124, -6, 124, 150, 6]],
  },
  "db-russian-twist": {
    view: "front",
    a: { hip: [110, 136], lean: -4, arm: { to: [84, 116] }, arm2: { to: [88, 118] }, leg: { pts: [[95, 116], [99, 147]] }, leg2: { pts: [[125, 116], [121, 147]] } },
    b: { hip: [110, 136], lean: 4, arm: { to: [132, 118] }, arm2: { to: [136, 116] }, leg: { pts: [[95, 116], [99, 147]] }, leg2: { pts: [[125, 116], [121, 147]] } },
    say: ["Turn to one side", "Turn to the other side"], hot: ["torso"], held: "dbSide", oneWeight: true,
  },

  "dead-bug": {
    a: { hip: [104, 141], lean: -90, arm: { ang: [180, 180] }, arm2: { rel: [4, -43] }, leg: { ang: [180, 90] }, leg2: { ang: [176, 90] } },
    b: { hip: [104, 141], lean: -90, arm: { ang: [258, 258] }, arm2: { rel: [4, -43] }, leg: { ang: [180, 90] }, leg2: { ang: [98, 94] } },
    say: ["Reach opposite arm and leg away", "Return, then switch"], hot: ["torso"],
  },
  "bird-dog": {
    a: { hip: [88, 114], lean: 80, arm: { ang: [2, 2] }, arm2: { rel: [4, 42] }, leg: { ang: [0, -90] }, leg2: { ang: [0, -90] } },
    b: { hip: [88, 114], lean: 80, arm: { ang: [95, 95] }, arm2: { rel: [4, 42] }, leg: { ang: [0, -90] }, leg2: { ang: [-92, -92] } },
    say: ["Reach opposite arm and leg long", "Return, then switch"], hot: ["torso", "hip"], hold: 1.6,
  },
  "side-plank": {
    a: { hip: [106, 142], lean: -62, arm: { pts: [[86, 116], [102, 131]] }, arm2: { pts: [[66, 145], [86, 147]] }, leg: { to: [169, 146] } },
    b: { hip: [106, 126], lean: -73, arm: { pts: [[86, 100], [103, 114]] }, arm2: { pts: [[66, 145], [86, 147]] }, leg: { to: [169, 146] } },
    say: ["Lift your hips and hold", "Lower gently"], hot: ["torso"], hold: 3,
  },
  plank: {
    a: { hip: [98, 140], lean: 60, head: 80, arm: { pts: [[138, 146], [158, 147]] }, leg: { to: [36, 146] } },
    b: { hip: [98, 125], lean: 73, head: 80, arm: { pts: [[138, 146], [158, 147]] }, leg: { to: [36, 146] } },
    say: ["Lift into one straight line and hold", "Lower gently"], hot: ["torso"], hold: 3,
  },
  "suitcase-carry": {
    a: { hip: [100, 87], lean: 0, arm: { rel: [0, 43] }, arm2: { rel: [6, 40] }, leg: { to: [82, 148] }, leg2: { to: [118, 148] } },
    b: { hip: [100, 87], lean: 0, arm: { rel: [0, 43] }, arm2: { rel: [-4, 40] }, leg: { to: [118, 148] }, leg2: { to: [82, 148] } },
    say: ["Walk tall and slow", "Shoulders level, no leaning"], hot: ["torso"], held: "dbSide", oneWeight: true, walk: true,
  },
};
