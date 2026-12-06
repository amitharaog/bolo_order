# Evaluation results

Model: `gemini-flash-lite-latest` · 30 test orders · run 2026-12-06 16:26 UTC

| Metric | Result | What it means |
|---|---|---|
| Item precision | **97.4%** | Of the items the agent put on the bill, how many the customer actually asked for (76/78) |
| Item recall | **98.7%** | Of the items the customer asked for (and we stock), how many made it onto the bill (76/77) |
| Item F1 | **98.1%** | Balance of the two |
| Quantity accuracy | **100.0%** | Correct quantity and unit on matched items ("aadha kilo" → 0.5 kg, "do packet" → 2) |
| Whole order exactly right | **90.0%** | Every item and quantity right, nothing extra, and the right questions asked |
| Asks when it should | **71.4%** | Ambiguous, unknown or out-of-stock items turned into a question instead of a guess (5/7) |
| Asks when it shouldn't | **4.3%** | Clear orders that still got a question (lower is better) |
| Invented SKUs blocked by code | **1** | SKUs the model returned that were never in a catalogue search result |
| Price / GST errors | **0 by design** | Prices, GST and totals are computed in code (see `tests/`), never by the model |
| Latency p50 / p95 | **1.7s / 2.3s** | Message in → priced bill out, including every tool call |
| Avg tool calls per order | **4.4** | search_catalog / get_customer / submit_order |

## By language

| Language | Orders | Exactly right |
|---|---|---|
| Kannada / Kanglish | 9 | 9/9 (100.0%) |
| Hindi / Hinglish | 13 | 11/13 (84.6%) |
| English | 7 | 6/7 (85.7%) |
| Tamil-English | 1 | 1/1 (100.0%) |

## Every case

