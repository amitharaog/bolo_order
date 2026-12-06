import { bySku } from '../domain/catalog.js';
import { Lang, localName } from '../domain/aliases.js';
import { Invoice, qtyLabel, rupees } from '../domain/invoice.js';

// Fixed reply text per language. Built in code, so wording and figures never depend on the model.
type Chrome = { total: string; inclGst: string; q1: string; qn: string; confirm: string; out: string; only: string };
const EN: Chrome = { total: 'Total', inclGst: '(incl. GST)', q1: 'One question:', qn: 'A few questions:', confirm: 'Reply *OK* to confirm. Pay {amount} by UPI to *{upi}* or cash on delivery.', out: 'out of stock', only: 'only {n} available' };
const CHROME: Partial<Record<Lang, Chrome>> = {
  kn: { total: 'ಒಟ್ಟು', inclGst: '(GST ಸೇರಿ)', q1: 'ಒಂದು ಪ್ರಶ್ನೆ:', qn: 'ಕೆಲವು ಪ್ರಶ್ನೆಗಳು:', confirm: 'ಖಚಿತಪಡಿಸಲು *OK* ಎಂದು ಉತ್ತರಿಸಿ. {amount} ಅನ್ನು UPI ಮೂಲಕ *{upi}* ಗೆ ಅಥವಾ ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ ನಗದು ಪಾವತಿಸಿ.', out: 'ಸ್ಟಾಕ್ ಇಲ್ಲ', only: '{n} ಮಾತ್ರ ಲಭ್ಯ' },
  hi: { total: 'कुल', inclGst: '(GST सहित)', q1: 'एक सवाल:', qn: 'कुछ सवाल:', confirm: 'कन्फ़र्म करने के लिए *OK* लिखें। {amount} UPI से *{upi}* पर या डिलीवरी पर कैश में दें।', out: 'स्टॉक में नहीं', only: 'सिर्फ़ {n} उपलब्ध' },
  mr: { total: 'एकूण', inclGst: '(GST सह)', q1: 'एक प्रश्न:', qn: 'काही प्रश्न:', confirm: 'खात्री करण्यासाठी *OK* असे उत्तर द्या. {amount} UPI ने *{upi}* वर किंवा डिलिव्हरीच्या वेळी रोख द्या.', out: 'स्टॉक नाही', only: 'फक्त {n} उपलब्ध' },
  te: { total: 'మొత్తం', inclGst: '(GST తో సహా)', q1: 'ఒక ప్రశ్న:', qn: 'కొన్ని ప్రశ్నలు:', confirm: 'నిర్ధారించడానికి *OK* అని రిప్లై ఇవ్వండి. {amount} ను UPI ద్వారా *{upi}* కి లేదా డెలివరీ సమయంలో నగదుగా చెల్లించండి.', out: 'స్టాక్ లేదు', only: '{n} మాత్రమే ఉన్నాయి' },
  ta: { total: 'மொத்தம்', inclGst: '(GST உட்பட)', q1: 'ஒரு கேள்வி:', qn: 'சில கேள்விகள்:', confirm: 'உறுதிசெய்ய *OK* என பதில் அனுப்புங்கள். {amount} ஐ UPI மூலம் *{upi}* க்கு அல்லது டெலிவரியின் போது பணமாக செலுத்துங்கள்.', out: 'ஸ்டாக் இல்லை', only: '{n} மட்டுமே உள்ளது' },
  ml: { total: 'ആകെ', inclGst: '(GST ഉൾപ്പെടെ)', q1: 'ഒരു ചോദ്യം:', qn: 'ചില ചോദ്യങ്ങൾ:', confirm: 'ഉറപ്പിക്കാൻ *OK* എന്ന് മറുപടി നൽകുക. {amount} UPI വഴി *{upi}* ലേക്ക് അല്ലെങ്കിൽ ഡെലിവറി സമയത്ത് പണമായി നൽകുക.', out: 'സ്റ്റോക്കില്ല', only: '{n} മാത്രം ലഭ്യം' },
  bn: { total: 'মোট', inclGst: '(GST সহ)', q1: 'একটি প্রশ্ন:', qn: 'কয়েকটি প্রশ্ন:', confirm: 'নিশ্চিত করতে *OK* লিখে উত্তর দিন। {amount} UPI-তে *{upi}*-এ অথবা ডেলিভারির সময় নগদে দিন।', out: 'স্টকে নেই', only: 'শুধু {n}টি আছে' },
  gu: { total: 'કુલ', inclGst: '(GST સાથે)', q1: 'એક પ્રશ્ન:', qn: 'થોડા પ્રશ્નો:', confirm: 'કન્ફર્મ કરવા *OK* લખીને જવાબ આપો. {amount} UPI થી *{upi}* પર અથવા ડિલિવરી વખતે રોકડમાં ચૂકવો.', out: 'સ્ટોકમાં નથી', only: 'ફક્ત {n} ઉપલબ્ધ' },
  pa: { total: 'ਕੁੱਲ', inclGst: '(GST ਸਮੇਤ)', q1: 'ਇੱਕ ਸਵਾਲ:', qn: 'ਕੁਝ ਸਵਾਲ:', confirm: "ਪੱਕਾ ਕਰਨ ਲਈ *OK* ਲਿਖ ਕੇ ਜਵਾਬ ਦਿਓ। {amount} UPI ਰਾਹੀਂ *{upi}* 'ਤੇ ਜਾਂ ਡਿਲਿਵਰੀ ਵੇਲੇ ਨਕਦ ਦਿਓ।", out: 'ਸਟਾਕ ਵਿੱਚ ਨਹੀਂ', only: 'ਸਿਰਫ਼ {n} ਉਪਲਬਧ' },
  or: { total: 'ମୋଟ', inclGst: '(GST ସହିତ)', q1: 'ଗୋଟିଏ ପ୍ରଶ୍ନ:', qn: 'କିଛି ପ୍ରଶ୍ନ:', confirm: 'ନିଶ୍ଚିତ କରିବାକୁ *OK* ଲେଖି ଉତ୍ତର ଦିଅନ୍ତୁ। {amount} UPI ଦ୍ୱାରା *{upi}* କୁ କିମ୍ବା ଡେଲିଭରି ସମୟରେ ନଗଦରେ ଦିଅନ୍ତୁ।', out: 'ଷ୍ଟକରେ ନାହିଁ', only: 'କେବଳ {n} ଉପଲବ୍ଧ' },
};

