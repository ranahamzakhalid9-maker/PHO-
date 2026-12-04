/**
 * Barkat Chacha's recorded voice: one line per shopping action (the owner's own recording, cut into clips,
 * never re-generated). Each line has: the clip, the expressions he shows while saying it (seconds from the
 * start), the words as text, and a loudness envelope (30 steps a second, 0-9) measured from the clip, used to
 * move him in time with his voice. The character is six pre-drawn expressions, not a rigged face, so this is a
 * voice-synced bounce, not lip-sync.
 */
import type { Pose } from "./barkat";

export type MomentKey =
  | "welcome"
  | "welcomeBack"
  | "shop"
  | "about"
  | "contact"
  | "faq"
  | "track"
  | "product1"
  | "product2"
  | "size"
  | "qtyUp"
  | "qtyDown"
  | "addFirst"
  | "addMore1"
  | "addMore2"
  | "remove"
  | "empty"
  | "cart"
  | "cartEmpty"
  | "coupon"
  | "express"
  | "standard"
  | "orderPlaced"
  | "orderThanks"
  | "orderNext"
  | "wishAdd"
  | "wishRemove"
  | "open"
  | "close"
  | "question"
  | "suggestGhee"
  | "suggestAtta"
  | "soundOn"
  | "language";

export type Moment = { src: string; poses: [number, Pose][]; ur: string; en: string; env: string };

export const ENV_FPS = 30;

