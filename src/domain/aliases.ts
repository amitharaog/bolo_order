// Product names in Indian languages, native script and common romanisations.
// Merged into the catalogue so search finds items in any of these languages directly.
// Languages: te Telugu, ta Tamil, ml Malayalam, mr Marathi, bn Bengali, gu Gujarati, pa Punjabi, or Odia.
// (English, Hindi and Kannada names live in catalog.ts.)

export type Lang = 'te' | 'ta' | 'ml' | 'mr' | 'bn' | 'gu' | 'pa' | 'or' | 'hi' | 'kn';

type Names = Partial<Record<Lang, string[]>>;

const N = (o: Names) => o;

// Shared item names (several SKUs use the same word, e.g. both atta bags).
const ATTA = N({ te: ['గోధుమ పిండి', 'godhuma pindi'], ta: ['கோதுமை மாவு', 'gothumai maavu', 'godhumai maavu'], ml: ['ഗോതമ്പ് പൊടി', 'gothambu podi'], mr: ['गव्हाचे पीठ', 'कणिक', 'kanik', 'gavhache peeth'], bn: ['আটা', 'ata'], gu: ['ઘઉંનો લોટ', 'લોટ', 'ghau no lot', 'lot'], pa: ['ਆਟਾ', 'ata'], or: ['ଅଟା', 'ata'] });
const OIL = N({ te: ['నూనె', 'noone', 'nune'], ta: ['எண்ணெய்', 'ennai', 'ennei'], ml: ['എണ്ണ', 'enna'], mr: ['तेल', 'tel'], bn: ['তেল', 'tel'], gu: ['તેલ', 'tel'], pa: ['ਤੇਲ', 'tel'], or: ['ତେଲ', 'tela'] });
const TOOTHPASTE = N({ te: ['టూత్‌పేస్ట్', 'టూత్ పేస్ట్'], ta: ['பற்பசை', 'parpasai', 'டூத்பேஸ்ட்'], ml: ['ടൂത്ത്പേസ്റ്റ്'], mr: ['टूथपेस्ट'], bn: ['টুথপেস্ট', 'মাজন', 'majon'], gu: ['ટૂથપેસ્ટ'], pa: ['ਟੂਥਪੇਸਟ'], or: ['ଟୁଥପେଷ୍ଟ'] });
const COFFEE = N({ te: ['కాఫీ', 'kaafi'], ta: ['காபி', 'kaapi', 'kapi'], ml: ['കാപ്പി', 'kaappi'], mr: ['कॉफी'], bn: ['কফি', 'kofi'], gu: ['કોફી'], pa: ['ਕੌਫ਼ੀ', 'ਕੌਫੀ'], or: ['କଫି'] });
const BISCUIT = N({ te: ['బిస్కెట్', 'బిస్కెట్లు', 'biscuttu'], ta: ['பிஸ்கட்', 'biskattu'], ml: ['ബിസ്കറ്റ്'], mr: ['बिस्किट'], bn: ['বিস্কুট', 'biskut'], gu: ['બિસ્કિટ'], pa: ['ਬਿਸਕੁਟ'], or: ['ବିସ୍କୁଟ'] });

