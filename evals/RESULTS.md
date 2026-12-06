# Evaluation results

Model: `gemini-flash-latest` · 41 test orders · run 2026-12-06 18:25 UTC

| Metric | Result | What it means |
|---|---|---|
| Item precision | **100.0%** | Of the items the agent put on the bill, how many the customer actually asked for (107/107) |
| Item recall | **100.0%** | Of the items the customer asked for (and we stock), how many made it onto the bill (107/107) |
| Item F1 | **100.0%** | Balance of the two |
| Quantity accuracy | **100.0%** | Correct quantity and unit on matched items ("aadha kilo" → 0.5 kg, "do packet" → 2) |
| Whole order exactly right | **100.0%** | Every item and quantity right, nothing extra, and the right questions asked |
| Asks when it should | **100.0%** | Ambiguous, unknown or out-of-stock items turned into a question instead of a guess (8/8) |
| Asks when it shouldn't | **0.0%** | Clear orders that still got a question (lower is better) |
| Invented SKUs blocked by code | **0** | SKUs the model returned that were never in a catalogue search result |
| Price / GST errors | **0 by design** | Prices, GST and totals are computed in code (see `tests/`), never by the model |
| Latency p50 / p95 | **8.3s / 15.5s** | Message in → priced bill out, including every tool call |
| Avg tool calls per order | **4.6** | search_catalog / get_customer / submit_order |

## By language

| Language | Orders | Exactly right |
|---|---|---|
| Kannada / Kanglish | 9 | 9/9 (100.0%) |
| Hindi / Hinglish | 14 | 14/14 (100.0%) |
| English | 7 | 7/7 (100.0%) |
| Tamil-English | 1 | 1/1 (100.0%) |
| Telugu | 2 | 2/2 (100.0%) |
| Telugu (romanised) | 1 | 1/1 (100.0%) |
| Tamil | 1 | 1/1 (100.0%) |
| Malayalam | 1 | 1/1 (100.0%) |
| Marathi | 1 | 1/1 (100.0%) |
| Bengali | 1 | 1/1 (100.0%) |
| Gujarati | 1 | 1/1 (100.0%) |
| Punjabi | 1 | 1/1 (100.0%) |
| Odia | 1 | 1/1 (100.0%) |

## Every case