| Case | Language | Result | Got | Expected | Questions asked |
|---|---|---|---|---|---|
| kn-01 | Kanglish | ✅ | RICE-SONA-1×2, DAL-TOOR-1×1, MILK-NAND-500×4, OIL-SUN-1×1 | RICE-SONA-1×2, DAL-TOOR-1×1, MILK-NAND-500×4, OIL-SUN-1×1 | – |
| kn-02 | Kannada script | ✅ | VEG-ONION×2, VEG-TOMATO×1, CURD-NAND-500×1, JAGGERY-1×0.5 | VEG-ONION×2, VEG-TOMATO×1, CURD-NAND-500×1, JAGGERY-1×0.5 | – |
| kn-03 | Kanglish | ✅ | SUGAR-1×3, SALT-TATA-1×1, EGG-12×2 | SUGAR-1×3, SALT-TATA-1×1, EGG-12×2 | – |
| kn-04 | Kannada script | ✅ | DAL-MOONG-1×1, DAL-CHANA-1×0.5, GHEE-NAND-500×1 | DAL-MOONG-1×1, DAL-CHANA-1×0.5, GHEE-NAND-500×1 | – |
| kn-05 | Kanglish | ✅ | RICE-SONA-1×5, DAL-TOOR-1×1, OIL-SUN-1×2 | RICE-SONA-1×5, DAL-TOOR-1×1, OIL-SUN-1×2 | – |
| kn-06 | Kanglish | ✅ | COFFEE-FILTER-500×1, BUTTER-AMUL-100×2 | COFFEE-FILTER-500×1, BUTTER-AMUL-100×2 | Neevu kelida 250g (kaal kg) filter coffee pudi badalu 500g packet add maadideve, sari na? |
| kn-07 | Kanglish | ✅ | VEG-POTATO×5, PANEER-200×1 | VEG-POTATO×5, PANEER-200×1 | – |
| kn-08 | Kanglish | ✅ | RAVA-1×1, BREAD-MOD×1, TEA-TATA-250×1 | RAVA-1×1, BREAD-MOD×1, TEA-TATA-250×1 | – |
| hi-01 | Hinglish | ✅ | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, VEG-ONION×0.5 | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, VEG-ONION×0.5 | – |
| hi-02 | Hindi | ❌ | MILK-NAND-500×24, SUGAR-1×5, TEA-TATA-250×4 | MILK-NAND-500×24, SUGAR-1×5, TEA-TATA-250×4, BISC-PARLEG×12 | – |
| hi-03 | Hindi script | ✅ | SUGAR-1×2, SALT-TATA-1×1, VEG-TOMATO×0.25 | SUGAR-1×2, SALT-TATA-1×1, VEG-TOMATO×0.25 | – |
| hi-04 | Hinglish | ✅ | ATTA-AASH-10×1, OIL-SUN-5×1 | ATTA-AASH-10×1, OIL-SUN-5×1 | – |
| hi-05 | Hinglish | ✅ | VEG-POTATO×1.5, MILK-NAND-500×3, DET-SURF-1×1 | VEG-POTATO×1.5, MILK-NAND-500×3, DET-SURF-1×1 | – |
| hi-06 | Hinglish | ✅ | RICE-BASM-1×1, DAL-MOONG-1×0.5, BISC-PARLEG×4 | RICE-BASM-1×1, DAL-MOONG-1×0.5, BISC-PARLEG×4 | – |
| hi-07 | Hinglish | ✅ | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, BREAD-MOD×1 | ATTA-AASH-5×1, MAGGI-4×2, EGG-12×1, BREAD-MOD×1 | – |
| hi-08 | Hinglish | ✅ | CURD-NAND-500×2, BUTTER-AMUL-100×1, DISH-VIM-500×1 | CURD-NAND-500×2, BUTTER-AMUL-100×1, DISH-VIM-500×1 | – |
| hi-09 | Hinglish | ✅ | SOAP-LIFE-4×1, BISC-GOOD×2 | SOAP-LIFE-4×1, BISC-GOOD×2 | – |
| hi-10 | Hinglish | ✅ | RICE-SONA-1×3, JAGGERY-1×1 | RICE-SONA-1×3, JAGGERY-1×1 | – |
| en-01 | English | ✅ | SUGAR-1×2, OIL-GN-1×1, DAL-TOOR-1×0.5, EGG-12×1 | SUGAR-1×2, OIL-GN-1×1, DAL-TOOR-1×0.5, EGG-12×1 | – |
| en-02 | English | ✅ | MILK-NAND-500×6, CURD-NAND-500×2, GHEE-NAND-500×1 | MILK-NAND-500×6, CURD-NAND-500×2, GHEE-NAND-500×1 | – |
| en-03 | English | ✅ | COFFEE-BRU-200×1, BREAD-MOD×2, VEG-TOMATO×1 | COFFEE-BRU-200×1, BREAD-MOD×2, VEG-TOMATO×1 | – |
| en-04 | English | ✅ | SALT-TATA-1×2, RAVA-1×1 | SALT-TATA-1×2, RAVA-1×1 | – |
| en-05 | Tamil-English | ✅ | RICE-SONA-1×2, MILK-NAND-500×1, TOOTH-CLOSE-150×1 | RICE-SONA-1×2, MILK-NAND-500×1, TOOTH-CLOSE-150×1 | – |
| ask-01 | English | ❌ | SUGAR-1×1, CURD-NAND-500×2, BREAD-MOD×1 | CURD-NAND-500×2, BREAD-MOD×1 | Colgate toothpaste is currently out of stock. Would you like Closeup Red Hot Gel Toothpaste instead? |
| ask-02 | Hinglish | ✅ | MILK-NAND-500×2 | MILK-NAND-500×2 | Dettol handwash stock mein nahi hai, kya uske badle Lifebuoy ya koi aur handwash bheju? |
| ask-03 | Hinglish | ❌ | ATTA-AASH-5×1, SUGAR-1×1 | SUGAR-1×1 | – |
| ask-04 | Kanglish | ✅ | VEG-ONION×2 | VEG-ONION×2 | Yav toothpaste beku? (Colgate matte Closeup irutte) |
| ask-05 | English | ✅ | OIL-SUN-1×1 | OIL-SUN-1×1 | Which dal would you like? We have Toor dal, Chana dal, and Moong dal. |
| ask-06 | Hinglish | ✅ | MAGGI-4×2 | MAGGI-4×2 | Colgate Strong Teeth abhi stock mein nahi hai, kya uske badle Closeup 150g bhej dein? |
| ask-07 | English | ✅ | EGG-12×1 | EGG-12×1 | We don't have chicken in stock right now. Would you like anything else? |