export const ALIASES: Record<string, Names> = {
  'ATTA-LOOSE-1': ATTA,
  'ATTA-AASH-5': ATTA,
  'ATTA-AASH-10': ATTA,
  'RICE-SONA-1': { te: ['బియ్యం', 'biyyam'], ta: ['அரிசி', 'arisi'], ml: ['അരി', 'ari'], mr: ['तांदूळ', 'tandul'], bn: ['চাল', 'chal'], gu: ['ચોખા', 'chokha'], pa: ['ਚੌਲ', 'chaul'], or: ['ଚାଉଳ', 'chaula'] },
  'RICE-BASM-1': { te: ['బాస్మతి బియ్యం', 'బాస్మతి'], ta: ['பாஸ்மதி அரிசி', 'பாஸ்மதி'], ml: ['ബസുമതി അരി', 'ബസുമതി'], mr: ['बासमती तांदूळ', 'बासमती'], bn: ['বাসমতি চাল', 'বাসমতি'], gu: ['બાસમતી ચોખા', 'બાસમતી'], pa: ['ਬਾਸਮਤੀ ਚੌਲ', 'ਬਾਸਮਤੀ'], or: ['ବାସମତୀ ଚାଉଳ'] },
  'DAL-TOOR-1': { te: ['కందిపప్పు', 'కంది పప్పు', 'kandi pappu', 'pappu'], ta: ['துவரம் பருப்பு', 'thuvaram paruppu', 'paruppu'], ml: ['തുവര പരിപ്പ്', 'thuvara parippu', 'parippu'], mr: ['तूर डाळ', 'toor dal', 'tur dal', 'डाळ'], bn: ['অড়হর ডাল', 'arhar dal', 'ডাল'], gu: ['તુવેર દાળ', 'tuver dal', 'દાળ'], pa: ['ਅਰਹਰ ਦਾਲ', 'ਦਾਲ'], or: ['ହରଡ ଡାଲି', 'harada dali', 'ଡାଲି'] },
  'DAL-MOONG-1': { te: ['పెసరపప్పు', 'పెసర పప్పు', 'pesara pappu'], ta: ['பாசிப் பருப்பு', 'பாசி பருப்பு', 'paasi paruppu'], ml: ['ചെറുപയർ പരിപ്പ്', 'cherupayar parippu'], mr: ['मूग डाळ', 'mug dal'], bn: ['মুগ ডাল', 'mug dal'], gu: ['મગની દાળ', 'mag ni dal'], pa: ['ਮੂੰਗ ਦਾਲ'], or: ['ମୁଗ ଡାଲି', 'muga dali'] },
  'DAL-CHANA-1': { te: ['శనగపప్పు', 'శనగ పప్పు', 'senaga pappu'], ta: ['கடலைப் பருப்பு', 'கடலை பருப்பு', 'kadalai paruppu'], ml: ['കടല പരിപ്പ്', 'kadala parippu'], mr: ['चणा डाळ', 'हरभरा डाळ', 'harbhara dal'], bn: ['ছোলার ডাল', 'cholar dal'], gu: ['ચણાની દાળ', 'chana ni dal'], pa: ['ਛੋਲੇ ਦੀ ਦਾਲ', 'ਚਣਾ ਦਾਲ'], or: ['ବୁଟ ଡାଲି', 'buta dali'] },
  'SUGAR-1': { te: ['చక్కెర', 'పంచదార', 'chakkera', 'panchadara'], ta: ['சர்க்கரை', 'சீனி', 'sarkarai', 'seeni'], ml: ['പഞ്ചസാര', 'panchasara'], mr: ['साखर', 'sakhar'], bn: ['চিনি', 'chini'], gu: ['ખાંડ', 'khand'], pa: ['ਖੰਡ', 'ਚੀਨੀ', 'khand'], or: ['ଚିନି', 'chini'] },
  'SALT-TATA-1': { te: ['ఉప్పు', 'uppu'], ta: ['உப்பு', 'uppu'], ml: ['ഉപ്പ്', 'uppu'], mr: ['मीठ', 'meeth'], bn: ['লবণ', 'নুন', 'lobon', 'nun'], gu: ['મીઠું', 'mithu'], pa: ['ਲੂਣ', 'loon'], or: ['ଲୁଣ', 'luna'] },
  'RAVA-1': { te: ['రవ్వ', 'ravva', 'ఉప్మా రవ్వ'], ta: ['ரவை', 'ravai'], ml: ['റവ', 'rava'], mr: ['रवा', 'rava'], bn: ['সুজি', 'suji'], gu: ['રવો', 'ravo'], pa: ['ਸੂਜੀ', 'suji'], or: ['ସୁଜି', 'suji'] },
  'JAGGERY-1': { te: ['బెల్లం', 'bellam'], ta: ['வெல்லம்', 'vellam'], ml: ['ശർക്കര', 'sharkkara', 'sharkara'], mr: ['गूळ', 'gul'], bn: ['গুড়', 'gur'], gu: ['ગોળ', 'gol'], pa: ['ਗੁੜ', 'gur'], or: ['ଗୁଡ଼', 'guda'] },
  'OIL-SUN-1': OIL,
  'OIL-SUN-5': OIL,
  'OIL-GN-1': { te: ['వేరుశనగ నూనె', 'verusenaga noone', 'palli noone'], ta: ['கடலை எண்ணெய்', 'kadalai ennai'], ml: ['നിലക്കടല എണ്ണ', 'nilakkadala enna'], mr: ['शेंगदाणा तेल', 'shengdana tel'], bn: ['বাদাম তেল', 'badam tel'], gu: ['સીંગતેલ', 'sing tel', 'singtel'], pa: ['ਮੂੰਗਫਲੀ ਤੇਲ'], or: ['ଚିନାବାଦାମ ତେଲ'] },
  'GHEE-NAND-500': { te: ['నెయ్యి', 'neyyi'], ta: ['நெய்', 'nei', 'ney'], ml: ['നെയ്യ്', 'neyy'], mr: ['तूप', 'toop'], bn: ['ঘি', 'ghee'], gu: ['ઘી', 'ghee'], pa: ['ਘਿਓ', 'ghio'], or: ['ଘିଅ', 'ghia'] },
  'MILK-NAND-500': { te: ['పాలు', 'paalu', 'palu'], ta: ['பால்', 'paal'], ml: ['പാൽ', 'paal'], mr: ['दूध', 'dudh'], bn: ['দুধ', 'dudh'], gu: ['દૂધ', 'dudh'], pa: ['ਦੁੱਧ', 'dudh'], or: ['କ୍ଷୀର', 'khira'] },
  'CURD-NAND-500': { te: ['పెరుగు', 'perugu'], ta: ['தயிர்', 'thayir', 'tayir'], ml: ['തൈര്', 'thairu'], mr: ['दही', 'dahi'], bn: ['দই', 'doi'], gu: ['દહીં', 'dahi'], pa: ['ਦਹੀਂ', 'dahi'], or: ['ଦହି', 'dahi'] },
  'PANEER-200': { te: ['పనీర్'], ta: ['பனீர்'], ml: ['പനീർ'], mr: ['पनीर'], bn: ['পনির', 'ponir'], gu: ['પનીર'], pa: ['ਪਨੀਰ'], or: ['ପନିର'] },
  'BUTTER-AMUL-100': { te: ['వెన్న', 'venna'], ta: ['வெண்ணெய்', 'vennai'], ml: ['വെണ്ണ', 'venna'], mr: ['लोणी', 'loni'], bn: ['মাখন', 'makhon'], gu: ['માખણ', 'makhan'], pa: ['ਮੱਖਣ', 'makhan'], or: ['ଲହୁଣୀ', 'lahuni'] },
  'EGG-12': { te: ['గుడ్లు', 'గుడ్డు', 'gudlu', 'guddu'], ta: ['முட்டை', 'muttai'], ml: ['മുട്ട', 'mutta'], mr: ['अंडी', 'andi'], bn: ['ডিম', 'dim'], gu: ['ઈંડા', 'inda'], pa: ['ਅੰਡੇ', 'ande'], or: ['ଅଣ୍ଡା', 'anda'] },
  'BREAD-MOD': { te: ['బ్రెడ్'], ta: ['ரொட்டி', 'பிரட்', 'rotti'], ml: ['ബ്രെഡ്', 'റൊട്ടി'], mr: ['ब्रेड', 'पाव'], bn: ['পাউরুটি', 'ব্রেড', 'pauruti'], gu: ['બ્રેડ'], pa: ['ਬ੍ਰੈੱਡ', 'ਡਬਲ ਰੋਟੀ'], or: ['ପାଉଁରୁଟି', 'ବ୍ରେଡ'] },
  'VEG-ONION': { te: ['ఉల్లిపాయ', 'ఉల్లిపాయలు', 'ullipaya', 'ullipayalu'], ta: ['வெங்காயம்', 'vengayam'], ml: ['ഉള്ളി', 'സവാള', 'ulli', 'savala'], mr: ['कांदा', 'kanda'], bn: ['পেঁয়াজ', 'peyaj', 'piyaj'], gu: ['ડુંગળી', 'dungli'], pa: ['ਪਿਆਜ਼', 'ਗੰਢੇ', 'piaz'], or: ['ପିଆଜ', 'piaja'] },
  'VEG-TOMATO': { te: ['టమాటా', 'టమాటాలు', 'tamata'], ta: ['தக்காளி', 'thakkali'], ml: ['തക്കാളി', 'thakkali'], mr: ['टोमॅटो'], bn: ['টমেটো'], gu: ['ટામેટા', 'tameta'], pa: ['ਟਮਾਟਰ'], or: ['ଟମାଟୋ', 'ବିଲାତି ବାଇଗଣ'] },
  'VEG-POTATO': { te: ['బంగాళాదుంప', 'ఆలుగడ్డ', 'bangaladumpa', 'alugadda'], ta: ['உருளைக்கிழங்கு', 'urulaikizhangu', 'urulai'], ml: ['ഉരുളക്കിഴങ്ങ്', 'urulakizhangu'], mr: ['बटाटा', 'batata'], bn: ['আলু', 'alu'], gu: ['બટાકા', 'bataka'], pa: ['ਆਲੂ', 'aloo'], or: ['ଆଳୁ', 'alu'] },
  'TEA-TATA-250': { te: ['టీ పొడి', 'tea podi'], ta: ['டீ தூள்', 'தேயிலை', 'tea thool'], ml: ['ചായപ്പൊടി', 'chayapodi'], mr: ['चहा पावडर', 'चहा', 'chaha'], bn: ['চা পাতা', 'cha pata'], gu: ['ચા', 'cha'], pa: ['ਚਾਹ ਪੱਤੀ', 'ਚਾਹ'], or: ['ଚା ପତି', 'cha pati'] },
  'COFFEE-BRU-200': COFFEE,
  'COFFEE-FILTER-500': { te: ['కాఫీ పొడి', 'coffee podi'], ta: ['காபி தூள்', 'kaapi thool'], ml: ['കാപ്പിപ്പൊടി', 'kaappipodi'], mr: ['फिल्टर कॉफी'], bn: ['ফিল্টার কফি'], gu: ['ફિલ્ટર કોફી'], pa: ['ਫਿਲਟਰ ਕੌਫੀ'], or: ['ଫିଲ୍ଟର କଫି'] },
  'MAGGI-4': { te: ['మ్యాగీ'], ta: ['மேகி', 'மேக்கி'], ml: ['മാഗി'], mr: ['मॅगी'], bn: ['ম্যাগি'], gu: ['મેગી'], pa: ['ਮੈਗੀ'], or: ['ମାଗି'] },
  'BISC-PARLEG': { ...BISCUIT, te: [...(BISCUIT.te ?? []), 'పార్లే జి'], ta: [...(BISCUIT.ta ?? []), 'பார்லே ஜி'] },
  'BISC-GOOD': { te: ['గుడ్ డే'], ta: ['குட் டே'], ml: ['ഗുഡ് ഡേ'], mr: ['गुड डे'], bn: ['গুড ডে'], gu: ['ગુડ ડે'], pa: ['ਗੁੱਡ ਡੇ'], or: ['ଗୁଡ ଡେ'] },
  'DET-SURF-1': { te: ['సర్ఫ్', 'బట్టల పొడి', 'battala podi'], ta: ['சர்ஃப்', 'சலவை தூள்'], ml: ['സർഫ്', 'സോപ്പുപൊടി'], mr: ['सर्फ', 'कपड्यांची पावडर'], bn: ['সার্ফ', 'কাপড় কাচার গুঁড়ো'], gu: ['સર્ફ', 'ધોવાનો પાવડર'], pa: ['ਸਰਫ'], or: ['ସର୍ଫ'] },
  'SOAP-LIFE-4': { te: ['సబ్బు', 'sabbu'], ta: ['சோப்பு', 'soppu'], ml: ['സോപ്പ്', 'soppu'], mr: ['साबण', 'saban'], bn: ['সাবান', 'saban'], gu: ['સાબુ', 'sabu'], pa: ['ਸਾਬਣ', 'saban'], or: ['ସାବୁନ', 'sabuna'] },
  'DISH-VIM-500': { te: ['విమ్', 'గిన్నెల సబ్బు'], ta: ['விம்', 'பாத்திரம் சோப்பு'], ml: ['വിം'], mr: ['विम', 'भांड्यांचा साबण'], bn: ['ভিম', 'বাসন মাজার সাবান'], gu: ['વિમ'], pa: ['ਵਿਮ'], or: ['ଭିମ'] },
  'TOOTH-COL-200': { ...TOOTHPASTE, te: [...(TOOTHPASTE.te ?? []), 'కోల్గేట్'], ta: [...(TOOTHPASTE.ta ?? []), 'கோல்கேட்'], ml: [...(TOOTHPASTE.ml ?? []), 'കോൾഗേറ്റ്'], mr: [...(TOOTHPASTE.mr ?? []), 'कोलगेट'], bn: [...(TOOTHPASTE.bn ?? []), 'কোলগেট'], gu: [...(TOOTHPASTE.gu ?? []), 'કોલગેટ'], pa: [...(TOOTHPASTE.pa ?? []), 'ਕੋਲਗੇਟ'], or: [...(TOOTHPASTE.or ?? []), 'କୋଲଗେଟ'] },
  'TOOTH-CLOSE-150': { ...TOOTHPASTE, te: [...(TOOTHPASTE.te ?? []), 'క్లోజప్'], ta: [...(TOOTHPASTE.ta ?? []), 'க்ளோசப்'], ml: [...(TOOTHPASTE.ml ?? []), 'ക്ലോസപ്പ്'], mr: [...(TOOTHPASTE.mr ?? []), 'क्लोजअप'], bn: [...(TOOTHPASTE.bn ?? []), 'ক্লোজআপ'], gu: [...(TOOTHPASTE.gu ?? []), 'ક્લોઝઅપ'], pa: [...(TOOTHPASTE.pa ?? []), 'ਕਲੋਜ਼ਅੱਪ'], or: [...(TOOTHPASTE.or ?? []), 'କ୍ଲୋଜଅପ'] },
};

