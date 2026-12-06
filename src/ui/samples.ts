export interface Sample {
  label: string;
  lang: string;
  customerId?: string;
  text: string;
}

export const SAMPLES: Sample[] = [
  {
    label: 'Lakshmamma · Kanglish',
    lang: 'Kannada (romanised)',
    customerId: 'C001',
    text: 'Namaskara anna, eradu kg akki, ondu kg togari bele, naalku packet haalu mattu ondu litre enne kalsi. Sanje aaru gante olage beku.',
  },
  {
    label: 'Rahul · Hinglish',
    lang: 'Hinglish',
    customerId: 'C002',
    text: 'Bhaiya paanch kilo wala atta ek bag, do packet maggi, ek dozen ande aur aadha kilo pyaaz bhej do please. Jaldi chahiye.',
  },
  {
    label: 'Imran · "the usual"',
    lang: 'Hindi',
    customerId: 'C004',
    text: 'Imran bol raha hoon chai wale. Wahi jo pichli baar liya tha woh bhej do, bas is baar doodh 24 packet chahiye.',
  },
  {
    label: 'Meenakshi · needs a question',
    lang: 'English',
    customerId: 'C003',
    text: 'Hi, please send some sugar, 2 curd packets, one Colgate toothpaste and a bread. Thanks!',
  },
  {
    label: 'Walk-in · ಕನ್ನಡ',
    lang: 'Kannada script',
    text: 'ಅಣ್ಣ, ಎರಡು ಕೆಜಿ ಈರುಳ್ಳಿ, ಒಂದು ಕೆಜಿ ಟೊಮೆಟೊ, ಒಂದು ಪ್ಯಾಕೆಟ್ ಮೊಸರು ಮತ್ತು ಅರ್ಧ ಕೆಜಿ ಬೆಲ್ಲ ಕಳಿಸಿ',
  },
  {
    label: 'Telugu · తెలుగు',
    lang: 'Telugu',
    text: 'అన్నా, రెండు కిలోల బియ్యం, ఒక కిలో కందిపప్పు, మూడు ప్యాకెట్ల పాలు పంపండి',
  },
  {
    label: 'Tamil · தமிழ்',
    lang: 'Tamil',
    text: 'அண்ணா, இரண்டு கிலோ சர்க்கரை, ஒரு லிட்டர் கடலை எண்ணெய், இரண்டு பாக்கெட் தயிர் அனுப்புங்க',
  },
  {
    label: 'Bengali · বাংলা',
    lang: 'Bengali',
    text: 'দাদা, দুই কেজি চাল, এক কেজি আলু আর এক ডজন ডিম পাঠিয়ে দিন',
  },
  {
    label: 'Marathi · मराठी',
    lang: 'Marathi',
    text: 'दादा, दोन किलो साखर, एक किलो कांदा आणि अर्धा किलो तूर डाळ पाठवा',
  },
];