export const MOMENTS: Record<MomentKey, Moment> = {
  welcome: { src: "/audio/barkat/actions/01-welcome.mp3", poses: [[0, "wave"]], ur: "Assalam-o-Alaikum janab! Pure Harvest mein khush aamdeed!", en: "Assalam-o-Alaikum! Welcome to Pure Harvest!",
    env: "68211169997995666657541045432423348963100000000000001499987832369967268512112654101532464333113211001000000000000" },
  welcomeBack: { src: "/audio/barkat/actions/02-welcomeBack.mp3", poses: [[0, "celebrate"], [1.2, "wave"]], ur: "Wah janab! Aap phir aa gaye, bari khushi hui!", en: "You're back! What a pleasure!",
    env: "122258777411231122333331100000000357951000021049979964311322100000000012996544104522144312110000000000000000" },
  shop: { src: "/audio/barkat/actions/03-shop.mp3", poses: [[0, "wave"], [1.6, "thumbs"]], ur: "Yeh rahin hamari saari cheezein janab, aaram se dekhein!", en: "Here's everything we have. Take your time!",
    env: "03448989746543886324444443442100699958630133212432132234421100000000005899758877888845113632442110210000000000000" },
  about: { src: "/audio/barkat/actions/04-about.mp3", poses: [[0, "thumbs"]], ur: "Yeh hai hamari kahani janab, khet se aapke dastarkhwan tak!", en: "This is our story, from the field to your table!",
    env: "33237999569953554454444104423556663364458992100000000000001101799720000099731000027795000155214310064312233210121001000000000000" },
  contact: { src: "/audio/barkat/actions/05-contact.mp3", poses: [[0, "thumbs"]], ur: "Koi bhi baat ho janab, hum se bila jhijhak rabta karein!", en: "Whatever you need, feel free to reach out to us!",
    env: "00004665675369559897129523423457211000000000396651149832211655888522125316841424430002321221210000000000000" },
  faq: { src: "/audio/barkat/actions/06-faq.mp3", poses: [[0, "think"], [1.4, "thumbs"]], ur: "Jo bhi sawaal ho janab, jawab yahin milega!", en: "Whatever your question, you'll find the answer here!",
    env: "21125998387720476788654664144333573100000000121135334469994531113663499643212210221100000000000" },
  track: { src: "/audio/barkat/actions/07-track.mp3", poses: [[0, "think"], [1.8, "thumbs"]], ur: "Apna order number daalein janab, abhi dekhte hain order kahan hai!", en: "Enter your order number and let's see where your order is!",
    env: "000461045531014894495676659952988676436346872100000000000047959973486400046678510047846651133222111111000000000000" },
  product1: { src: "/audio/barkat/actions/08-product1.mp3", poses: [[0, "ohno"], [0.8, "thumbs"]], ur: "Wah janab! Bohat achha intikhab kiya hai!", en: "Wonderful! Excellent choice!",
    env: "11115788984112423333443110000000000001110595336999199201217655315231444100025555322210000000000000" },
  product2: { src: "/audio/barkat/actions/09-product2.mp3", poses: [[0, "celebrate"], [1.0, "thumbs"]], ur: "Arey wah! Yeh cheez to ghar mein zaroor honi chahiye!", en: "Oh wow! Every home should have this!",
    env: "00124369952101223662000000000122259982114562100894211113445677662111232689963353333112331112221000000000000" },
  size: { src: "/audio/barkat/actions/10-size.mp3", poses: [[0, "thumbs"]], ur: "Ji janab, yeh size bhi behtareen hai!", en: "This size is a fine choice too!",
    env: "04523664256233488310000000023325899610166579865412596322275310045334699621321000000000000000" },
  qtyUp: { src: "/audio/barkat/actions/11-qtyUp.mp3", poses: [[0, "ohno"], [0.7, "celebrate"]], ur: "Ek aur? MashaAllah janab!", en: "One more? MashaAllah!",
    env: "000233440235999941000000000000000222334531126543234312212245511100000000000" },
  qtyDown: { src: "/audio/barkat/actions/12-qtyDown.mp3", poses: [[0, "think"], [1.0, "thumbs"]], ur: "Theek hai janab, jitni zaroorat ho utna hi lein!", en: "Of course, take just as much as you need!",
    env: "000011045531995123122343200000000001384004675752266243377631299720006811988765444211100000000000000" },
  addFirst: { src: "/audio/barkat/actions/13-addFirst.mp3", poses: [[0, "celebrate"]], ur: "Bismillah! Pehli cheez basket mein aa gayi janab!", en: "Bismillah! The first item is in your basket!",
    env: "001269411144322223433332100000000000000099899545551148687332299951102720377455437752654579832100000000000" },
  addMore1: { src: "/audio/barkat/actions/14-addMore1.mp3", poses: [[0, "celebrate"]], ur: "Wah ji wah! Basket mein ek aur cheez aa gayi!", en: "Wonderful! One more item in the basket!",
    env: "1422797654101221102221100000000000011156773101681036852001478510499992002553233321111000000000000" },
  addMore2: { src: "/audio/barkat/actions/15-addMore2.mp3", poses: [[0, "celebrate"], [1.0, "thumbs"]], ur: "MashaAllah! Basket bharti ja rahi hai janab!", en: "MashaAllah, your basket is filling up!",
    env: "8889987762111149875533223544454464210252353104822116772004422897645633856258345677899332100000000000" },
  remove: { src: "/audio/barkat/actions/16-remove.mp3", poses: [[0, "ohno"], [1.0, "thumbs"]], ur: "Koi baat nahi janab, basket se nikaal di!", en: "No problem, it's out of the basket!",
    env: "00013789979832576410122111211222233422111687611079110553320232210110000000000000" },
  empty: { src: "/audio/barkat/actions/17-empty.mp3", poses: [[0, "ohno"], [1.6, "wave"]], ur: "Janab, basket khaali ho gayi! Chaliye kuch pasand karte hain.", en: "Your basket is empty now. Let's find something you like!",
    env: "022257554578633110244432107331351234558689973753110000000013625620871100942956319920364211000000000000" },
  cart: { src: "/audio/barkat/actions/18-cart.mp3", poses: [[0, "thumbs"]], ur: "Yeh rahi aapki basket janab, ek nazar dekh lein!", en: "Here's your basket. Have a quick look!",
    env: "01015799766466686662002641243311065213423468431000000008930096474215991134210000000000000" },
  cartEmpty: { src: "/audio/barkat/actions/19-cartEmpty.mp3", poses: [[0, "wave"]], ur: "Basket abhi khaali hai janab, shop mein chalte hain!", en: "Your basket is empty. Let's visit the shop!",
    env: "11113344110744934511116544447993854456932000012476202641795207632100000000000000" },
  coupon: { src: "/audio/barkat/actions/20-coupon.mp3", poses: [[0, "celebrate"]], ur: "Wah janab! Discount lag gaya, paise bach gaye!", en: "Wow! Discount applied, you've saved money!",
    env: "11116424611241135445568999722211352010565531279421398886421000000025542027526861119976310000000000000" },
  express: { src: "/audio/barkat/actions/21-express.mp3", poses: [[0, "celebrate"]], ur: "Express delivery! Order jaldi pohanchega janab!", en: "Express delivery! Your order will arrive sooner!",
    env: "0002401110199810187574112100000000025782584213655287127762562682244699922100000000000" },
  standard: { src: "/audio/barkat/actions/22-standard.mp3", poses: [[0, "thumbs"]], ur: "Standard delivery, bilkul theek janab!", en: "Standard delivery, perfectly fine!",
    env: "011201543454298422733311121000000014898741003998224752213313321000000000000000" },
  orderPlaced: { src: "/audio/barkat/actions/23-orderPlaced.mp3", poses: [[0, "celebrate"]], ur: "Mubarak ho janab! Aapka order book ho gaya!", en: "Congratulations! Your order is booked!",
    env: "1234699321778777993058525633335678268874104984887728722394115962466432100000000000" },
  orderThanks: { src: "/audio/barkat/actions/24-orderThanks.mp3", poses: [[0, "wave"]], ur: "Pure Harvest par bharosa karne ka bohat shukriya janab!", en: "Thank you so much for trusting Pure Harvest!",
    env: "00025789999933223555423972210494323536311751054123321495321129510662111520354543243232200000000000000" },
  orderNext: { src: "/audio/barkat/actions/25-orderNext.mp3", poses: [[0, "thumbs"]], ur: "Hamari team jald aap se rabta karegi, order number sambhaal kar rakhein!", en: "Our team will contact you soon. Keep your order number safe!",
    env: "00112945954841357786212899992731467311275443101320131210111000010002465265466444861010432234302855001872000000000000" },
  wishAdd: { src: "/audio/barkat/actions/26-wishAdd.mp3", poses: [[0, "thumbs"]], ur: "Pasandeeda mein rakh liya janab, baad mein aaram se lijiyega!", en: "Saved to your favourites. Take your time!",
    env: "0000661147774873996886683011899964863555689332211144442245445556531274562189635210000000000000" },
  wishRemove: { src: "/audio/barkat/actions/27-wishRemove.mp3", poses: [[0, "think"]], ur: "Ji janab, pasandeeda se nikaal diya!", en: "Removed from your favourites!",
    env: "11012998434322232000004312989886397117433124531012221100000000000" },
  open: { src: "/audio/barkat/actions/28-open.mp3", poses: [[0, "wave"], [1.2, "thumbs"]], ur: "Ji janab, hukam karein! Main hisaab bhi kar dunga!", en: "Yes, how can I help? I can do the maths too!",
    env: "221249974673223233413994452110000000000000124553231123533851695366445200000000000000" },
  close: { src: "/audio/barkat/actions/29-close.mp3", poses: [[0, "wave"]], ur: "Theek hai janab, zaroorat ho to main yahin hoon!", en: "All right, I'm right here if you need me!",
    env: "000111178303311111111000000011352599711299145476676646641110000000000000" },
  question: { src: "/audio/barkat/actions/30-question.mp3", poses: [[0, "think"]], ur: "Achha sawaal hai janab, abhi batata hoon!", en: "Good question, let me tell you!",
    env: "000550000014157732278598885434522322344576775221000000000097999894463133210000000000000" },
  suggestGhee: { src: "/audio/barkat/actions/31-suggestGhee.mp3", poses: [[0, "think"], [1.2, "thumbs"]], ur: "Atta to le liya, saath mein desi ghee bhi dekh lein?", en: "You have atta, would you like to look at our desi ghee too?",
    env: "003664410565019875888466898777776532111157310586313652017321139936939981298620000000000000" },
  suggestAtta: { src: "/audio/barkat/actions/32-suggestAtta.mp3", poses: [[0, "think"], [1.2, "thumbs"]], ur: "Ghee to le liya, ab roti ke liye atta bhi ho jaye?", en: "You have ghee, how about atta for your rotis?",
    env: "011110033520697577545466642100000014224276304941375788200222227847889759984100000000000" },
  soundOn: { src: "/audio/barkat/actions/33-soundOn.mp3", poses: [[0, "celebrate"]], ur: "Lijiye janab, ab main bol sakta hoon!", en: "There we go, now I can talk!",
    env: "02433885239833743678973210000000898222576553111267951162002221000000000" },
  language: { src: "/audio/barkat/actions/34-language.mp3", poses: [[0, "thumbs"]], ur: "Ji janab, jaise aapko aasani ho!", en: "Sure, whatever is easier for you!",
    env: "641111699913962287334564420000000001169665204797877510138872143333222111100000000000" },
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