// Detect the language of a message from its script. Devanagari is Hindi unless the
// model said Marathi. Romanised text returns undefined (reply chrome stays English).
export function scriptLang(text: string, modelLanguage = ''): Lang | undefined {
  const counts: [Lang, RegExp][] = [
    ['kn', /[ಀ-೿]/g], ['te', /[ఀ-౿]/g], ['ta', /[஀-௿]/g], ['ml', /[ഀ-ൿ]/g],
    ['hi', /[ऀ-ॿ]/g], ['bn', /[ঀ-৿]/g], ['gu', /[઀-૿]/g], ['pa', /[਀-੿]/g], ['or', /[଀-୿]/g],
  ];
  let best: Lang | undefined;
  let n = 0;
  for (const [l, re] of counts) {
    const c = (text.match(re) ?? []).length;
    if (c > n) { n = c; best = l; }
  }
  if (n < 3) return undefined;
  if (best === 'hi' && /marathi/i.test(modelLanguage)) return 'mr';
  return best;
}

// The local name to print next to the English item name on the bill.
export function localName(sku: string, lang: Lang | undefined, kannadaHindi: string[]): string | undefined {
  if (!lang) return undefined;
  if (lang === 'kn') return kannadaHindi.find((a) => /[ಀ-೿]/.test(a));
  if (lang === 'hi') return kannadaHindi.find((a) => /[ऀ-ॿ]/.test(a));
  return ALIASES[sku]?.[lang]?.[0];
}