// The WhatsApp reply. The model only writes the greeting and the questions; every
// item, quantity and rupee figure comes from the invoice built in code.

const MONEY = /₹|\brs\.?\s*\d|\brupee|\brupay|\bINR\b/i;

export function composeReply(o: {
  note: string;
  invoice: Invoice;
  clarifications: { heard: string; question: string }[];
  customerName?: string;
  language?: string;
  lang?: Lang;
}): { text: string; noteDropped: boolean } {
  const T = (o.lang && CHROME[o.lang]) || EN;
  const nameOf = (sku: string, name: string) => {
    const local = localName(sku, o.lang, bySku.get(sku)?.aliases ?? []);
    return local && !name.includes(local) ? `${name} · ${local}` : name;
  };
  let note = o.note.trim();
  let noteDropped = false;
  // A greeting must not carry numbers: they could contradict the bill.
  if (!note || /\d/.test(note) || MONEY.test(note) || note.length > 220) {
    noteDropped = !!note;
    note = o.customerName ? `Namaskara ${o.customerName.split(' ')[0]}! Your order is below 🙏` : 'Namaskara! Your order is below 🙏';
  }

  const out: string[] = [note, ''];
  const ok = o.invoice.lines.filter((l) => l.stockOk);
  if (ok.length) {
    out.push(`*${o.invoice.store.name}*  ·  Bill ${o.invoice.number}`);
    for (const l of ok) out.push(`• ${nameOf(l.sku, l.name)} (${l.size}) × ${qtyLabel(l.qty, l.unit)} = ${rupees(l.amount)}`);
    out.push(`*${T.total}: ${rupees(o.invoice.total)}* ${T.inclGst}`);
  }
  const notAvailable = o.invoice.lines.filter((l) => !l.stockOk);
  for (const l of notAvailable) out.push(`✗ ${nameOf(l.sku, l.name)}: ${l.stock === 0 ? T.out : T.only.replace('{n}', String(l.stock))}`);

  const qs = o.clarifications.filter((c) => c.question && !MONEY.test(c.question));
  if (qs.length) {
    out.push('', qs.length === 1 ? T.q1 : T.qn);
    qs.forEach((c, i) => out.push(`${i + 1}. ${c.question}`));
  }
  if (ok.length) out.push('', T.confirm.replace('{amount}', rupees(o.invoice.total)).replace('{upi}', o.invoice.store.upi));
  return { text: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(), noteDropped };
}
