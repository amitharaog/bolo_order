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
];