| Case | Language | Result | Got | Expected | Questions asked |
|---|---|---|---|---|---|
| kn-01 | Kanglish | ✅ | RICE-SONA-1×2, DAL-TOOR-1×1, MILK-NAND-500×4, OIL-SUN-1×1 | RICE-SONA-1×2, DAL-TOOR-1×1, MILK-NAND-500×4, OIL-SUN-1×1 | – |
| kn-02 | Kannada script | ✅ | VEG-ONION×2, VEG-TOMATO×1, CURD-NAND-500×1, JAGGERY-1×0.5 | VEG-ONION×2, VEG-TOMATO×1, CURD-NAND-500×1, JAGGERY-1×0.5 | – |
| kn-03 | Kanglish | ✅ | SUGAR-1×3, SALT-TATA-1×1, EGG-12×2 | SUGAR-1×3, SALT-TATA-1×1, EGG-12×2 | – |
| kn-04 | Kannada script | ✅ | DAL-MOONG-1×1, DAL-CHANA-1×0.5, GHEE-NAND-500×1 | DAL-MOONG-1×1, DAL-CHANA-1×0.5, GHEE-NAND-500×1 | – |
| kn-05 | Kanglish | ✅ | RICE-SONA-1×5, DAL-TOOR-1×1, OIL-SUN-1×2 | RICE-SONA-1×5, DAL-TOOR-1×1, OIL-SUN-1×2 | – |
| kn-06 | Kanglish | ✅ | COFFEE-FILTER-500×1, BUTTER-AMUL-100×2 | COFFEE-FILTER-500×1, BUTTER-AMUL-100×2 | – |
| kn-07 | Kanglish | ✅ | VEG-POTATO×5, PANEER-200×1 | VEG-POTATO×5, PANEER-200×1 | – |
| kn-08 | Kanglish | ✅ | RAVA-1×1, BREAD-MOD×1, TEA-TATA-250×1 | RAVA-1×1, BREAD-MOD×1, TEA-TATA-250×1 | – |
| hi-01 | Hinglish | ✅ | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, VEG-ONION×0.5 | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, VEG-ONION×0.5 | – |
| hi-02 | Hindi | ✅ | MILK-NAND-500×24, SUGAR-1×5, TEA-TATA-250×4, BISC-PARLEG×12 | MILK-NAND-500×24, SUGAR-1×5, TEA-TATA-250×4, BISC-PARLEG×12 | – |
| hi-03 | Hindi script | ✅ | SUGAR-1×2, SALT-TATA-1×1, VEG-TOMATO×0.25 | SUGAR-1×2, SALT-TATA-1×1, VEG-TOMATO×0.25 | – |
| hi-04 | Hinglish | ✅ | ATTA-AASH-10×1, OIL-SUN-5×1 | ATTA-AASH-10×1, OIL-SUN-5×1 | – |
| hi-05 | Hinglish | ✅ | VEG-POTATO×1.5, MILK-NAND-500×3, DET-SURF-1×1 | VEG-POTATO×1.5, MILK-NAND-500×3, DET-SURF-1×1 | – |
| hi-06 | Hinglish | ✅ | RICE-BASM-1×1, DAL-MOONG-1×0.5, BISC-PARLEG×4 | RICE-BASM-1×1, DAL-MOONG-1×0.5, BISC-PARLEG×4 | – |
| hi-07 | Hinglish | ✅ | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, BREAD-MOD×1 | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, BREAD-MOD×1 | – |
| hi-08 | Hinglish | ✅ | CURD-NAND-500×2, BUTTER-AMUL-100×1, DISH-VIM-500×1 | CURD-NAND-500×2, BUTTER-AMUL-100×1, DISH-VIM-500×1 | – |
| hi-09 | Hinglish | ✅ | SOAP-LIFE-4×1, BISC-GOOD×2 | SOAP-LIFE-4×1, BISC-GOOD×2 | – |
| hi-10 | Hinglish | ✅ | RICE-SONA-1×3, JAGGERY-1×1 | RICE-SONA-1×3, JAGGERY-1×1 | – |
| hi-11 | Hindi script | ✅ | ATTA-LOOSE-1×1, SUGAR-1×2 | ATTA-LOOSE-1×1, SUGAR-1×2 | – |
| en-01 | English | ✅ | SUGAR-1×2, OIL-GN-1×1, DAL-TOOR-1×0.5, EGG-12×1 | SUGAR-1×2, OIL-GN-1×1, DAL-TOOR-1×0.5, EGG-12×1 | – |
| en-02 | English | ✅ | MILK-NAND-500×6, CURD-NAND-500×2, GHEE-NAND-500×1 | MILK-NAND-500×6, CURD-NAND-500×2, GHEE-NAND-500×1 | – |
| en-03 | English | ✅ | COFFEE-BRU-200×1, BREAD-MOD×2, VEG-TOMATO×1 | COFFEE-BRU-200×1, BREAD-MOD×2, VEG-TOMATO×1 | – |
| en-04 | English | ✅ | SALT-TATA-1×2, RAVA-1×1 | SALT-TATA-1×2, RAVA-1×1 | – |
| en-05 | Tamil-English | ✅ | RICE-SONA-1×2, MILK-NAND-500×1, TOOTH-CLOSE-150×1 | RICE-SONA-1×2, MILK-NAND-500×1, TOOTH-CLOSE-150×1 | – |
| ask-01 | English | ✅ | CURD-NAND-500×2, BREAD-MOD×1 | CURD-NAND-500×2, BREAD-MOD×1 | How much sugar would you like (e.g. 500 g or 1 kg)? / Colgate toothpaste is currently out of stock. Would you like Closeup Red Hot Gel Toothpaste (150 g) instead? |
| ask-02 | Hinglish | ✅ | MILK-NAND-500×2 | MILK-NAND-500×2 | Dettol handwash abhi hamare paas available nahi hai. Kya aapko koi doosra item ya sabun chahiye? |
| ask-03 | Hinglish | ✅ | SUGAR-1×1 | SUGAR-1×1 | Aapko kitna atta chahiye aur kaun sa pack (loose ya Aashirvaad 5kg/10kg)? |
| ask-04 | Kanglish | ✅ | VEG-ONION×2 | VEG-ONION×2 | Yava toothpaste beku anna? Closeup Red Hot Gel ide, Colgate stock illa. |
| ask-05 | English | ✅ | OIL-SUN-1×1 | OIL-SUN-1×1 | Which dal would you like (such as Toor, Moong, or Chana Dal) and how much quantity do you need? |
| ask-06 | Hinglish | ✅ | MAGGI-4×2 | MAGGI-4×2 | Bhaiya, Colgate abhi out of stock hai. Kya iski jagah Closeup Red Hot Gel Toothpaste bhej dein? |
| ask-07 | English | ✅ | EGG-12×1 | EGG-12×1 | Sorry, we do not stock chicken. Would you like to proceed with just the eggs? |
| te-01 | Telugu | ✅ | RICE-SONA-1×2, DAL-TOOR-1×1, MILK-NAND-500×3 | RICE-SONA-1×2, DAL-TOOR-1×1, MILK-NAND-500×3 | – |
| te-02 | Telugu (romanised) | ✅ | VEG-ONION×2, EGG-12×1, JAGGERY-1×0.5 | VEG-ONION×2, EGG-12×1, JAGGERY-1×0.5 | – |
| ta-01 | Tamil | ✅ | SUGAR-1×2, OIL-GN-1×1, CURD-NAND-500×2 | SUGAR-1×2, OIL-GN-1×1, CURD-NAND-500×2 | – |
| ml-01 | Malayalam | ✅ | RICE-SONA-1×2, VEG-ONION×1, MILK-NAND-500×1 | RICE-SONA-1×2, VEG-ONION×1, MILK-NAND-500×1 | – |
| mr-01 | Marathi | ✅ | SUGAR-1×2, VEG-ONION×1, DAL-TOOR-1×0.5 | SUGAR-1×2, VEG-ONION×1, DAL-TOOR-1×0.5 | – |
| bn-01 | Bengali | ✅ | RICE-SONA-1×2, VEG-POTATO×1, EGG-12×1 | RICE-SONA-1×2, VEG-POTATO×1, EGG-12×1 | – |
| gu-01 | Gujarati | ✅ | SUGAR-1×2, OIL-GN-1×1, VEG-POTATO×1 | SUGAR-1×2, OIL-GN-1×1, VEG-POTATO×1 | – |
| pa-01 | Punjabi | ✅ | RICE-SONA-1×2, VEG-ONION×1, MILK-NAND-500×2 | RICE-SONA-1×2, VEG-ONION×1, MILK-NAND-500×2 | – |
| or-01 | Odia | ✅ | RICE-SONA-1×2, SUGAR-1×1, MILK-NAND-500×1 | RICE-SONA-1×2, SUGAR-1×1, MILK-NAND-500×1 | – |
| ask-08 | Telugu | ✅ | MILK-NAND-500×2 | MILK-NAND-500×2 | ఏ పప్పు (కంది పప్పు, పెసర పప్పు లేదా శనగ పప్పు) మరియు ఎంత పరిమాణంలో కావాలో తెలియజేయగలరా? |
