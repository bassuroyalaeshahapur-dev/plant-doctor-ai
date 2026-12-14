const fs = require('fs');
const path = require('path');

const remedies = {
  "Apple___Apple_scab": {
    "crop": "Apple",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Apple Scab",
      "symptoms": "Olive-green to dark brown velvety spots on upper leaf surfaces and scabby lesions on fruits.",
      "mild_treatment": "Spray neem oil emulsion (5ml neem oil + 1ml liquid soap per liter of water) or potassium bicarbonate (3g/L) every 7-10 days. Prune overcrowded twigs to enhance air circulation.",
      "severe_treatment": "Apply Mancozeb 75% WP @ 2.5g/L or Captan 50% WP @ 2g/L. Alternatively spray Difenoconazole 25% EC @ 0.5ml/L during active spore release."
    },
    "kn": {
      "disease_name": "ಸೇಬು ಸ್ಕ್ಯಾಬ್ ಶಿಲೀಂಧ್ರ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲ್ಮೈಯಲ್ಲಿ ಆಲಿವ್-ಹಸಿರು ಅಥವಾ ಕಂದು ಬಣ್ಣದ ವೆಲ್ವೆಟ್ ಕಲೆಗಳು ಮತ್ತು ಹಣ್ಣುಗಳ ಮೇಲೆ ಬಿರುಕು ಬಿಟ್ಟ ಚರ್ಮದ ಕಲೆಗಳು ಕಂಡುಬರುತ್ತವೆ.",
      "mild_treatment": "ಬೇವಿನ ಎಣ್ಣೆ ದ್ರಾವಣ (5 ಮಿಲಿ ಬೇವಿನ ಎಣ್ಣೆ + 1 ಮಿಲಿ ದ್ರವ ಸಾಬೂನು ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ) ಅಥವಾ ಪೊಟ್ಯಾಸಿಯಮ್ ಬೈಕಾರ್ಬನೇಟ್ (3 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ. ಗಾಳಿಯಾಡಲು ಒಣ ರೆಂಬೆಗಳನ್ನು ಕತ್ತರಿಸಿ.",
      "severe_treatment": "ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (2.5 ಗ್ರಾಂ/ಲೀಟರ್) ಅಥವಾ ಕ್ಯಾಪ್ಟನ್ 50% WP (2 ಗ್ರಾಂ/ಲೀಟರ್) ಅಥವಾ ಡೈಫೆನೊಕೊನಜೋಲ್ 25% EC (0.5 ಮಿಲಿ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "सेब का स्कैब रोग",
      "symptoms": "पत्तियों की ऊपरी सतह पर जैतून-हरे से गहरे भूरे मखमली धब्बे और फलों पर पपड़ीदार घाव दिखाई देते हैं।",
      "mild_treatment": "नीम तेल घोल (5 मिली नीम तेल + 1 मिली तरल साबुन प्रति लीटर पानी) या पोटेशियम बाइकार्बोनेट (3 ग्राम/लीटर) का 7-10 दिनों के अंतराल पर छिड़काव करें। छंटाई करें।",
      "severe_treatment": "मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या कैप्टन 50% WP (2 ग्राम/लीटर) का छिड़काव करें। गंभीर प्रकोप में डाइफेनोकोनाज़ोल 25% EC (0.5 मिली/लीटर) डालें।"
    }
  },
  "Apple___Black_rot": {
    "crop": "Apple",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Apple Black Rot (Frogeye Leaf Spot)",
      "symptoms": "Small purple leaf specks enlarging into 'frogeye' spots with brown centers, mummified black shriveled fruit on branches.",
      "mild_treatment": "Prune and burn infected mummified fruit, dead wood, and cankers. Spray copper hydroxide (2g/L) or neem oil (5ml/L) at bud break.",
      "severe_treatment": "Spray Captan 50% WP @ 2.5g/L or Thiophanate-methyl 70% WP @ 1g/L at bloom and petal fall intervals."
    },
    "kn": {
      "disease_name": "ಸೇಬು ಕಪ್ಪು ಕೊಳೆ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪುಕಂದು ಬಣ್ಣದ ವೃತ್ತಾಕಾರದ ಕಲೆಗಳು ಮತ್ತು ಹಣ್ಣುಗಳು ಕಪ್ಪಾಗಿ ಒಣಗಿ ಕೊಳೆಯುತ್ತವೆ.",
      "mild_treatment": "ರೋಗಪೀಡಿತ ಕೊಳೆತ ಹಣ್ಣುಗಳನ್ನು ಮತ್ತು ಒಣ ಕೊಂಬೆಗಳನ್ನು ಕತ್ತರಿಸಿ ನಾಶಪಡಿಸಿ. ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ (2 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಕ್ಯಾಪ್ಟನ್ 50% WP (2.5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಥಿಯೋಫನೇಟ್-ಮೀಥೈಲ್ 70% WP (1 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "सेब का ब्लैक रॉट (काला सड़न)",
      "symptoms": "पत्तियों पर मेंढक की आंख जैसे भूरे छल्लेदार धब्बे बनते हैं और फल काले होकर सूख जाते हैं।",
      "mild_treatment": "सड़े हुए फलों और सूखी टहनियों को काटकर नष्ट करें। कली खिलने के समय कॉपर हाइड्रॉक्साइड (2 ग्राम/लीटर) का छिड़काव करें।",
      "severe_treatment": "कैप्टन 50% WP (2.5 ग्राम/लीटर) या थायोफेनेट-मिथाइल 70% WP (1 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Apple___Cedar_apple_rust": {
    "crop": "Apple",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Cedar Apple Rust",
      "symptoms": "Bright yellow-orange or reddish spots on upper leaf surfaces; tube-like fungal aecia forming beneath leaves.",
      "mild_treatment": "Remove nearby eastern red cedar or juniper hosts within 500m. Spray wettable sulfur (3g/L) at tight cluster stage.",
      "severe_treatment": "Apply Myclobutanil 10% WP @ 1g/L or Mancozeb 75% WP @ 2.5g/L immediately upon observing orange leaf spots."
    },
    "kn": {
      "disease_name": "ಸೇಬು ತುಕ್ಕು ರೋಗ",
      "symptoms": "ಎಲೆಯ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಪ್ರಕಾಶಮಾನವಾದ ಹಳದಿ-ಕಿತ್ತಳೆ ಬಣ್ಣದ ದುಂಡಗಿನ ಕಲೆಗಳು ಉಂಟಾಗುತ್ತವೆ.",
      "mild_treatment": "ಸಮೀಪದ ಜೂನಿಪರ್ ಮತ್ತು ಪರ್ಯಾಯ ಸಸ್ಯಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ. ಗಂಧಕದ ಪುಡಿ (3 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಮೈಕ್ಲೋಬ್ಯುಟಾನಿಲ್ 10% WP (1 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (2.5 ಗ್ರಾಂ/ಲೀ) ರೋಗ ಲಕ್ಷಣ ಕಂಡ ತಕ್ಷಣ ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "सेब का रतुआ रोग (रस्ट)",
      "symptoms": "पत्तियों की ऊपरी सतह पर चमकीले पीले-नारंगी या लाल रंग के गोल धब्बे बनते हैं।",
      "mild_treatment": "आसपास के जुनिपर होस्ट पौधों को हटाएं। घुलनशील गंधक (सल्फर 3 ग्राम/लीटर) का छिड़काव करें।",
      "severe_treatment": "माइक्लोब्यूटानिल 10% WP (1 ग्राम/लीटर) या मैंकोजेब 75% WP (2.5 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Apple___healthy": {
    "crop": "Apple",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Apple (Healthy)",
      "symptoms": "Foliage is vibrant green, firm, and spotless without lesions, discoloration, or deformities.",
      "mild_treatment": "No treatment required. Maintain balanced irrigation and regular prophylactic neem spray (3ml/L) once a month.",
      "severe_treatment": "No chemical treatment required. Ensure adequate pruning and organic mulching around the root drip-line."
    },
    "kn": {
      "disease_name": "ಸೇಬು (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಹಸಿರಾಗಿದ್ದು, ಯಾವುದೇ ಕಲೆ, ರೋಗ ಅಥವಾ ಕೀಟಗಳ ಲಕ್ಷಣಗಳಿಲ್ಲ.",
      "mild_treatment": "ಯಾವುದೇ ಚಿಕಿತ್ಸೆಯ ಅಗತ್ಯವಿಲ್ಲ. ನಿಯಮಿತ ನೀರು ಮತ್ತು ತಿಂಗಳಿಗೊಮ್ಮೆ ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಅಗತ್ಯವಿಲ್ಲ. ಸಮತೋಲಿತ ಸಾವಯವ ಗೊಬ್ಬರ ನೀಡಿ."
    },
    "hi": {
      "disease_name": "सेब (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां पूरी तरह स्वस्थ, चमकदार हरी और बिना किसी दाग-धब्बे के हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। संतुलित सिंचाई और पोषण बनाए रखें।",
      "severe_treatment": "किसी रासायनिक छिड़काव की आवश्यकता नहीं है। जैविक खाद और नियमित निगरानी जारी रखें।"
    }
  },
  "Blueberry___healthy": {
    "crop": "Blueberry",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Blueberry (Healthy)",
      "symptoms": "Vigorous dark green glossy leaves, healthy shoot growth, and complete absence of necrotic margins.",
      "mild_treatment": "No treatment required. Maintain acidic soil pH (4.5 to 5.2) and apply organic pine needle mulch.",
      "severe_treatment": "No chemical treatment required. Maintain drip irrigation and avoid water stagnation around roots."
    },
    "kn": {
      "disease_name": "ಬ್ಲೂಬೆರ್ರಿ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಗಾಢ ಹಸಿರಾಗಿದ್ದು ಯಾವುದೇ ಹಾನಿ ಅಥವಾ ರೋಗ ಲಕ್ಷಣಗಳಿಲ್ಲದೆ ಸಮೃದ್ಧವಾಗಿವೆ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಮಣ್ಣಿನ ಆಮ್ಲೀಯತೆ (pH 4.5-5.2) ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ನಿಯಮಿತ ತೇವಾಂಶ ಮತ್ತು ಸಾವಯವ ಹೊದಿಕೆ ನೀಡಿ."
    },
    "hi": {
      "disease_name": "ब्लूबेरी (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां पूरी तरह हरी, चमकदार और रोगमुक्त हैं।",
      "mild_treatment": "उपचार की आवश्यकता नहीं है। मिट्टी का पीएच (4.5 से 5.2) अम्लीय बनाए रखें।",
      "severe_treatment": "किसी दवा की जरूरत नहीं है। जलभराव से बचें और संतुलित खाद दें।"
    }
  },
  "Cherry_(including_sour)___Powdery_mildew": {
    "crop": "Cherry",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Cherry Powdery Mildew",
      "symptoms": "White to grayish powdery fungal coating on leaves and young shoots, leaf curling and distorted foliage.",
      "mild_treatment": "Spray baking soda solution (5g sodium bicarbonate + 2ml liquid soap per liter water) or neem oil (5ml/L) weekly.",
      "severe_treatment": "Apply Hexaconazole 5% EC @ 1ml/L or Myclobutanil 10% WP @ 1g/L. Repeat every 14 days if humidity persists."
    },
    "kn": {
      "disease_name": "ಚೆರ್ರಿ ಬೂದಿ ರೋಗ",
      "symptoms": "ಎಲೆಗಳು ಮತ್ತು ಚಿಗುರುಗಳ ಮೇಲೆ ಬಿಳಿ ಬೂದಿಯಂತಹ ಶಿಲೀಂಧ್ರ ಪದರ ಮತ್ತು ಎಲೆಗಳು ಸುರುಟಿಕೊಳ್ಳುತ್ತವೆ.",
      "mild_treatment": "ಅಡುಗೆ ಸೋಡಾ ದ್ರಾವಣ (5 ಗ್ರಾಂ ಸೋಡಾ + 2 ಮಿಲಿ ಸಾಬೂನು ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ) ಅಥವಾ ಬೇವಿನ ಎಣ್ಣೆ (5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಹೆಕ್ಸಾಕೊನಜೋಲ್ 5% EC (1 ಮಿಲಿ/ಲೀ) ಅಥವಾ ಮೈಕ್ಲೋಬ್ಯುಟಾನಿಲ್ (1 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "चेरी का चूर्णिल आसिता (पाउडरी मिल्ड्यू)",
      "symptoms": "पत्तियों और कोमल शाखाओं पर सफेद पाउडर जैसी परत जम जाती है और पत्तियां मुड़ने लगती हैं।",
      "mild_treatment": "बेकिंग सोडा (5 ग्राम + 2 मिली साबुन प्रति लीटर पानी) या नीम तेल (5 मिली/लीटर) का छिड़काव करें।",
      "severe_treatment": "हेक्साकोनाज़ोल 5% EC (1 मिली/लीटर) या माइक्लोब्यूटानिल 10% WP (1 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Cherry_(including_sour)___healthy": {
    "crop": "Cherry",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Cherry (Healthy)",
      "symptoms": "Uniform rich green leaves, intact leaf margins, firm foliage without spots or mildew.",
      "mild_treatment": "No treatment required. Ensure adequate sunlight, canopy aeration, and balanced potassium-nitrogen fertilization.",
      "severe_treatment": "No chemical treatment required. Maintain clean orchard sanitation and regular pest scouting."
    },
    "kn": {
      "disease_name": "ಚೆರ್ರಿ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಹಸಿರಾಗಿದ್ದು ರೋಗ ಅಥವಾ ಶಿಲೀಂಧ್ರದ ಯಾವುದೇ ಲಕ್ಷಣಗಳಿಲ್ಲ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಗಿಡಗಳಿಗೆ ಉತ್ತಮ ಸೂರ್ಯನ ಬೆಳಕು ಮತ್ತು ಸಮತೋಲಿತ ನೀರು ಒದಗಿಸಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಅಗತ್ಯವಿಲ್ಲ. ತೋಟವನ್ನು ಕಳೆಮುಕ್ತವಾಗಿಡಿ."
    },
    "hi": {
      "disease_name": "चेरी (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां पूरी तरह स्वस्थ, चमकदार और किसी भी धब्बे या फफूंद से मुक्त हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। पौधों को पर्याप्त धूप और हवा मिलने दें।",
      "severe_treatment": "किसी दवा की जरूरत नहीं है। संतुलित खाद और पानी की उचित व्यवस्था रखें।"
    }
  },
  "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": {
    "crop": "Corn (Maize)",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Corn Gray Leaf Spot",
      "symptoms": "Narrow rectangular tan to grayish lesions strictly delimited by leaf veins running parallel along the leaf blade.",
      "mild_treatment": "Incorporate resistant hybrid seeds, rotate with non-host legume crops, and spray Trichoderma viride (10g/L) bio-fungicide.",
      "severe_treatment": "Spray Azoxystrobin 18.2% + Difenoconazole 11.4% SC (Amistar Top) @ 1ml/L or Pyraclostrobin 20% WG @ 1g/L at tassel emergence."
    },
    "kn": {
      "disease_name": "ಮೆಕ್ಕೆಜೋಳ ಬೂದು ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
      "symptoms": "ಎಲೆಯ ನರಗಳ ನಡುವೆ ಉದ್ದವಾದ ಆಯತಾಕಾರದ ಬೂದು-ಕಂದು ಕಲೆಗಳು ಉಂಟಾಗುತ್ತವೆ.",
      "mild_treatment": "ರೋಗ ನಿರೋಧಕ ಬೀಜಗಳನ್ನು ಬಳಸಿ, ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ ವಿರಿಡೆ (10 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಅಜಾಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ + ಡೈಫೆನೊಕೊನಜೋಲ್ (1 ಮಿಲಿ/ಲೀಟರ್) ಅಥವಾ ಪೈರಾಕ್ಲೋಸ್ಟ್ರೋಬಿನ್ (1 ಗ್ರಾಂ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "मक्का का ग्रे लीफ स्पॉट (धूसर पत्ती धब्बा)",
      "symptoms": "पत्ती की नसों के बीच आयताकार भूरे-धूसर रंग के लंबे धब्बे बनते हैं।",
      "mild_treatment": "फसल चक्र अपनाएं, प्रतिरोधी किस्में लगाएं और ट्राइकोडर्मा विरिडी (10 ग्राम/लीटर) का छिड़काव करें।",
      "severe_treatment": "एज़ोक्सीस्ट्रोबिन + डाइफेनोकोनाज़ोल (1 मिली/लीटर) या पायराक्लोस्ट्रोबिन 20% WG (1 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Corn_(maize)___Common_rust_": {
    "crop": "Corn (Maize)",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Corn Common Rust",
      "symptoms": "Golden-brown to cinnamon-brown powdery pustules erupting across both upper and lower leaf surfaces.",
      "mild_treatment": "Dust agricultural sulfur @ 20-25 kg/ha or spray liquid sulfur 80% WDG @ 3g/L. Avoid overhead sprinkler irrigation.",
      "severe_treatment": "Apply Mancozeb 75% WP @ 2.5g/L or Tebuconazole 25.9% EC @ 1ml/L when pustules first appear on lower canopy."
    },
    "kn": {
      "disease_name": "ಮೆಕ್ಕೆಜೋಳ ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ",
      "symptoms": "ಎಲೆಯ ಮೇಲ್ಭಾಗ ಮತ್ತು ಕೆಳಭಾಗದಲ್ಲಿ ದಾಲ್ಚಿನ್ನಿ ಕಂದು ಬಣ್ಣದ ಸಣ್ಣ ಬೊಕ್ಕೆಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ.",
      "mild_treatment": "ಗಂಧಕದ ಪುಡಿ ಧೂಳೀಕರಣ ಮಾಡಿ (20-25 ಕೆಜಿ/ಹೆಕ್ಟೇರ್) ಅಥವಾ ಕರಗುವ ಗಂಧಕ (3 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (2.5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಟೆಬುಕೊನಜೋಲ್ 25.9% EC (1 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "मक्का का रतुआ रोग (कॉमन रस्ट)",
      "symptoms": "पत्तियों के दोनों तरफ भूरे-नारंगी रंग के उभरे हुए पाउडर युक्त फफोले बन जाते हैं।",
      "mild_treatment": "घुलनशील सल्फर 80% WDG (3 ग्राम/लीटर) का छिड़काव करें। फव्वारा सिंचाई से बचें।",
      "severe_treatment": "मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या टेबुकोनाज़ोल 25.9% EC (1 मिली/लीटर) का छिड़काव करें।"
    }
  },
  "Corn_(maize)___Northern_Leaf_Blight": {
    "crop": "Corn (Maize)",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Corn Northern Leaf Blight",
      "symptoms": "Large cigar-shaped elliptical grayish-green to tan lesions (2.5 to 15 cm long) on leaves.",
      "mild_treatment": "Deep summer plowing to bury crop residues, rotate with non-grass crops, spray Bacillus subtilis formulation (5ml/L).",
      "severe_treatment": "Spray Propiconazole 25% EC @ 1ml/L or Chlorothalonil 75% WP @ 2g/L. Repeat in 10-14 days under cloudy humid weather."
    },
    "kn": {
      "disease_name": "ಮೆಕ್ಕೆಜೋಳ ಉತ್ತರ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಉದ್ದನೆಯ ಚುರುಟಿನ ಆಕಾರದ ಬೂದು-ಹಸಿರು ಅಥವಾ ಕಂದು ಬಣ್ಣದ ದೊಡ್ಡ ಕಲೆಗಳು ಉಂಟಾಗುತ್ತವೆ.",
      "mild_treatment": "ಹಿಂದಿನ ಬೆಳೆಯ ಅವಶೇಷಗಳನ್ನು ಆಳವಾಗಿ ಉಳುಮೆ ಮಾಡಿ ನಾಶಮಾಡಿ. ಬ್ಯಾಸಿಲಸ್ ಸಬ್ಟಿಲಿಸ್ ಜೈವಿಕ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಪ್ರೊಪಿಕೊನಜೋಲ್ 25% EC (1 ಮಿಲಿ/ಲೀಟರ್) ಅಥವಾ ಕ್ಲೋರೋಥಲೋನಿಲ್ 75% WP (2 ಗ್ರಾಂ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "मक्का का उत्तरी पत्ती झुलसा रोग",
      "symptoms": "पत्तियों पर सिगार के आकार के बड़े (2.5 से 15 सेमी) धूसर-हरे से भूरे घाव दिखाई देते हैं।",
      "mild_treatment": "गहरी जुताई करें, फसल अवशेषों को नष्ट करें और बैसिलस सबटिलिस जैव-कवकनाशी (5 मिली/लीटर) छिड़कें।",
      "severe_treatment": "प्रोपिकोनाज़ोल 25% EC (1 मिली/लीटर) या क्लोरोथैलोनिल 75% WP (2 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Corn_(maize)___healthy": {
    "crop": "Corn (Maize)",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Corn (Healthy)",
      "symptoms": "Long robust arching green leaves with clear veins and zero pustules or blight lesions.",
      "mild_treatment": "No treatment required. Maintain scheduled urea top-dressing and optimal soil drainage.",
      "severe_treatment": "No chemical treatment required. Practice crop rotation and scout for fall armyworm early."
    },
    "kn": {
      "disease_name": "ಮೆಕ್ಕೆಜೋಳ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ದೃಢವಾದ ಹಸಿರು ಎಲೆಗಳು ಯಾವುದೇ ಕಲೆಗಳು ಅಥವಾ ರೋಗಗಳಿಲ್ಲದೆ ಸಮೃದ್ಧವಾಗಿವೆ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ನಿಯಮಿತ ನೀರಾವರಿ ಮತ್ತು ಯೂರಿಯಾ ಗೊಬ್ಬರವನ್ನು ಸಕಾಲದಲ್ಲಿ ನೀಡಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ತೇವಾಂಶ ಮತ್ತು ಕಳೆ ನಿಯಂತ್ರಣ ಕಾಪಾಡಿ."
    },
    "hi": {
      "disease_name": "मक्का (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां चौड़ी, गहरी हरी और पूरी तरह रोगमुक्त हैं।",
      "mild_treatment": "किसी दवा की आवश्यकता नहीं है। समय पर यूरिया और पानी का प्रबंधन रखें।",
      "severe_treatment": "किसी रासायनिक छिड़काव की जरूरत नहीं है। कीट निगरानी जारी रखें।"
    }
  },
  "Grape___Black_rot": {
    "crop": "Grape",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Grape Black Rot",
      "symptoms": "Circular reddish-brown spots with dark borders on leaves, berry clusters shrivel into hard black wrinkled mummies.",
      "mild_treatment": "Strip and destroy all mummified grape clusters and diseased shoots. Spray copper oxychloride (2.5g/L) before flowering.",
      "severe_treatment": "Apply Mancozeb 75% WP @ 2.5g/L or Kresoxim-methyl 44.3% SC @ 0.7ml/L from pre-bloom through 4 weeks post-bloom."
    },
    "kn": {
      "disease_name": "ದ್ರಾಕ್ಷಿ ಕಪ್ಪು ಕೊಳೆ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಕಂದು ಬಣ್ಣದ ದುಂಡಗಿನ ಕಲೆಗಳು ಮತ್ತು ದ್ರಾಕ್ಷಿ ಗೊಂಚಲುಗಳು ಒಣಗಿ ಕಪ್ಪಾಗಿ ಸುಕ್ಕುಗಟ್ಟುತ್ತವೆ.",
      "mild_treatment": "ಒಣಗಿದ ಕೊಳೆತ ಗೊಂಚಲುಗಳನ್ನು ತೆಗೆದು ನಾಶಮಾಡಿ. ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ (2.5 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (2.5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಕ್ರೆಸೊಕ್ಸಿಮ್-ಮೀಥೈಲ್ (0.7 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "अंगूर का ब्लैक रॉट (काला सड़न रोग)",
      "symptoms": "पत्तियों पर लाल-भूरे गोल धब्बे बनते हैं और अंगूर के दाने काले होकर सूख जाते हैं।",
      "mild_treatment": "सड़े और सूखे अंगूर के गुच्छों को तोड़कर नष्ट करें। फूल आने से पहले कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) छिड़कें।",
      "severe_treatment": "मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या क्रेक्सोक्सिम-मिथाइल (0.7 मिली/लीटर) का छिड़काव करें।"
    }
  },
  "Grape___Esca_(Black_Measles)": {
    "crop": "Grape",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Grape Esca (Black Measles)",
      "symptoms": "Interveinal chlorosis creating 'tiger-stripe' leaf patterns, dark spots on grape berry skin with trunk wood decay.",
      "mild_treatment": "Prune during dry dormant season, seal pruning wounds with copper paste or pruning sealant, avoid water stress.",
      "severe_treatment": "No single chemical cures internal Esca trunk fungi. Spray Fosetyl-Al 80% WP @ 2g/L to stimulate defenses; cut out rotten wood."
    },
    "kn": {
      "disease_name": "ದ್ರಾಕ್ಷಿ ಎಸ್ಕ ರೋಗ (ಹುಲಿ ಪಟ್ಟೆ ರೋಗ)",
      "symptoms": "ಎಲೆಯ ನರಗಳ ನಡುವೆ ಹಳದಿ ಮತ್ತು ಕಂದು ಗೆರೆಗಳು ಮೂಡಿ 'ಹುಲಿಯ ಚರ್ಮದ ಪಟ್ಟೆ'ಯಂತೆ ಕಾಣುತ್ತವೆ.",
      "mild_treatment": "ಒಣ ಹವಾಮಾನದಲ್ಲಿ ಕತ್ತರಿಸಿ, ಕತ್ತರಿಸಿದ ಜಾಗಕ್ಕೆ ಬೋರ್ಡೋ ಪೇಸ್ಟ್ ಅಥವಾ ತಾಮ್ರದ ಲೇಪನ ಹಚ್ಚಿ.",
      "severe_treatment": "ಕಾಂಡದ ಒಳಗಿನ ರೋಗಕ್ಕೆ ಒಂದೇ ರಾಸಾಯನಿಕವಿಲ್ಲ. ಫೋಸೆಟೈಲ್-ಅಲ್ಯೂಮಿನಿಯಂ 80% WP (2 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "अंगूर का एस्का रोग (टाइगर स्ट्राइप)",
      "symptoms": "पत्तियों की नसों के बीच पीली-लाल धारियां बनती हैं जो बाघ की धारियों जैसी दिखती हैं।",
      "mild_treatment": "कटाई के बाद घावों पर बोर्डो पेस्ट लगाएं। सूखे मौसम में ही छंटाई करें।",
      "severe_treatment": "तने के आंतरिक कवक हेतु फोसेटाइल-एल्युमिनियम 80% WP (2 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": {
    "crop": "Grape",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Grape Leaf Blight (Isariopsis)",
      "symptoms": "Irregular dark brown to black spots on leaves, becoming brittle and tearing prematurely under high canopy moisture.",
      "mild_treatment": "Improve canopy aeration by canopy thinning and shoot positioning. Spray neem oil (5ml/L) or baking soda (4g/L).",
      "severe_treatment": "Apply Chlorothalonil 75% WP @ 2g/L or Carbendazim 12% + Mancozeb 63% WP (Saaf) @ 2g/L immediately."
    },
    "kn": {
      "disease_name": "ದ್ರಾಕ್ಷಿ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಕಡು ಕಂದು ಬಣ್ಣದ ಅಸಮ ಆಕಾರದ ಕಲೆಗಳು ಉಂಟಾಗಿ ಎಲೆಗಳು ಉದುರುತ್ತವೆ.",
      "mild_treatment": "ಬಳ್ಳಿಗಳನ್ನು ಸರಿಯಾಗಿ ಹಬ್ಬಿಸಿ ಗಾಳಿಯಾಡಲು ಜಾಗ ಮಾಡಿ. ಬೇವಿನ ಎಣ್ಣೆ (5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಕಾರ್ಬೆಂಡಾಜಿಮ್ + ಮ್ಯಾಂಕೋಜೆಬ್ (ಸಾಫ್ 2 ಗ್ರಾಂ/ಲೀಟರ್) ಅಥವಾ ಕ್ಲೋರೋಥಲೋನಿಲ್ (2 ಗ್ರಾಂ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "अंगूर का पत्ती झुलसा रोग (इसारियोप्सिस)",
      "symptoms": "पत्तियों पर अनियमित गहरे भूरे-काले धब्बे बनते हैं और पत्तियां समय से पहले झड़ने लगती हैं।",
      "mild_treatment": "हवादार छत्रक बनाएं, अतिरिक्त शाखाओं की छंटाई करें और नीम तेल (5 मिली/लीटर) छिड़कें।",
      "severe_treatment": "कार्बेन्डाजिम + मैंकोजेब (साफ 2 ग्राम/लीटर) या क्लोरोथैलोनिल 75% WP (2 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Grape___healthy": {
    "crop": "Grape",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Grape (Healthy)",
      "symptoms": "Broad emerald-green leaves with crisp serrated edges, lush canopy, zero fungal powder or spots.",
      "mild_treatment": "No treatment required. Continue systematic canopy training, drip irrigation, and balanced micro-nutrients.",
      "severe_treatment": "No chemical treatment required. Maintain scheduled prophylactic sulfur dusting during high humidity."
    },
    "kn": {
      "disease_name": "ದ್ರಾಕ್ಷಿ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ತಾಜಾ ಹಸಿರಾಗಿದ್ದು ಯಾವುದೇ ಕಲೆಗಳು ಅಥವಾ ಶಿಲೀಂಧ್ರವಿಲ್ಲದೆ ಆರೋಗ್ಯಕರವಾಗಿವೆ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಸಮತೋಲಿತ ನೀರು ಮತ್ತು ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳನ್ನು ನೀಡಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಅಗತ್ಯವಿಲ್ಲ. ಬಳ್ಳಿಗಳ ತರಬೇತಿ ಮತ್ತು ನಿರ್ವಹಣೆ ಮುಂದುವರಿಸಿ."
    },
    "hi": {
      "disease_name": "अंगूर (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां चमकदार हरी, कटी हुई किनारों के साथ पूरी तरह स्वस्थ हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। नियमित छंटाई और ड्रिप सिंचाई जारी रखें।",
      "severe_treatment": "किसी दवा की जरूरत नहीं है। संतुलित खाद और सूक्ष्म पोषक तत्व दें।"
    }
  },
  "Orange___Haunglongbing_(Citrus_greening)": {
    "crop": "Orange (Citrus)",
    "pathogen_type": "Viral",
    "en": {
      "disease_name": "Citrus Greening (Huanglongbing)",
      "symptoms": "Asymmetrical blotchy yellow mottle on leaves, yellow shoots, small bitter lopsided fruits that remain green at base.",
      "mild_treatment": "Uproot and burn symptomatic trees immediately to prevent grove contagion. Install yellow sticky traps (15/acre) to trap psyllids.",
      "severe_treatment": "CRITICAL: No chemical cure exists for Citrus Greening. Do NOT waste money on fungicides. Immediately isolate and destroy infected trees. Control the Asian Citrus Psyllid vector with Imidacloprid 17.8% SL @ 0.5ml/L or Thiamethoxam 25% WG @ 0.3g/L."
    },
    "kn": {
      "disease_name": "ಕಿತ್ತಳೆ ಗ್ರೀನಿಂಗ್ ರೋಗ (ಹುವಾಂಗ್‌ಲಾಂಗ್‌ಬಿಂಗ್)",
      "symptoms": "ಎಲೆಗಳಲ್ಲಿ ಅಸಮಾನ ಹಳದಿ ಕಲೆಗಳು, ಸಣ್ಣ ಗಾತ್ರದ ಕಹಿ ಮತ್ತು ಅರ್ಧ ಹಸಿರಾಗಿ ಉಳಿಯುವ ಹಣ್ಣುಗಳು.",
      "mild_treatment": "ರೋಗಪೀಡಿತ ಮರಗಳನ್ನು ತಕ್ಷಣವೇ ಬುಡಸಮೇತ ಕಿತ್ತು ಸುಟ್ಟುಹಾಕಿ. ಸೈಲಿಡ್ ಕೀಟಗಳನ್ನು ಹಿಡಿಯಲು ಹಳದಿ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ.",
      "severe_treatment": "ಎಚ್ಚರಿಕೆ: ಈ ರೋಗಕ್ಕೆ ಯಾವುದೇ ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸೆ ಇಲ್ಲ! ಶಿಲೀಂಧ್ರನಾಶಕಗಳಿಗೆ ಹಣ ವ್ಯರ್ಥ ಮಾಡಬೇಡಿ! ರೋಗಪೀಡಿತ ಮರಗಳನ್ನು ಕಿತ್ತು ನಾಶಮಾಡಿ. ರೋಗ ಹರಡುವ ಸೈಲಿಡ್ ಕೀಟ ನಿಯಂತ್ರಣಕ್ಕೆ ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ (0.5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "संतरा सिट्रस ग्रीनिंग (हुआंगलोंगबिंग)",
      "symptoms": "पत्तियों पर असममित पीले धब्बे (धब्बेदार पीलापन), फल छोटे, कड़वे और नीचे से हरे रह जाते हैं।",
      "mild_treatment": "रोगग्रस्त पेड़ों को तुरंत उखाड़कर जला दें। वेक्टर कीटों की निगरानी के लिए पीले चिपचिपे जाल लगाएं।",
      "severe_treatment": "महत्वपूर्ण चेतावनी: इस बीमारी का कोई रासायनिक इलाज नहीं है। कवकनाशी पर पैसे बर्बाद न करें! संक्रमित पौधों को तुरंत उखाड़कर नष्ट करें। वाहक साइला कीट को नियंत्रित करने के लिए इमिडाक्लोप्रिड 17.8% SL (0.5 मिली/लीटर) छिड़कें।"
    }
  },
  "Peach___Bacterial_spot": {
    "crop": "Peach",
    "pathogen_type": "Bacterial",
    "en": {
      "disease_name": "Peach Bacterial Spot",
      "symptoms": "Angular water-soaked purple-black spots on leaves dropping out to produce 'shot-hole' appearance, pitted fruit lesions.",
      "mild_treatment": "Prune during dry spells to maximize canopy aeration. Spray copper soap or copper octanoate (2ml/L) during dormancy.",
      "severe_treatment": "Apply Copper Hydroxide 53.8% DF @ 2g/L or Oxytetracycline (Mycoshield) @ 1.5g/L during petal fall and cover sprays."
    },
    "kn": {
      "disease_name": "ಪೀಚ್ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು-ನೇರಳೆ ಚುಕ್ಕೆಗಳು ಉಂಟಾಗಿ ಮಧ್ಯದ ಭಾಗ ಉದುರಿ ಗುಂಡಿನ ತೂತುಗಳಂತೆ (ಶಾಟ್-ಹೋಲ್) ಕಾಣುತ್ತವೆ.",
      "mild_treatment": "ಒಣ ವಾತಾವರಣದಲ್ಲಿ ಕತ್ತರಿಸಿ ಗಾಳಿಯಾಡಲು ಬಿಡಿ. ತಾಮ್ರದ ಸಾಬೂನು ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ತಾಮ್ರದ ಹೈಡ್ರಾಕ್ಸೈಡ್ (2 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಆಕ್ಸಿಟೆಟ್ರಾಸೈಕ್ಲಿನ್ (1.5 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "आड़ू (पीच) का जीवाणु धब्बा रोग",
      "symptoms": "पत्तियों पर कोणीय काले-बैंगनी धब्बे बनते हैं जो सूखकर गिर जाते हैं और छलनी (शॉट-होल) जैसे छेद बन जाते हैं।",
      "mild_treatment": "छंटाई करें और तांबे के साबुन के घोल (2 मिली/लीटर) का छिड़काव करें।",
      "severe_treatment": "कॉपर हाइड्रॉक्साइड 53.8% DF (2 ग्राम/लीटर) या ऑक्सीटेट्रासाइक्लिन (1.5 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Peach___healthy": {
    "crop": "Peach",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Peach (Healthy)",
      "symptoms": "Long spear-shaped vibrant green leaves with unbroken margins, free of leaf curl, spots, or gumming.",
      "mild_treatment": "No treatment required. Maintain root zone moisture and apply balanced spring orchard compost.",
      "severe_treatment": "No chemical treatment required. Apply standard dormant oil spray in winter to prevent scale insects."
    },
    "kn": {
      "disease_name": "ಪೀಚ್ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಸುರುಟಿಕೊಳ್ಳದೆ, ಯಾವುದೇ ಚುಕ್ಕೆಗಳಿಲ್ಲದೆ ನೈಸರ್ಗಿಕ ಹಸಿರಿನಿಂದ ಕೂಡಿವೆ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಸಮತೋಲಿತ ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ನೀರು ನೀಡಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಅಗತ್ಯವಿಲ್ಲ. ತೋಟದ ನೈರ್ಮಲ್ಯ ಕಾಪಾಡಿ."
    },
    "hi": {
      "disease_name": "आड़ू (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां पूरी तरह हरी, लंबी और किसी भी रोग या कीट से मुक्त हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। नियमित सिंचाई और खाद दें।",
      "severe_treatment": "किसी रासायनिक दवा की जरूरत नहीं है। स्वस्थ विकास की निगरानी रखें।"
    }
  },
  "Pepper,_bell___Bacterial_spot": {
    "crop": "Bell Pepper",
    "pathogen_type": "Bacterial",
    "en": {
      "disease_name": "Bell Pepper Bacterial Spot",
      "symptoms": "Small yellowish-green circular spots turning dark brown with greasy water-soaked margins, severe premature defoliation.",
      "mild_treatment": "Prune lower infected foliage with sterilized shears. Spray copper hydroxide (2g/L) mixed with agricultural milk solution.",
      "severe_treatment": "Spray Copper Oxychloride 50% WP @ 2.5g/L combined with Streptocycline (Streptomycin 90% + Tetracycline 10%) @ 0.5g/L at 7-day intervals."
    },
    "kn": {
      "disease_name": "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಕಲೆ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ನೀರಿನಿಂದ ಆವೃತವಾದ ಕಂದು ಬಣ್ಣದ ಚುಕ್ಕೆಗಳು ಉಂಟಾಗಿ ಎಲೆಗಳು ಹಳದಿಯಾಗಿ ಉದುರುತ್ತವೆ.",
      "mild_treatment": "ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ತೆಗೆಯಿರಿ. ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ (2 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 50% WP (2.5 ಗ್ರಾಂ/ಲೀ) ಜೊತೆಗೆ ಸ್ಟ್ರೆಪ್ಟೊಸೈಕ್ಲಿನ್ (0.5 ಗ್ರಾಂ/ಲೀ) ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "शिमला मिर्च का जीवाणु धब्बा रोग",
      "symptoms": "पत्तियों पर छोटे, तैलीय, भूरे रंग के धब्बे बनते हैं और पत्तियां तेजी से पीली होकर झड़ने लगती हैं।",
      "mild_treatment": "संक्रमित पत्तियों को छांटकर नष्ट करें। कॉपर हाइड्रॉक्साइड (2 ग्राम/लीटर) का छिड़काव करें।",
      "severe_treatment": "कॉपर ऑक्सीक्लोराइड 50% WP (2.5 ग्राम/लीटर) के साथ स्ट्रेप्टोसाइक्लिन (0.5 ग्राम/लीटर) मिलाकर 7 दिन के अंतराल पर छिड़कें।"
    }
  },
  "Pepper,_bell___healthy": {
    "crop": "Bell Pepper",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Bell Pepper (Healthy)",
      "symptoms": "Glossy deep-green leaves, firm petioles, robust branch structure, zero bacterial or viral mottling.",
      "mild_treatment": "No treatment required. Maintain consistent drip irrigation to prevent blossom-end rot.",
      "severe_treatment": "No chemical treatment required. Top-dress with calcium nitrate and composted farmyard manure."
    },
    "kn": {
      "disease_name": "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಹೊಳೆಯುವ ಗಾಢ ಹಸಿರಾಗಿದ್ದು ರೋಗ ಅಥವಾ ಕೀಟಗಳ ಲಕ್ಷಣಗಳಿಲ್ಲದೆ ಸಮೃದ್ಧವಾಗಿವೆ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಹನಿ ನೀರಾವರಿ ಮೂಲಕ ತೇವಾಂಶ ಮತ್ತು ಕ್ಯಾಲ್ಸಿಯಂ ನಿರ್ವಹಣೆ ಮಾಡಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ಸಮತೋಲಿತ ಪೋಷಕಾಂಶ ನೀಡಿ."
    },
    "hi": {
      "disease_name": "शिमला मिर्च (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां चमकदार हरी, चिकनी और पूरी तरह रोगमुक्त हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। नियमित ड्रिप सिंचाई और कैल्शियम प्रबंधन रखें।",
      "severe_treatment": "किसी दवा की जरूरत नहीं है। संतुलित खाद और जैविक पोषण दें।"
    }
  },
  "Potato___Early_blight": {
    "crop": "Potato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Potato Early Blight",
      "symptoms": "Dark brown concentric target-board ring spots originating on older lower leaves, surrounded by yellow halo.",
      "mild_treatment": "Remove lower infected leaves, mulch soil surface to prevent soil splash, spray neem oil (5ml/L) or Trichoderma (10g/L).",
      "severe_treatment": "Apply Mancozeb 75% WP @ 2.5g/L or Chlorothalonil 75% WP @ 2g/L. In severe cases spray Azoxystrobin 23% SC @ 1ml/L."
    },
    "kn": {
      "disease_name": "ಆಲೂಗಡ್ಡೆ ಮುಂಚಿನ ಅಂಗಮಾರಿ ರೋಗ",
      "symptoms": "ಕೆಳಗಿನ ಹಳೆಯ ಎಲೆಗಳ ಮೇಲೆ ವೃತ್ತಾಕಾರದ (ಟಾರ್ಗೆಟ್ ಬೋರ್ಡ್ ನಂತಹ) ಕಂದು ಬಣ್ಣದ ಬಳೆಗಳಂತಹ ಕಲೆಗಳು ಉಂಟಾಗುತ್ತವೆ.",
      "mild_treatment": "ಕೆಳಗಿನ ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ತೆಗೆಯಿರಿ, ಮಣ್ಣಿನ ಹೊದಿಕೆ ಹಾಕಿ, ಬೇವಿನ ಎಣ್ಣೆ (5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (2.5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಕ್ಲೋರೋಥಲೋನಿಲ್ (2 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಅಜಾಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ (1 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "आलू का अगेती झुलसा रोग (अर्ली ब्लाइट)",
      "symptoms": "पुरानी निचली पत्तियों पर भूरे रंग के छल्लेदार (निशाने जैसे) गोल धब्बे बनते हैं जिनके चारों ओर पीला घेरा होता है।",
      "mild_treatment": "निचली बीमार पत्तियों को हटाएं, मिट्टी पर मल्चिंग करें और नीम तेल (5 मिली/लीटर) छिड़कें।",
      "severe_treatment": "मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या क्लोरोथैलोनिल (2 ग्राम/लीटर) या एज़ोक्सीस्ट्रोबिन (1 मिली/लीटर) का छिड़काव करें।"
    }
  },
  "Potato___Late_blight": {
    "crop": "Potato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Potato Late Blight",
      "symptoms": "Water-soaked pale spots enlarging rapidly into purplish-black blighted areas with white fuzzy fungal growth beneath.",
      "mild_treatment": "Destroy infected tubers immediately. Apply copper oxychloride (3g/L) preventatively before cool rainy weather.",
      "severe_treatment": "CRITICAL: Fast-spreading epidemic. Spray Metalaxyl 8% + Mancozeb 64% WP (Ridomil Gold) @ 2.5g/L or Cymoxanil 8% + Mancozeb 64% WP @ 2g/L."
    },
    "kn": {
      "disease_name": "ಆಲೂಗಡ್ಡೆ ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ (ಲೇಟ್ ಬ್ಲೈಟ್)",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ನೀರಿನಿಂದ ಕೂಡಿದ ಕಪ್ಪು ಕಲೆಗಳು ಉಂಟಾಗಿ ವೇಗವಾಗಿ ಹರಡುತ್ತವೆ ಮತ್ತು ಎಲೆಯ ಕೆಳಭಾಗದಲ್ಲಿ ಬಿಳಿ ಬೂದಿ ಕಂಡುಬರುತ್ತದೆ.",
      "mild_treatment": "ಸೋಂಕಿತ ಗಡ್ಡೆಗಳನ್ನು ಸುಟ್ಟುಹಾಕಿ. ಮಳೆಗಾಲದ ಮುನ್ನ ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ (3 ಗ್ರಾಂ/ಲೀ) ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಮೆಟಾಲಾಕ್ಸಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ (ರಿಡೋಮಿಲ್ ಗೋಲ್ಡ್ 2.5 ಗ್ರಾಂ/ಲೀಟರ್) ಅಥವಾ ಸೈಮೋಕ್ಸಾನಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ (2 ಗ್ರಾಂ/ಲೀಟರ್) ತಕ್ಷಣ ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "आलू का पछेती झुलसा रोग (लेट ब्लाइट)",
      "symptoms": "पत्तियों पर तेजी से फैलने वाले पानीदार काले-बैंगनी धब्बे और पत्तियों के नीचे सफेद रुई जैसी फफूंद दिखती है।",
      "mild_treatment": "संक्रमित पौधों को तुरंत नष्ट करें। बारिश से पहले कॉपर ऑक्सीक्लोराइड (3 ग्राम/लीटर) का छिड़काव करें।",
      "severe_treatment": "अति घातक रोग: मेटालैक्सिल 8% + मैंकोजेब 64% WP (रिडोमिल गोल्ड 2.5 ग्राम/लीटर) या साइमोक्सानिल + मैंकोजेब (2 ग्राम/लीटर) तुरंत छिड़कें।"
    }
  },
  "Potato___healthy": {
    "crop": "Potato",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Potato (Healthy)",
      "symptoms": "Lush vibrant green compound leaves with upright vigor and no water-soaked lesions or blight necrosis.",
      "mild_treatment": "No treatment required. Earthing up soil around stems and maintain regular moisture without waterlogging.",
      "severe_treatment": "No chemical treatment required. Practice 3-year crop rotation with non-solanaceous crops."
    },
    "kn": {
      "disease_name": "ಆಲೂಗಡ್ಡೆ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಹಸಿರಾಗಿದ್ದು ಯಾವುದೇ ಕಲೆ ಅಥವಾ ಅಂಗಮಾರಿ ರೋಗದ ಲಕ್ಷಣಗಳಿಲ್ಲ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಬುಡಕ್ಕೆ ಮಣ್ಣು ಏರಿಸಿ, ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ಬೆಳೆ ಪರಿವರ್ತನೆ ಪಾಲಿಸಿ."
    },
    "hi": {
      "disease_name": "आलू (स्वस्थ पत्ती)",
      "symptoms": "पौधा हरा-भरा, मजबूत और किसी भी प्रकार के झुलसा रोग से पूरी तरह मुक्त है।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। पौधों पर मिट्टी चढ़ाएं और जल निकासी ठीक रखें।",
      "severe_treatment": "किसी दवा की जरूरत नहीं है। फसल चक्र अपनाएं और संतुलित पोषण दें।"
    }
  },
  "Raspberry___healthy": {
    "crop": "Raspberry",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Raspberry (Healthy)",
      "symptoms": "Uniform serrated green leaves, strong cane emergence, zero anthracnose lesions or yellow rust pustules.",
      "mild_treatment": "No treatment required. Prune old fruited canes post-harvest to foster new vigorous primocanes.",
      "severe_treatment": "No chemical treatment required. Maintain trellising and organic straw mulch around cane base."
    },
    "kn": {
      "disease_name": "ರಾಸ್‌ಪ್‌ಬೆರಿ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಉತ್ತಮ ಹಸಿರಾಗಿದ್ದು ಯಾವುದೇ ಕಲೆಗಳು ಅಥವಾ ರೋಗದ ಲಕ್ಷಣಗಳಿಲ್ಲ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಹಣ್ಣು ಬಿಟ್ಟ ಹಳೆಯ ಕಾಂಡಗಳನ್ನು ಕತ್ತರಿಸಿ ಹೊಸ ಚಿಗುರುಗಳಿಗೆ ಜಾಗ ಮಾಡಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ಸಾವಯವ ಹೊದಿಕೆ ನೀಡಿ."
    },
    "hi": {
      "disease_name": "रास्पबेरी (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां पूरी तरह स्वस्थ, चमकदार और किसी भी धब्बे या रतुआ रोग से मुक्त हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। फल कटाई के बाद पुरानी शाखाओं की छंटाई करें।",
      "severe_treatment": "किसी दवा की जरूरत नहीं है। पर्याप्त धूप और जल निकासी बनाए रखें।"
    }
  },
  "Soybean___healthy": {
    "crop": "Soybean",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Soybean (Healthy)",
      "symptoms": "Trifoliate leaves are emerald green, upright, without frogeye spots, rust pustules, or mosaic mottling.",
      "mild_treatment": "No treatment required. Inoculate seeds with Rhizobium culture and maintain weed-free rows.",
      "severe_treatment": "No chemical treatment required. Ensure phosphorus and potassium availability during pod-filling."
    },
    "kn": {
      "disease_name": "ಸೋಯಾಬೀನ್ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ದಟ್ಟ ಹಸಿರಾಗಿದ್ದು ಯಾವುದೇ ಚುಕ್ಕೆ, ತುಕ್ಕು ಅಥವಾ ನೆಕ್ರೋಸಿಸ್ ಇಲ್ಲದೆ ಆರೋಗ್ಯಕರವಾಗಿವೆ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ರೈಜೋಬಿಯಂ ಜೈವಿಕ ಗೊಬ್ಬರ ಬಳಸಿ ಮತ್ತು ಕಳೆ ನಿಯಂತ್ರಣ ಮಾಡಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ಕಾಯಿ ಕಟ್ಟುವ ಹಂತದಲ್ಲಿ ತೇವಾಂಶ ಕಾಪಾಡಿ."
    },
    "hi": {
      "disease_name": "सोयाबीन (स्वस्थ पत्ती)",
      "symptoms": "तीन पत्ती वाले पत्ते गहरे हरे, मजबूत और किसी भी दाग-धब्बे या रतुआ से मुक्त हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। राइजोबियम कल्चर से बीज उपचारित रखें और खरपतवार नियंत्रण करें।",
      "severe_treatment": "किसी रासायनिक छिड़काव की जरूरत नहीं है। फली बनते समय पर्याप्त नमी रखें।"
    }
  },
  "Squash___Powdery_mildew": {
    "crop": "Squash",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Squash Powdery Mildew",
      "symptoms": "Talcum powder-like white fungal colonies blanketing upper and lower leaf surfaces, leading to early leaf crisping.",
      "mild_treatment": "Spray milk-water solution (40% milk + 60% water) in bright sunlight, or potassium bicarbonate (4g/L) with neem oil (5ml/L).",
      "severe_treatment": "Spray Penconazole 10% EC @ 0.5ml/L or Azoxystrobin 23% SC @ 1ml/L or Wettable Sulfur 80% WP @ 3g/L every 10 days."
    },
    "kn": {
      "disease_name": "ಸೋರೆಕಾಯಿ / ಕುಂಬಳಕಾಯಿ ಬೂದಿ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಎರಡೂ ಬದಿಗಳಲ್ಲಿ ಟಾಲ್ಕಮ್ ಪೌಡರ್‌ನಂತಹ ಬಿಳಿ ಬೂದಿ ಪದರ ಮೂಡಿ ಎಲೆಗಳು ಒಣಗಿ ಸುರುಟಿಕೊಳ್ಳುತ್ತವೆ.",
      "mild_treatment": "ಹಾಲು ಮತ್ತು ನೀರಿನ ಮಿಶ್ರಣ (40% ಹಾಲು + 60% ನೀರು) ಅಥವಾ ಪೊಟ್ಯಾಸಿಯಮ್ ಬೈಕಾರ್ಬನೇಟ್ (4 ಗ್ರಾಂ/ಲೀ) ಬೇವಿನ ಎಣ್ಣೆಯೊಂದಿಗೆ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಪೆನ್ಕೊನಜೋಲ್ 10% EC (0.5 ಮಿಲಿ/ಲೀ) ಅಥವಾ ಕರಗುವ ಗಂಧಕ 80% WP (3 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "कद्दूवर्गीय का चूर्णिल आसिता (पाउडरी मिल्ड्यू)",
      "symptoms": "पत्तियों की दोनों सतहों पर सफेद पाउडर जैसी फफूंद फैल जाती है जिससे पत्तियां पीली होकर सूख जाती हैं।",
      "mild_treatment": "दूध-पानी का घोल (40% दूध + 60% पानी) धूप में छिड़कें या पोटेशियम बाइकार्बोनेट (4 ग्राम/लीटर) के साथ नीम तेल छिड़कें।",
      "severe_treatment": "पेनकोनाज़ोल 10% EC (0.5 मिली/लीटर) या घुलनशील गंधक (सल्फर 3 ग्राम/लीटर) का 10 दिन पर छिड़काव करें।"
    }
  },
  "Strawberry___Leaf_scorch": {
    "crop": "Strawberry",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Strawberry Leaf Scorch",
      "symptoms": "Numerous small, dark purple or reddish irregular blotches on leaves that enlarge and cause entire leaf margins to scorch.",
      "mild_treatment": "Remove and compost old blighted runner leaves post-harvest, use drip irrigation to keep crown dry, spray neem oil (5ml/L).",
      "severe_treatment": "Apply Captan 50% WP @ 2g/L or Dodine 65% WP @ 1.5g/L or Pyraclostrobin 20% WG @ 1g/L during early runner emergence."
    },
    "kn": {
      "disease_name": "ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಸುಟ್ಟ ರೋಗ (ಲೀಫ್ ಸ್ಕಾರ್ಚ್)",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಸಣ್ಣ ಕಡು ನೇರಳೆ ಕಲೆಗಳು ಉಂಟಾಗಿ, ನಂತರ ಸಂಪೂರ್ಣ ಎಲೆಯ ಅಂಚುಗಳು ಬೆಂಕಿಯಲ್ಲಿ ಸುಟ್ಟಂತೆ ಒಣಗುತ್ತವೆ.",
      "mild_treatment": "ಹಳೆಯ ಒಣಗಿದ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ನಾಶಮಾಡಿ. ಗಿಡದ ಬುಡ ಒಣಗಿರುವಂತೆ ಹನಿ ನೀರಾವರಿ ಬಳಸಿ, ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಕ್ಯಾಪ್ಟನ್ 50% WP (2 ಗ್ರಾಂ/ಲೀಟರ್) ಅಥವಾ ಪೈರಾಕ್ಲೋಸ್ಟ್ರೋಬಿನ್ 20% WG (1 ಗ್ರಾಂ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "स्ट्रॉबेरी का पत्ती झुलसा रोग (लीफ स्कॉर्च)",
      "symptoms": "पत्तियों पर छोटे बैंगनी-लाल धब्बे बनते हैं जो बाद में आपस में मिलकर पत्ती के किनारों को झुलसा देते हैं।",
      "mild_treatment": "पुरानी संक्रमित पत्तियों को काटकर हटाएं। ड्रिप सिंचाई का उपयोग करें ताकि पत्तियां गीली न रहें।",
      "severe_treatment": "कैप्टन 50% WP (2 ग्राम/लीटर) या पायराक्लोस्ट्रोबिन 20% WG (1 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Strawberry___healthy": {
    "crop": "Strawberry",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Strawberry (Healthy)",
      "symptoms": "Lush trifoliate leaves with vibrant green coloration, sturdy runners, zero purple scorch marks or mold.",
      "mild_treatment": "No treatment required. Maintain plastic or straw bed mulching to keep berries elevated off damp soil.",
      "severe_treatment": "No chemical treatment required. Practice balanced potassium and calcium fertigation."
    },
    "kn": {
      "disease_name": "ಸ್ಟ್ರಾಬೆರಿ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ಸುಂದರ ಹಸಿರಾಗಿದ್ದು ಯಾವುದೇ ಕಲೆಗಳು ಅಥವಾ ಶಿಲೀಂಧ್ರವಿಲ್ಲದೆ ಆರೋಗ್ಯಕರವಾಗಿವೆ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಮಣ್ಣಿನ ಮೇಲೆ ಒಣ ಹುಲ್ಲು ಅಥವಾ ಪ್ಲಾಸ್ಟಿಕ್ ಹೊದಿಕೆ ಕಾಪಾಡಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ಹನಿ ನೀರಾವರಿ ಮೂಲಕ ಕ್ಯಾಲ್ಸಿಯಂ ಪೋಷಕಾಂಶ ನೀಡಿ."
    },
    "hi": {
      "disease_name": "स्ट्रॉबेरी (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां चमकदार हरी, मजबूत और किसी भी दाग-धब्बे से पूरी तरह मुक्त हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। फलों को गीली मिट्टी से बचाने के लिए पुआल की मल्चिंग रखें।",
      "severe_treatment": "किसी दवा की जरूरत नहीं है। संतुलित ड्रिप फर्टिगेशन जारी रखें।"
    }
  },
  "Tomato___Bacterial_spot": {
    "crop": "Tomato",
    "pathogen_type": "Bacterial",
    "en": {
      "disease_name": "Tomato Bacterial Spot",
      "symptoms": "Small, dark, water-soaked circular spots with yellow halos; spots may scab and tear; fruit develops blister-like scabs.",
      "mild_treatment": "Prune lower foliage to prevent soil splash. Spray organic copper soap (3ml/L) or Bacillus subtilis (5ml/L) early morning.",
      "severe_treatment": "Apply Copper Oxychloride 50% WP @ 2.5g/L combined with Streptomycin Sulphate 90% + Tetracycline 10% (Plantomycin) @ 0.5g/L every 7 days."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಕಲೆ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ನೀರಿನಿಂದ ಕೂಡಿದ ಸಣ್ಣ ಕಪ್ಪು ಚುಕ್ಕೆಗಳು ಮತ್ತು ಹಳದಿ ಬಣ್ಣದ ಬಳೆಗಳು ಉಂಟಾಗುತ್ತವೆ, ಹಣ್ಣಿನ ಮೇಲೆ ಗುಳ್ಳೆಗಳಂತಹ ಕಲೆಗಳಾಗುತ್ತವೆ.",
      "mild_treatment": "ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ತೆಗೆಯಿರಿ. ಮುಂಜಾನೆ ತಾಮ್ರದ ಸಾಬೂನು ದ್ರಾವಣ ಅಥವಾ ಜೈವಿಕ ಬ್ಯಾಸಿಲಸ್ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 50% WP (2.5 ಗ್ರಾಂ/ಲೀಟರ್) ಜೊತೆಗೆ ಪ್ಲಾಂಟೊಮೈಸಿನ್/ಸ್ಟ್ರೆಪ್ಟೊಸೈಕ್ಲಿನ್ (0.5 ಗ್ರಾಂ/ಲೀಟರ್) ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का जीवाणु धब्बा रोग",
      "symptoms": "पत्तियों पर छोटे, पानीदार, गहरे भूरे धब्बे जिनके चारों ओर पीला घेरा होता है; फलों पर फफोले जैसे धब्बे बनते हैं।",
      "mild_treatment": "निचली पत्तियों की छंटाई करें ताकि मिट्टी का पानी न उछले। कॉपर सोप (3 मिली/लीटर) का सुबह छिड़काव करें।",
      "severe_treatment": "कॉपर ऑक्सीक्लोराइड 50% WP (2.5 ग्राम/लीटर) के साथ स्ट्रेप्टोमाइसिन सल्फेट (प्लांटोमाइसिन 0.5 ग्राम/लीटर) मिलाकर 7 दिन पर छिड़कें।"
    }
  },
  "Tomato___Early_blight": {
    "crop": "Tomato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Tomato Early Blight",
      "symptoms": "Concentric dark brown rings resembling a target board with yellow surrounding chlorosis on older leaves, progressing upward.",
      "mild_treatment": "Stake plants for air circulation, strip bottom 12 inches of leaves, spray neem oil (5ml/L) + baking soda (4g/L) weekly.",
      "severe_treatment": "Apply Mancozeb 75% WP @ 2.5g/L or Chlorothalonil 75% WP @ 2g/L. Alternatively spray Azoxystrobin 23% SC @ 1ml/L at first sign."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಮುಂಚಿನ ಅಂಗಮಾರಿ ರೋಗ",
      "symptoms": "ಹಳೆಯ ಎಲೆಗಳ ಮೇಲೆ ಗುರಿ ಹಲಗೆಯಂತಹ (ಟಾರ್ಗೆಟ್ ಬೋರ್ಡ್) ಕಂದು ಬಣ್ಣದ ವೃತ್ತಾಕಾರದ ಕಲೆಗಳು ಮತ್ತು ಸುತ್ತಲೂ ಹಳದಿ ಬಣ್ಣ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತದೆ.",
      "mild_treatment": "ಗಿಡಗಳನ್ನು ಕೋಲಿನಿಂದ ಕಟ್ಟಿ ನಿಲ್ಲಿಸಿ, ಬುಡದ 1 ಅಡಿ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ, ಬೇವಿನ ಎಣ್ಣೆ (5 ಮಿಲಿ) + ಅಡುಗೆ ಸೋಡಾ (4 ಗ್ರಾಂ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (2.5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಕ್ಲೋರೋಥಲೋನಿಲ್ (2 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಅಜಾಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ (1 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का अगेती झुलसा रोग (अर्ली ब्लाइट)",
      "symptoms": "पुरानी पत्तियों पर गोल, छल्लेदार भूरे-काले धब्बे बनते हैं जो निशाने के बोर्ड जैसे दिखते हैं और पत्तियां पीली पड़ जाती हैं।",
      "mild_treatment": "पौधों को सहारा दें, जमीन से 1 फीट तक की निचली पत्तियां हटा दें और नीम तेल (5 मिली) + बेकिंग सोडा (4 ग्राम) छिड़कें।",
      "severe_treatment": "मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या क्लोरोथैलोनिल 75% WP (2 ग्राम/लीटर) या एज़ोक्सीस्ट्रोबिन (1 मिली/लीटर) का छिड़काव करें।"
    }
  },
  "Tomato___Late_blight": {
    "crop": "Tomato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Tomato Late Blight",
      "symptoms": "Large, irregular oily dark water-soaked lesions on leaves and stems; white fungal sporulation under leaf surfaces during damp weather.",
      "mild_treatment": "Remove severely blighted stems immediately into sealed bags. Preventatively spray copper oxychloride (3g/L) before rainy periods.",
      "severe_treatment": "CRITICAL EMERGENCY: Can destroy whole fields in days. Spray Metalaxyl 8% + Mancozeb 64% WP (Ridomil Gold) @ 2.5g/L or Dimethomorph 50% WP @ 1g/L immediately."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ (ಲೇಟ್ ಬ್ಲೈಟ್)",
      "symptoms": "ಎಲೆ ಮತ್ತು ಕಾಂಡಗಳ ಮೇಲೆ ದೊಡ್ಡ ಎಣ್ಣೆಯುಕ್ತ ಕಪ್ಪು ಕಲೆಗಳು ಉಂಟಾಗುತ್ತವೆ, ತೇವಾಂಶವಿದ್ದಾಗ ಎಲೆಯ ಕೆಳಗೆ ಬಿಳಿ ಬೂದಿ ಕಂಡುಬರುತ್ತದೆ.",
      "mild_treatment": "ರೋಗಪೀಡಿತ ಭಾಗಗಳನ್ನು ಚೀಲದಲ್ಲಿ ಹಾಕಿ ನಾಶಮಾಡಿ. ಮಳೆಯ ಮೊದಲು ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ (3 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಅತ್ಯಂತ ತುರ್ತು: ಸಂಪೂರ್ಣ ಬೆಳೆಯನ್ನು ಕೆಲವೇ ದಿನಗಳಲ್ಲಿ ನಾಶಮಾಡಬಹುದು! ಮೆಟಾಲಾಕ್ಸಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ (ರಿಡೋಮಿಲ್ ಗೋಲ್ಡ್ 2.5 ಗ್ರಾಂ/ಲೀ) ತಕ್ಷಣ ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का पछेती झुलसा रोग (लेट ब्लाइट)",
      "symptoms": "पत्तियों और तनों पर बड़े तैलीय गहरे काले धब्बे बनते हैं और नम मौसम में पत्ती के नीचे सफेद फफूंद उग आती है।",
      "mild_treatment": "बीमार टहनियों को तुरंत काटकर नष्ट करें। बारिश से पहले कॉपर ऑक्सीक्लोराइड (3 ग्राम/लीटर) का सुरक्षात्मक छिड़काव करें।",
      "severe_treatment": "अति गंभीर आपातकाल: पूरा खेत कुछ ही दिनों में नष्ट हो सकता है। मेटालैक्सिल + मैंकोजेब (रिडोमिल गोल्ड 2.5 ग्राम/लीटर) तुरंत छिड़कें।"
    }
  },
  "Tomato___Leaf_Mold": {
    "crop": "Tomato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Tomato Leaf Mold",
      "symptoms": "Pale greenish-yellow spots with indistinct margins on upper leaf surfaces, developing dense olive-green to gray velvety mold beneath.",
      "mild_treatment": "Ventilate greenhouses aggressively, drop relative humidity below 85%, space plants, spray potassium bicarbonate (4g/L).",
      "severe_treatment": "Spray Difenoconazole 25% EC @ 0.5ml/L or Chlorothalonil 75% WP @ 2g/L or Carbendazim 50% WP @ 1g/L at onset of symptoms."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಎಲೆ ಬೂಸ್ಟು ರೋಗ (ಲೀಫ್ ಮೋಲ್ಡ್)",
      "symptoms": "ಎಲೆಯ ಮೇಲ್ಭಾಗದಲ್ಲಿ ತಿಳಿ ಹಳದಿ ಕಲೆಗಳು ಮತ್ತು ಎಲೆಯ ಕೆಳಭಾಗದಲ್ಲಿ ಆಲಿವ್-ಹಸಿರು ಅಥವಾ ಬೂದು ಬಣ್ಣದ ದಟ್ಟ ವೆಲ್ವೆಟ್ ಬೂಸ್ಟು ಬೆಳೆಯುತ್ತದೆ.",
      "mild_treatment": "ಹಸಿರುಮನೆಯಲ್ಲಿ ಗಾಳಿಯಾಡುವಂತೆ ಮಾಡಿ, ತೇವಾಂಶ 85% ಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಿಸಿ, ಪೊಟ್ಯಾಸಿಯಮ್ ಬೈಕಾರ್ಬನೇಟ್ (4 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಡೈಫೆನೊಕೊನಜೋಲ್ 25% EC (0.5 ಮಿಲಿ/ಲೀ) ಅಥವಾ ಕ್ಲೋರೋಥಲೋನಿಲ್ (2 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का लीफ मोल्ड (पत्ती फफूंद)",
      "symptoms": "पत्ती की ऊपरी सतह पर हल्के पीले धब्बे और निचली सतह पर जैतून-हरे से भूरे रंग की मखमली फफूंद की परत बन जाती है।",
      "mild_treatment": "पॉलीहाउस में वेंटिलेशन बढ़ाएं, नमी 85% से कम रखें और पोटेशियम बाइकार्बोनेट (4 ग्राम/लीटर) का छिड़काव करें।",
      "severe_treatment": "डाइफेनोकोनाज़ोल 25% EC (0.5 मिली/लीटर) या क्लोरोथैलोनिल 75% WP (2 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Tomato___Septoria_leaf_spot": {
    "crop": "Tomato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Tomato Septoria Leaf Spot",
      "symptoms": "Numerous small circular spots (2-3 mm) with dark brown margins and sunken grayish-white centers dotted with tiny black fruiting bodies.",
      "mild_treatment": "Prune all diseased bottom foliage, mulch to stop fungal spores splashing from soil, spray copper soap (3ml/L).",
      "severe_treatment": "Apply Chlorothalonil 75% WP @ 2g/L or Mancozeb 75% WP @ 2.5g/L or Azoxystrobin 23% SC @ 1ml/L at 7-10 day intervals."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಸೆಪ್ಟೋರಿಯಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಸಣ್ಣ ದುಂಡಗಿನ ಕಲೆಗಳು (2-3 ಮಿಮೀ) ಉಂಟಾಗುತ್ತವೆ, ಮಧ್ಯದಲ್ಲಿ ಬೂದು ಬಣ್ಣ ಮತ್ತು ಕಪ್ಪು ಸಣ್ಣ ಚುಕ್ಕೆಗಳು ಕಂಡುಬರುತ್ತವೆ.",
      "mild_treatment": "ಕೆಳಗಿನ ರೋಗಪೀಡಿತ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ತೆಗೆಯಿರಿ, ಮಣ್ಣಿನ ಹೊದಿಕೆ ಹಾಕಿ, ತಾಮ್ರದ ಸಾಬೂನು ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಕ್ಲೋರೋಥಲೋನಿಲ್ 75% WP (2 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (2.5 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का सेप्टोरिया पत्ती धब्बा रोग",
      "symptoms": "पत्तियों पर छोटे गोल धब्बे (2-3 मिमी) बनते हैं जिनका किनारा गहरा भूरा और केंद्र धूसर-सफेद होता है जिसमें काले बिंदु दिखते हैं।",
      "mild_treatment": "निचली प्रभावित पत्तियों को छांटें, मिट्टी पर पुआल की मल्चिंग करें और कॉपर सोप (3 मिली/लीटर) छिड़कें।",
      "severe_treatment": "क्लोरोथैलोनिल 75% WP (2 ग्राम/लीटर) या मैंकोजेब 75% WP (2.5 ग्राम/लीटर) का 7-10 दिनों के अंतराल पर छिड़काव करें।"
    }
  },
  "Tomato___Spider_mites Two-spotted_spider_mite": {
    "crop": "Tomato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Tomato Two-Spotted Spider Mites",
      "symptoms": "Fine yellow-white stippling dots across leaves, fine silken webbing on undersides, leaves turn bronzed and desiccated.",
      "mild_treatment": "Spray strong jet of cold water on leaf undersides, apply insecticidal neem soap (5ml neem + 2ml soap/L), release predatory mites (Phytoseiulus persimilis).",
      "severe_treatment": "Apply Spiromesifen 22.9% SC (Oberon) @ 1ml/L or Propargite 57% EC @ 2ml/L or Abamectin 1.9% EC @ 0.5ml/L, targeting leaf undersides."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಎರಡು-ಚುಕ್ಕೆಗಳ ಕೆಂಪು ನುಸಿ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಸಣ್ಣ ಹಳದಿ ಚುಕ್ಕೆಗಳು, ಎಲೆಯ ಕೆಳಭಾಗದಲ್ಲಿ ನವಿರಾದ ರೇಷ್ಮೆಯಂತಹ ಬಲೆಗಳು ಮತ್ತು ಎಲೆಗಳು ಒಣಗಿ ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತವೆ.",
      "mild_treatment": "ಎಲೆಯ ಕೆಳಭಾಗಕ್ಕೆ ಬಲವಾದ ತಣ್ಣೀರು ಚಿಮುಕಿಸಿ, ಬೇವಿನ ಸಾಬೂನು ದ್ರಾವಣ (5 ಮಿಲಿ ಬೇವಿನ ಎಣ್ಣೆ + 2 ಮಿಲಿ ಸಾಬೂನು/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಸ್ಪೈರೋಮೆಸಿಫೆನ್ (ಒಬೆರಾನ್ 1 ಮಿಲಿ/ಲೀಟರ್) ಅಥವಾ ಅಬಾಮೆಕ್ಟಿನ್ (0.5 ಮಿಲಿ/ಲೀಟರ್) ಎಲೆಯ ಕೆಳಭಾಗಕ್ಕೆ ಸರಿಯಾಗಿ ತಲುಪುವಂತೆ ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का दो-धब्बेदार लाल मकड़ी (माइट्स)",
      "symptoms": "पत्तियों पर बारीक पीले-सफेद धब्बे, पत्ती के नीचे बारीक जाला और पत्तियां कांस्य रंग की होकर सूख जाती हैं।",
      "mild_treatment": "पत्तियों के नीचे ठंडे पानी की तेज धार मारें, नीम का साबुन घोल (5 मिली नीम तेल + 2 मिली साबुन/लीटर) छिड़कें।",
      "severe_treatment": "स्पाइरोमेसिफेन 22.9% SC (ओबेरॉन 1 मिली/लीटर) या एबामेक्टिन 1.9% EC (0.5 मिली/लीटर) पत्तियों के नीचे अच्छी तरह छिड़कें।"
    }
  },
  "Tomato___Target_Spot": {
    "crop": "Tomato",
    "pathogen_type": "Fungal",
    "en": {
      "disease_name": "Tomato Target Spot",
      "symptoms": "Brown circular lesions with prominent concentric rings resembling an archery target, causing heavy premature leaf drop.",
      "mild_treatment": "Improve spacing between plants to lower humidity, remove debris, spray wettable sulfur (3g/L) or neem emulsion (5ml/L).",
      "severe_treatment": "Spray Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L or Chlorothalonil 75% WP @ 2g/L or Mancozeb 75% WP @ 2.5g/L."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಗುರಿ ಚುಕ್ಕೆ ರೋಗ (ಟಾರ್ಗೆಟ್ ಸ್ಪಾಟ್)",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ಆರ್ಚರಿ ಗುರಿಯಂತಹ (ಕೇಂದ್ರೀಕೃತ ವಲಯಗಳುಳ್ಳ) ಕಂದು ಬಣ್ಣದ ದುಂಡಗಿನ ಕಲೆಗಳು ಉಂಟಾಗಿ ಎಲೆಗಳು ತಕ್ಷಣ ಉದುರುತ್ತವೆ.",
      "mild_treatment": "ಗಿಡಗಳ ನಡುವೆ ಸರಿಯಾದ ಅಂತರವಿಡಿ, ಕರಗುವ ಗಂಧಕ (3 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಬೇವಿನ ಎಣ್ಣೆ (5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಅಜಾಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ + ಡೈಫೆನೊಕೊನಜೋಲ್ (1 ಮಿಲಿ/ಲೀಟರ್) ಅಥವಾ ಕ್ಲೋರೋಥಲೋನಿಲ್ 75% WP (2 ಗ್ರಾಂ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का टारगेट स्पॉट (लक्ष्य धब्बा रोग)",
      "symptoms": "पत्तियों पर तीरंदाजी के लक्ष्य जैसे संकेंद्रित छल्लों वाले भूरे गोल धब्बे बनते हैं और पत्तियां झड़ने लगती हैं।",
      "mild_treatment": "पौधों के बीच पर्याप्त दूरी रखें, घुलनशील गंधक (3 ग्राम/लीटर) या नीम तेल (5 मिली/लीटर) का छिड़काव करें।",
      "severe_treatment": "एज़ोक्सीस्ट्रोबिन + डाइफेनोकोनाज़ोल (1 मिली/लीटर) या क्लोरोथैलोनिल 75% WP (2 ग्राम/लीटर) का छिड़काव करें।"
    }
  },
  "Tomato___Tomato_Yellow_Leaf_Curl_Virus": {
    "crop": "Tomato",
    "pathogen_type": "Viral",
    "en": {
      "disease_name": "Tomato Yellow Leaf Curl Virus (TYLCV)",
      "symptoms": "Severe upward leaf curling and cupping, intense marginal yellowing, stunted bush-like growth, flowers drop without fruit set.",
      "mild_treatment": "Immediately uproot and burn infected plants to halt field spread. Place yellow sticky traps (20/acre) to trap whiteflies; spray neem oil (5ml/L).",
      "severe_treatment": "CRITICAL: No chemical cure exists for viral diseases. Do NOT waste money on fungicides. Immediately isolate and destroy infected plants. Spray Imidacloprid 17.8% SL @ 0.5ml/L or Diafenthiuron 50% WP @ 1g/L to eliminate vector whiteflies."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಎಲೆ ಸುರುಟು ವೈರಸ್ ರೋಗ (ಜೆಮಿನಿ ವೈರಸ್)",
      "symptoms": "ಎಲೆಗಳು ಮೇಲ್ಮುಖವಾಗಿ ಬಟ್ಟಲಿನಂತೆ ಸುರುಟಿಕೊಳ್ಳುತ್ತವೆ, ಎಲೆಯ ಅಂಚುಗಳು ಹಳದಿಯಾಗುತ್ತವೆ, ಗಿಡದ ಬೆಳವಣಿಗೆ ಕುಂಠಿತವಾಗಿ ಹೂವುಗಳು ಉದುರುತ್ತವೆ.",
      "mild_treatment": "ಸೋಂಕಿತ ಗಿಡಗಳನ್ನು ತಕ್ಷಣವೇ ಬುಡಸಮೇತ ಕಿತ್ತು ಸುಟ್ಟುಹಾಕಿ. ಬಿಳಿ ನೊಣಗಳನ್ನು ಹಿಡಿಯಲು ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ, ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.",
      "severe_treatment": "ಎಚ್ಚರಿಕೆ: ವೈರಸ್ ರೋಗಗಳಿಗೆ ಯಾವುದೇ ಶಿಲೀಂಧ್ರನಾಶಕ ಅಥವಾ ರಾಸಾಯನಿಕ ಮದ್ದಿಲ್ಲ! ಹಣ ವ್ಯರ್ಥ ಮಾಡಬೇಡಿ! ರೋಗಪೀಡಿತ ಗಿಡಗಳನ್ನು ನಾಶಮಾಡಿ. ರೋಗ ಹರಡುವ ಬಿಳಿ ನೊಣಗಳ ನಿಯಂತ್ರಣಕ್ಕೆ ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ 17.8% SL (0.5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का पत्ता मरोड़ विषाणु (येलो लीफ कर्ल वायरस)",
      "symptoms": "पत्तियां ऊपर की ओर मुड़कर कटोरी जैसी हो जाती हैं, किनारों पर पीलापन आता है, पौधा बौना रह जाता है और फल नहीं लगते।",
      "mild_treatment": "संक्रमित पौधों को तुरंत उखाड़कर जला दें। सफेद मक्खी पकड़ने के लिए पीले चिपचिपे कार्ड लगाएं और नीम तेल (5 मिली/लीटर) छिड़कें।",
      "severe_treatment": "महत्वपूर्ण चेतावनी: विषाणु (वायरस) जनित रोगों का कोई रासायनिक इलाज नहीं है। कवकनाशी पर पैसे बर्बाद न करें! संक्रमित पौधों को तुरंत नष्ट करें। वाहक सफेद मक्खी को मारने के लिए इमिडाक्लोप्रिड 17.8% SL (0.5 मिली/लीटर) का छिड़काव करें।"
    }
  },
  "Tomato___Tomato_mosaic_virus": {
    "crop": "Tomato",
    "pathogen_type": "Viral",
    "en": {
      "disease_name": "Tomato Mosaic Virus (ToMV)",
      "symptoms": "Mottled alternating light and dark green mosaic patterns on foliage, distorted 'shoestring' narrow leaflets, internal fruit browning.",
      "mild_treatment": "Wash hands with skim milk/soap before handling plants. Remove infected plants into bags. Disinfect tools with 10% trisodium phosphate.",
      "severe_treatment": "CRITICAL: No chemical cure exists for viral diseases. Do NOT waste money on fungicides. Immediately uproot and burn infected plants. Disinfect stakes and avoid smoking/tobacco handling near plants."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ ಮೊಸಾಯಿಕ್ ವೈರಸ್ ರೋಗ",
      "symptoms": "ಎಲೆಗಳ ಮೇಲೆ ತಿಳಿ ಹಸಿರು ಮತ್ತು ಗಾಢ ಹಸಿರು ಮಚ್ಚೆಗಳ ಮೊಸಾಯಿಕ್ ಮಾದರಿ, ಎಲೆಗಳು ವಿರೂಪಗೊಂಡು ಸಣ್ಣದಾಗುತ್ತವೆ ಮತ್ತು ಹಣ್ಣುಗಳು ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತವೆ.",
      "mild_treatment": "ಗಿಡಗಳನ್ನು ಮುಟ್ಟುವ ಮೊದಲು ಕೈಗಳನ್ನು ಸಾಬೂನು ಅಥವಾ ಹಾಲಿನಲ್ಲಿ ತೊಳೆಯಿರಿ. ಸೋಂಕಿತ ಗಿಡಗಳನ್ನು ತೆಗೆದು ಸುಟ್ಟುಹಾಕಿ. ಉಪಕರಣಗಳನ್ನು ಶುಚಿಗೊಳಿಸಿ.",
      "severe_treatment": "ಎಚ್ಚರಿಕೆ: ಮೊಸಾಯಿಕ್ ವೈರಸ್‌ಗೆ ಯಾವುದೇ ರಾಸಾಯನಿಕ ಮದ್ದಿಲ್ಲ! ಶಿಲೀಂಧ್ರನಾಶಕಗಳಿಗೆ ಹಣ ವ್ಯರ್ಥ ಮಾಡಬೇಡಿ! ಸೋಂಕಿತ ಗಿಡಗಳನ್ನು ತಕ್ಷಣವೇ ಕಿತ್ತು ಸುಟ್ಟುಹಾಕಿ. ತೋಟದ ಉಪಕರಣಗಳನ್ನು ಸೋಂಕುಮುಕ್ತಗೊಳಿಸಿ."
    },
    "hi": {
      "disease_name": "टमाटर का मोज़ेक विषाणु (टोबैको/टोमैटो मोज़ेक)",
      "symptoms": "पत्तियों पर हल्के और गहरे हरे रंग के चितकबरे मोज़ेक धब्बे, पत्तियां धागे जैसी विकृत हो जाती हैं और फल अंदर से भूरे हो जाते हैं।",
      "mild_treatment": "पौधों को छूने से पहले साबुन या दूध से हाथ धोएं। बीमार पौधों को उखाड़कर नष्ट करें। औजारों को विसंक्रमित करें।",
      "severe_treatment": "महत्वपूर्ण चेतावनी: वायरस का कोई रासायनिक इलाज नहीं है। कवकनाशी पर पैसे बर्बाद न करें! संक्रमित पौधों को तुरंत उखाड़कर जला दें। धूम्रपान करने के बाद पौधों को न छुएं।"
    }
  },
  "Tomato___healthy": {
    "crop": "Tomato",
    "pathogen_type": "Healthy",
    "en": {
      "disease_name": "Tomato (Healthy)",
      "symptoms": "Vibrant emerald compound leaves, robust stems, strong flowering clusters, and zero necrotic spots, curling, or mold.",
      "mild_treatment": "No treatment required. Maintain consistent drip irrigation, mulch soil base, and prune suckers for optimal fruiting.",
      "severe_treatment": "No chemical treatment required. Apply balanced 19-19-19 NPK and micronutrient sprays at scheduled intervals."
    },
    "kn": {
      "disease_name": "ಟೊಮ್ಯಾಟೊ (ಆರೋಗ್ಯಕರ)",
      "symptoms": "ಎಲೆಗಳು ದಟ್ಟ ಹಸಿರಾಗಿದ್ದು ಬಲಿಷ್ಠವಾಗಿವೆ, ಯಾವುದೇ ಕಲೆಗಳು, ಎಲೆ ಸುರುಟು ಅಥವಾ ಶಿಲೀಂಧ್ರದ ಲಕ್ಷಣಗಳಿಲ್ಲ.",
      "mild_treatment": "ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ಸಮತೋಲಿತ ಹನಿ ನೀರಾವರಿ, ಕಳೆ ನಿಯಂತ್ರಣ ಮತ್ತು ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ ಮುಂದುವರಿಸಿ.",
      "severe_treatment": "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬೇಡ. ಸಮತೋಲಿತ NPK ಗೊಬ್ಬರ ಮತ್ತು ಕಾಂಪೋಸ್ಟ್ ನೀಡಿ."
    },
    "hi": {
      "disease_name": "टमाटर (स्वस्थ पत्ती)",
      "symptoms": "पत्तियां पूरी तरह हरी, मजबूत और किसी भी दाग-धब्बे, वायरस या फफूंद से मुक्त हैं।",
      "mild_treatment": "किसी उपचार की आवश्यकता नहीं है। नियमित ड्रिप सिंचाई और खरपतवार नियंत्रण बनाए रखें।",
      "severe_treatment": "किसी रासायनिक छिड़काव की जरूरत नहीं है। संतुलित पोषण और खाद देते रहें।"
    }
  }
};

const labelsPath = path.join(__dirname, '..', 'public', 'models', 'labels.json');
const labels = JSON.parse(fs.readFileSync(labelsPath, 'utf8'));

console.log(`Labels count: ${labels.length}`);
const remedyKeys = Object.keys(remedies);
console.log(`Remedies count: ${remedyKeys.length}`);

// Verify all labels exist in remedies
const missing = labels.filter(label => !remedies[label]);
if (missing.length > 0) {
  console.error("Missing labels:", missing);
  process.exit(1);
}

const outputPath = path.join(__dirname, '..', 'src', 'data', 'remedies.json');
fs.writeFileSync(outputPath, JSON.stringify(remedies, null, 2), 'utf8');
console.log(`Successfully generated ${outputPath} with all ${labels.length} classes!`);
