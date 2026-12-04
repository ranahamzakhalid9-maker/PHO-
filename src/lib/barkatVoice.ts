/**
 * Barkat Chacha's 15 recorded voice lines (the owner's own recording, cut into clips, never re-generated).
 * Each line has: the clip, the expressions he shows while saying it (seconds from the start), the words as text,
 * and a loudness envelope (30 steps a second, 0-9) measured from the clip, used to move him in time with his voice.
 * The character is six pre-drawn expressions, not a rigged face, so this is a voice-synced bounce, not lip-sync.
 */
import type { Pose } from "./barkat";

export type MomentKey =
  | "welcome" | "happy" | "idea" | "nature" | "surprise" | "wisdom" | "happiness" | "lahori"
  | "signature" | "dramatic" | "laugh" | "food" | "advice" | "encourage" | "final";

export type Moment = { src: string; poses: [number, Pose][]; ur: string; en: string; env: string };

export const ENV_FPS = 30;

export const MOMENTS: Record<MomentKey, Moment> = {
  welcome: { src: "/audio/barkat/moments/01-welcome.mp3", poses: [[0, "wave"]], ur: "Oye hoye, kya khoobsurat din hai! Bismillah!", en: "Oh my, what a beautiful day! Bismillah!",
    env: "899994488741018999972100133210121111122338531111543333454422221110101100000158111100110001112000000000000000" },
  happy: { src: "/audio/barkat/moments/02-happy.mp3", poses: [[0, "celebrate"]], ur: "Oye hoye, aaj to Chacha ka mood bara zabardast hai!", en: "Oh ho, Chacha is in a wonderful mood today!",
    env: "00000000000000032899886468669978989999995101421001210001686311552111122334454431100002966897201101111221000011110000000000000" },
  idea: { src: "/audio/barkat/moments/03-idea.mp3", poses: [[0, "think"], [1.4, "thumbs"]], ur: "Hmm... Chacha ke dimagh mein ek zabardast khayal aaya hai!", en: "Hmm... Chacha just had a brilliant idea!",
    env: "00000000000003555678899988753321111100000011100000000018500198624922753567743535574111111393294210000853101341597765433332321110000000000000" },
  nature: { src: "/audio/barkat/moments/04-nature.mp3", poses: [[0, "wave"], [1.3, "thumbs"]], ur: "Wah wah! Qudrat ki nematon ka apna hi maza hai!", en: "Wah wah! Nature's blessings have a joy of their own!",
    env: "0000000000001554999887642246666443222211211113200098337993001796554777531097424752000272006575432112111221110000000000000" },
  surprise: { src: "/audio/barkat/moments/05-surprise.mp3", poses: [[0, "ohno"], [1.6, "celebrate"]], ur: "Ho ho ho, kya baat hai, kamaal ho gaya!", en: "Ho ho ho, how wonderful, what a surprise!",
    env: "000000000000019111001999868108659200029955656655655621000287656411116787861047776543433210001652378799887432576420000000000000" },
  wisdom: { src: "/audio/barkat/moments/06-wisdom.mp3", poses: [[0, "think"], [4.4, "thumbs"], [6.1, "celebrate"]], ur: "Zindagi mein do cheezein achhi honi chahiyein: niyyat bhi, aur nashta bhi!", en: "Two things in life should be good: your intentions, and your breakfast!",
    env: "0000000000233322129999729748764565545444333332104975692022553258643102312211221110021011111000000000000000000000000121111111125782013996740000000000000000000699999963653221122468872320176422111000000000000000000110000000960003430003200002100000000000000000" },
  happiness: { src: "/audio/barkat/moments/07-happiness.mp3", poses: [[0, "celebrate"]], ur: "Haaye haaye, dil khush ho gaya!", en: "Oh, that made my heart so happy!",
    env: "000000000000000000378999783454543333321210029953447229622425521002333431000000000000" },
  lahori: { src: "/audio/barkat/moments/08-lahori.mp3", poses: [[0, "celebrate"], [2.2, "wave"]], ur: "Oye hoye, balle balle! Aaj te mauja hi mauja!", en: "Balle balle! Today is pure fun!",
    env: "000000246999997667544568222100753445866732129633234465555798621100455446545569878532147645765555442113422110000000000000000000" },
  signature: { src: "/audio/barkat/moments/09-signature.mp3", poses: [[0, "thumbs"]], ur: "Chacha ki baat hi niraali hai!", en: "There's no one quite like Chacha!",
    env: "00000000000000015630000001376684001465331003843334820599999984543211222121100000000000000000" },
  dramatic: { src: "/audio/barkat/moments/10-dramatic.mp3", poses: [[0, "ohno"], [1.2, "celebrate"]], ur: "Allah miyan, yeh to kamaal ki baat ho gayi!", en: "Good heavens, this is wonderful!",
    env: "00000000000000015322122579856553222355755854676102610005422233499741736645419998597420000000000" },
  laugh: { src: "/audio/barkat/moments/11-laugh.mp3", poses: [[0, "celebrate"]], ur: "Ha ha ha!", en: "Ha ha ha!",
    env: "000000000096100000199000481002500032001210010000000000" },
  food: { src: "/audio/barkat/moments/12-food.mp3", poses: [[0, "celebrate"], [1.2, "thumbs"]], ur: "Wah bhai wah! Khane ki khushboo ho to dil khud hi khush ho jata hai!", en: "Wah! The aroma of good food makes the heart happy on its own!",
    env: "0000000000000122210013337999899439877414443310000000000000000000000000000033234443233431146211139622033448149967400962277340000144297511197222152121100022110000000000000" },
  advice: { src: "/audio/barkat/moments/13-advice.mp3", poses: [[0, "think"], [1.7, "thumbs"]], ur: "Sabr bhi rakho, muskurahat bhi rakho.", en: "Keep your patience, and keep your smile.",
    env: "00000000000002211187348422441310002169999962333311002433332554322121001001000000000000000" },
  encourage: { src: "/audio/barkat/moments/14-encourage.mp3", poses: [[0, "thumbs"]], ur: "Shabash! Khushiyan baant'te raho.", en: "Well done! Keep spreading happiness.",
    env: "000000000000000111225332100034589999865224210000067222259998434754311004222128631000000000000" },
  final: { src: "/audio/barkat/moments/15-final.mp3", poses: [[0, "wave"]], ur: "Bas ji, jahan khuloos ho, wahan barkat hi barkat!", en: "Where there is sincerity, there is barkat!",
    env: "000000000000010024441100011137643321155222787200001223598782111177997321145324556211111864200196110794198510473000000000" },
};

/** loudness 0..1 at a point of the clip */
export function loudness(m: Moment, t: number): number {
  const i = Math.floor(t * ENV_FPS);
  return i >= 0 && i < m.env.length ? Number(m.env[i]) / 9 : 0;
}

/** the expression for a point of the clip */
export function poseAt(m: Moment, t: number): Pose {
  let p = m.poses[0][1];
  for (const [at, pose] of m.poses) if (t >= at) p = pose;
  return p;
}
