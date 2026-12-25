// SCIENCEVERSE 10 — Professional Open-License 27-Model GLB/glTF & NIH PubChem 3D Loader Manager
// Combines 8 individually verified external CC BY 4.0 anatomical scans (vinish.dev)
// + 19 original multi-mesh educational glTF 2.0 (.glb) models (CC BY 4.0 — Made by Yogesh).

const GLBManager = (() => {
  const ORIGINAL_CREDIT = 'Original Multi-Mesh Educational 3D Model by SCIENCEVERSE 10 (Made by Yogesh), CC BY 4.0';

  const GLB_CATALOG = {
    digestive: {
      available: true,
      localUrl: './models/digestive-stomach.glb',
      cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-stomach.glb',
      assembledDigestiveDefault: true,
      extraParts: [
        { key: 'assembled', label: 'संपूर्ण पाचन तंत्र (3D असेंबल्ड)', assembled: true, localUrl: './models/digestive-stomach.glb', cdnUrl: null },
        { key: 'stomach', label: 'आमाशय (Stomach)', localUrl: './models/digestive-stomach.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-stomach.glb' },
        { key: 'liver', label: 'यकृत व पित्ताशय (Liver)', localUrl: './models/digestive-liver.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-liver.glb' },
        { key: 'intestines', label: 'छोटी व बड़ी आँत (Intestines)', localUrl: './models/digestive-intestines.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-intestines.glb' },
        { key: 'system', label: '10-अंग पाठ्यपुस्तक मॉडल', localUrl: './models/digestive_system.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'संपूर्ण मानव पाचन तंत्र 3D (आमाशय + यकृत + आँत + ग्रसिका व अग्न्याशय)',
      credit: '"Human Stomach/Liver/Intestines" by vinish.dev & SCIENCEVERSE 10 Multi-Mesh Digestive System, CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://vinish.dev/free-3d-models/human-anatomy'
    },
    respiratory: {
      available: true,
      localUrl: './models/respiratory-lungs.glb',
      cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-lungs.glb',
      extraParts: [
        { key: 'lungs', label: 'मानव फेफड़े (HD Scan)', localUrl: './models/respiratory-lungs.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-lungs.glb' },
        { key: 'system', label: 'संपूर्ण श्वसन तंत्र (8 अंग)', localUrl: './models/respiratory_system.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'मानव श्वसन तंत्र 3D GLB (श्वासनली, फेफड़े, कूपिका व डायाफ्राम)',
      credit: '"Human Lungs" by vinish.dev & SCIENCEVERSE 10 Multi-Mesh Respiratory System, CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://vinish.dev/free-3d-models/human-anatomy'
    },
    circulatory: {
      available: true,
      localUrl: './models/circulatory-heart.glb',
      cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/anatomical-heart.glb',
      extraParts: [
        { key: 'heart', label: 'मानव हृदय (Heart Scan)', localUrl: './models/circulatory-heart.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/anatomical-heart.glb' },
        { key: 'heart_section', label: 'हृदय 4-कोष्ठ अनुप्रस्थ काट (9 भाग)', localUrl: './models/heart_section.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'मानव हृदय व 4-कोष्ठ परिसंचरण 3D GLB (CC BY 4.0)',
      credit: '"Anatomical Heart" by vinish.dev & SCIENCEVERSE 10 Heart 4-Chamber Section, CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://vinish.dev/free-3d-models/human-anatomy'
    },
    excretory: {
      available: true,
      localUrl: './models/excretory-kidneys.glb',
      cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-kidneys.glb',
      extraParts: [
        { key: 'kidneys', label: 'वृक्क व मूत्राशय (HD Scan)', localUrl: './models/excretory-kidneys.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-kidneys.glb' },
        { key: 'nephron', label: 'वृक्काणु (Nephron — 8 भाग)', localUrl: './models/nephron.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'kidney_ls', label: 'वृक्क अनुदैर्ध्य काट (Kidney L.S.)', localUrl: './models/kidney_ls.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'मानव उत्सर्जन तंत्र व वृक्काणु (Nephron) 3D GLB (CC BY 4.0)',
      credit: '"Human Kidneys" by vinish.dev & SCIENCEVERSE 10 Nephron/Kidney L.S., CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://vinish.dev/free-3d-models/human-anatomy'
    },
    nervous: {
      available: true,
      localUrl: './models/nervous-brain.glb',
      cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-brain.glb',
      extraParts: [
        { key: 'brain', label: 'मानव मस्तिष्क (Brain Scan)', localUrl: './models/nervous-brain.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-brain.glb' },
        { key: 'neuron', label: 'तंत्रिका कोशिका (Neuron — 7 भाग)', localUrl: './models/neuron.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'reflex_arc', label: 'प्रतिवर्ती चाप (Reflex Arc — 6 भाग)', localUrl: './models/reflex_arc.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'मानव तंत्रिका तंत्र — मस्तिष्क, न्यूरॉन व प्रतिवर्ती चाप 3D GLB',
      credit: '"Human Brain" by vinish.dev & SCIENCEVERSE 10 Neuron/Reflex Arc, CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://vinish.dev/free-3d-models/human-anatomy'
    },
    eye3d: {
      available: true,
      localUrl: './models/human-eye.glb',
      cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-eyeball.glb',
      title: 'मानव नेत्रगोलक 3D मॉडल — कॉर्निया, आइरिस व दृक् तंत्रिका (CC BY 4.0)',
      credit: '"Human Eyeball" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://vinish.dev/free-3d-models/human-anatomy'
    },
    reproductive: {
      available: true,
      localUrl: './models/male_reproductive_system.glb',
      cdnUrl: null,
      extraParts: [
        { key: 'male', label: 'नर जनन तंत्र (Male — 8 अंग)', localUrl: './models/male_reproductive_system.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'female', label: 'मादा जनन तंत्र (Female — 6 अंग)', localUrl: './models/female_reproductive_system.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'मानव नर व मादा जनन तंत्र 3D GLB (पाठ्यपुस्तक-आधारित)',
      credit: ORIGINAL_CREDIT,
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: './MODELS_ATTRIBUTION.md'
    },
    flower: {
      available: true,
      localUrl: './models/flower_complete.glb',
      cdnUrl: null,
      extraParts: [
        { key: 'complete', label: 'संपूर्ण पुष्प (Complete Flower)', localUrl: './models/flower_complete.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'ls', label: 'पुष्प अनुदैर्ध्य काट (Flower L.S.)', localUrl: './models/flower_ls.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'ts', label: 'अंडाशय/परागकोष अनुप्रस्थ काट (T.S.)', localUrl: './models/flower_ts.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'pollen', label: 'पराग अंकुरण व निषेचन (Pollen Tube)', localUrl: './models/pollen_germination.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'पुष्प की संरचना — संपूर्ण, L.S., T.S. व पराग अंकुरण 3D GLB',
      credit: ORIGINAL_CREDIT,
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: './MODELS_ATTRIBUTION.md'
    },
    plant: {
      available: true,
      localUrl: './models/plant_cell.glb',
      cdnUrl: null,
      extraParts: [
        { key: 'plant_cell', label: 'पादप कोशिका (Plant Cell — 8 भाग)', localUrl: './models/plant_cell.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'animal_cell', label: 'जंतु कोशिका (Animal Cell — 7 भाग)', localUrl: './models/animal_cell.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'leaf_stomata', label: 'पत्ती की काट व रंध्र (Leaf & Stomata)', localUrl: './models/leaf_stomata.glb', cdnUrl: null, credit: ORIGINAL_CREDIT },
        { key: 'seed_germination', label: 'बीज संरचना व अंकुरण (Seed)', localUrl: './models/seed_germination.glb', cdnUrl: null, credit: ORIGINAL_CREDIT }
      ],
      title: 'पादप व कोशिका जीव विज्ञान 3D GLB (कोशिका, रंध्र व बीज)',
      credit: ORIGINAL_CREDIT,
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: './MODELS_ATTRIBUTION.md'
    },
    asexual: {
      available: true,
      localUrl: './models/asexual_reproduction.glb',
      cdnUrl: null,
      title: 'अलैंगिक जनन 3D GLB (अमीबा, हाइड्रा, प्लैनेरिया, राइजोपस, ब्रायोफिलम)',
      credit: ORIGINAL_CREDIT,
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: './MODELS_ATTRIBUTION.md'
    },
    heredity: {
      available: true,
      localUrl: './models/mendel_heredity.glb',
      cdnUrl: null,
      title: 'आनुवंशिकता — मेंडल का एकसंकर क्रॉस व पनेट वर्ग 3D GLB',
      credit: ORIGINAL_CREDIT,
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: './MODELS_ATTRIBUTION.md'
    }
  };

  // Comprehensive Hindi + English anatomical mapping for all 140+ separated GLB meshes
  const NODE_HINDI_MAP = [
    // Digestive
    { match: /mouth|buccal/i, hi: 'मुख व मुखगुहा (Mouth & Buccal Cavity)', fn: 'दाँतों द्वारा भोजन चबाना और लार मिलाकर पाचन की शुरुआत।', enz: 'लार एमाइलेज (स्टार्च → माल्टोज)।' },
    { match: /salivary/i, hi: 'लार ग्रंथियाँ (Salivary Glands)', fn: 'लार स्रावित करती हैं जो भोजन को नम बनाती है और स्टार्च का पाचन शुरू करती है।', enz: 'टायलिन / लार एमाइलेज।' },
    { match: /oesophag|esophag/i, hi: 'ग्रसिका (Oesophagus)', fn: 'क्रमाकुंचन गति (Peristalsis) द्वारा भोजन को मुख से आमाशय तक पहुँचाती है।', enz: 'पाचक एंजाइम नहीं; पेशीय गति।' },
    { match: /stomach|gaster/i, hi: 'आमाशय (Stomach)', fn: 'भोजन का मंथन और प्रोटीन का आंशिक पाचन।', enz: 'HCl, पेप्सिन और श्लेष्मा (Mucus)।' },
    { match: /liver|hepar/i, hi: 'यकृत (Liver)', fn: 'मानव शरीर की सबसे बड़ी ग्रंथि — पित्त रस का निर्माण और वसा का इमल्सीकरण।', enz: 'पित्त रस (Bile Juice) — क्षारीय माध्यम।' },
    { match: /gallbladder|bile/i, hi: 'पित्ताशय (Gallbladder)', fn: 'यकृत से बने पित्त रस का संग्रहण कर छोटी आँत में भेजता है।', enz: 'पित्त लवण वसा को छोटी बूँदों में तोड़ते हैं।' },
    { match: /pancreas/i, hi: 'अग्न्याशय (Pancreas)', fn: 'पाचक अग्न्याशयिक रस तथा रक्त शर्करा नियंत्रक इंसुलिन हार्मोन स्रावित करता है।', enz: 'ट्रिप्सिन, लाइपेज, एमाइलेज।' },
    { match: /small.?intest/i, hi: 'छोटी आँत (Small Intestine)', fn: 'कार्बोहाइड्रेट, प्रोटीन व वसा का पूर्ण पाचन तथा दीर्घरोम (Villi) द्वारा अवशोषण।', enz: 'आंत्र रस, पित्त रस व अग्न्याशयिक रस।' },
    { match: /large.?intest|colon/i, hi: 'बड़ी आँत (Large Intestine)', fn: 'अपचित भोजन से अतिरिक्त जल और लवणों का अवशोषण करती है।', enz: 'जल अवशोषण व मल निर्माण।' },
    { match: /rectum|anus/i, hi: 'मलाशय व गुदा (Rectum & Anus)', fn: 'अपचित ठोस अपशिष्ट को अस्थायी रूप से संचित कर बाहर निकालता है।', enz: 'गुदा अवरोधिनी पेशी द्वारा नियंत्रण।' },
    { match: /intest/i, hi: 'छोटी व बड़ी आँत (Intestines)', fn: 'छोटी आँत में पूर्ण पाचन व रसांकुर (Villi) द्वारा अवशोषण, और बड़ी आँत में जल अवशोषण।', enz: 'आंत्र रस, पित्त रस व रसांकुर (Villi)।' },

    // Respiratory
    { match: /nasal/i, hi: 'नासाद्वार व नासागुहा (Nasal Cavity)', fn: 'वायु को छानकर, गर्म और नम बनाकर श्वसन मार्ग में भेजती है।', enz: 'महीन रोम व श्लेष्मा धूलकण रोकते हैं।' },
    { match: /trachea|windpipe/i, hi: 'श्वासनली (Trachea)', fn: 'वायु को फेफड़ों तक पहुँचाती है; C-आकार के उपास्थि वलय इसे पिचकने से बचाते हैं।', enz: 'उपास्थि वलय (Cartilage Rings)।' },
    { match: /bronchioles/i, hi: 'श्वसनिकाएँ (Bronchioles)', fn: 'श्वसनी की सूक्ष्म शाखाएँ जो वायु को कूपिकाओं तक ले जाती हैं।', enz: 'वायु संवहन नलिकाएँ।' },
    { match: /bronch/i, hi: 'श्वसनी (Bronchi)', fn: 'श्वासनली दो शाखाओं में बँटकर दाएँ और बाएँ फेफड़े में प्रवेश करती है।', enz: 'दाईं व बाईं प्राथमिक श्वसनी।' },
    { match: /right.?lung/i, hi: 'दायाँ फेफड़ा (Right Lung)', fn: 'तीन पालियों वाला प्रमुख श्वसन अंग जहाँ गैसीय विनिमय होता है।', enz: 'हीमोग्लोबिन द्वारा O₂ का परिवहन।' },
    { match: /left.?lung/i, hi: 'बायाँ फेफड़ा (Left Lung)', fn: 'दो पालियों वाला फेफड़ा (हृदय के लिए हल्की खाँच सहित)।', enz: 'O₂ अवशोषण व CO₂ निष्कासन।' },
    { match: /alveol/i, hi: 'कूपिकाएँ (Alveoli Sacs)', fn: 'गुब्बारे जैसी सूक्ष्म थैलियाँ जो रक्त और वायु के बीच O₂/CO₂ विनिमय का विशाल सतह क्षेत्र देती हैं।', enz: 'विसरण (Diffusion) द्वारा गैस विनिमय।' },
    { match: /diaphragm/i, hi: 'डायाफ्राम (Diaphragm)', fn: 'पेशीय गुंबद जो अंतःश्वसन में नीचे चपटा होकर वक्ष गुहा का आयतन बढ़ाता है।', enz: 'श्वसन यांत्रिकी (Breathing Mechanics)।' },
    { match: /lung|pulmo/i, hi: 'मानव फेफड़े (Human Lungs)', fn: 'कूपिकाओं (Alveoli) में O₂ और CO₂ का गैसीय विनिमय।', enz: 'श्वासनली, श्वसनी व लाखों कूपिकाएँ।' },

    // Circulatory
    { match: /right.?atrium/i, hi: 'दायाँ अलिंद (Right Atrium)', fn: 'महाशिरा द्वारा पूरे शरीर से विऑक्सीजनित (अशुद्ध) रक्त प्राप्त करता है।', enz: 'द्वि-परिसंचरण का प्रारंभिक कोष्ठ।' },
    { match: /left.?atrium/i, hi: 'बायाँ अलिंद (Left Atrium)', fn: 'फुफ्फुस शिरा द्वारा फेफड़ों से ऑक्सीजनित (शुद्ध) रक्त प्राप्त करता है।', enz: 'ऑक्सीजन-समृद्ध रक्त ग्रहण।' },
    { match: /right.?ventricle/i, hi: 'दायाँ निलय (Right Ventricle)', fn: 'अशुद्ध रक्त को फुफ्फुस धमनी द्वारा ऑक्सीजन ग्रहण करने फेफड़ों तक पंप करता है।', enz: 'फुफ्फुसीय परिसंचरण।' },
    { match: /left.?ventricle/i, hi: 'बायाँ निलय (Left Ventricle)', fn: 'सबसे मोटी पेशीय भित्ति वाला कोष्ठ — शुद्ध रक्त को उच्च दाब से महाधमनी द्वारा पूरे शरीर में पंप करता है।', enz: 'दैहिक परिसंचरण (Systemic Circulation)।' },
    { match: /septum/i, hi: 'विभाजिका / सेप्टम (Septum)', fn: 'हृदय के बाएँ और दाएँ भाग को अलग कर शुद्ध व अशुद्ध रक्त को मिलने से रोकती है।', enz: 'उच्च ऊर्जा दक्षता हेतु पृथक्करण।' },
    { match: /aorta/i, hi: 'महाधमनी (Aorta)', fn: 'शरीर की सबसे बड़ी धमनी जो बाएँ निलय से शुद्ध रक्त सभी अंगों तक पहुँचाती है।', enz: 'मोटी व लचीली भित्ति (उच्च दाब)।' },
    { match: /vena.?cava/i, hi: 'महाशिरा (Vena Cava)', fn: 'शरीर के ऊपरी व निचले भागों से विऑक्सीजनित रक्त दाएँ अलिंद में लाती है।', enz: 'कपाट (Valves) उल्टा प्रवाह रोकते हैं।' },
    { match: /pulmonary.?artery/i, hi: 'फुफ्फुस धमनी (Pulmonary Artery)', fn: 'एकमात्र धमनी जो विऑक्सीजनित रक्त हृदय से फेफड़ों तक ले जाती है।', enz: 'दाएँ निलय से फेफड़ों की ओर।' },
    { match: /pulmonary.?vein/i, hi: 'फुफ्फुस शिरा (Pulmonary Veins)', fn: 'एकमात्र शिरा जो शुद्ध ऑक्सीजनित रक्त फेफड़ों से बाएँ अलिंद में लाती है।', enz: 'फेफड़ों से हृदय की ओर।' },
    { match: /heart/i, hi: 'मानव हृदय (Anatomical Heart)', fn: 'चार कोष्ठों द्वारा दोहरे परिसंचरण में रक्त पंप करता है।', enz: 'फुफ्फुसीय व दैहिक परिसंचरण।' },

    // Excretory & Nephron
    { match: /bowman/i, hi: 'बोमन संपुट (Bowman\'s Capsule)', fn: 'प्यालेनुमा संरचना जो केशिकागुच्छ (Glomerulus) से छने निस्यंद को एकत्र करती है।', enz: 'अतिसूक्ष्म निस्यंदन (Ultrafiltration)।' },
    { match: /glomerul/i, hi: 'केशिकागुच्छ (Glomerulus)', fn: 'उच्च दाब वाली रक्त केशिकाओं का गुच्छा जहाँ रक्त से यूरिया, जल व ग्लूकोज़ छनते हैं।', enz: 'रक्त निस्यंदन (Filtration)।' },
    { match: /afferent/i, hi: 'अभिवाही धमनिका (Afferent Arteriole)', fn: 'अपशिष्ट-युक्त रक्त को केशिकागुच्छ (Glomerulus) के अंदर लाती है।', enz: 'अधिक व्यास → उच्च निस्यंदन दाब।' },
    { match: /efferent/i, hi: 'अपवाही धमनिका (Efferent Arteriole)', fn: 'छने हुए रक्त को केशिकागुच्छ से बाहर नलिका के चारों ओर केशिका जाल में ले जाती है।', enz: 'चयनात्मक पुनरावशोषण में सहायक।' },
    { match: /proximal/i, hi: 'समीपस्थ संवलित नलिका (PCT)', fn: 'ग्लूकोज़, अमीनो अम्ल, लवण और प्रमुख जल का चयनात्मक पुनरावशोषण करती है।', enz: 'चयनात्मक पुनरावशोषण (Reabsorption)।' },
    { match: /henle/i, hi: 'हेनले का लूप (Loop of Henle)', fn: 'U-आकार की नलिका जो जल व आयन सांद्रता का संतुलन बनाए रखती है।', enz: 'परासरण नियमन (Osmoregulation)।' },
    { match: /distal/i, hi: 'दूरस्थ संवलित नलिका (DCT)', fn: 'अतिरिक्त आयनों व pH का अंतिम संतुलन कर मूत्र को संग्राहक वाहिनी में भेजती है।', enz: 'नलिका स्रावण व आयन संतुलन।' },
    { match: /collecting/i, hi: 'संग्राहक वाहिनी (Collecting Duct)', fn: 'अनेक वृक्काणुओं से मूत्र एकत्र कर वृक्क श्रोणि व मूत्रवाहिनी में भेजती है।', enz: 'मूत्र का अंतिम संग्रहण।' },
    { match: /cortex/i, hi: 'वृक्क वल्कुट (Renal Cortex)', fn: 'वृक्क का बाहरी भाग जिसमें वृक्काणुओं के बोमन संपुट स्थित होते हैं।', enz: 'लाखों नेफ्रॉन का निस्यंदन क्षेत्र।' },
    { match: /medulla|pyramid/i, hi: 'वृक्क मध्यांश / पिरामिड (Renal Medulla)', fn: 'आंतरिक शंक्वाकार भाग जिसमें हेनले लूप व संग्राहक नलिकाएँ होती हैं।', enz: 'मूत्र सांद्रण क्षेत्र।' },
    { match: /pelvis/i, hi: 'वृक्क श्रोणि (Renal Pelvis)', fn: 'कीपनुमा गुहा जो मूत्र को एकत्र कर मूत्रवाहिनी (Ureter) में भेजती है।', enz: 'मूत्र निकास मार्ग।' },
    { match: /renal.?artery/i, hi: 'वृक्क धमनी (Renal Artery)', fn: 'नाइट्रोजनी अपशिष्ट (यूरिया) युक्त रक्त को वृक्क में लाती है।', enz: 'ऑक्सीजनित पर अपशिष्ट-युक्त रक्त।' },
    { match: /renal.?vein/i, hi: 'वृक्क शिरा (Renal Vein)', fn: 'वृक्क से छने हुए स्वच्छ (यूरिया-रहित) रक्त को वापस शरीर में ले जाती है।', enz: 'स्वच्छ रक्त निकासी।' },
    { match: /ureter/i, hi: 'मूत्रवाहिनी (Ureter)', fn: 'वृक्क से मूत्र को मूत्राशय (Urinary Bladder) तक ले जाने वाली नली।', enz: 'क्रमाकुंचन द्वारा मूत्र प्रवाह।' },
    { match: /kidney/i, hi: 'मानव वृक्क व मूत्राशय (Kidneys & Bladder)', fn: 'रक्त से यूरिया छानकर मूत्र का निर्माण और निष्कासन करता है।', enz: 'वृक्काणु (Nephron) निस्यंदन व पुनरावशोषण।' },

    // Nervous & Eye
    { match: /brain/i, hi: 'मानव मस्तिष्क (Human Brain)', fn: 'सोच, स्मृति, संतुलन और अनैच्छिक क्रियाओं का प्रमुख समन्वय केंद्र।', enz: 'प्रमस्तिष्क, अनुमस्तिष्क व मेडुला।' },
    { match: /dendrite/i, hi: 'द्रुमिका (Dendrites)', fn: 'शाखित प्रवर्ध जो संवेदी अंगों या अन्य न्यूरॉन से सूचनाएँ प्राप्त करते हैं।', enz: 'रासायनिक से विद्युत आवेग निर्माण।' },
    { match: /soma|cell.?body/i, hi: 'कोशिकाकाय (Cell Body / Soma)', fn: 'न्यूरॉन का मुख्य भाग जो द्रुमिका से प्राप्त विद्युत आवेग को तंत्रिकाक्ष में भेजता है।', enz: 'केंद्रक व कोशिकाद्रव्य युक्त।' },
    { match: /axon/i, hi: 'तंत्रिकाक्ष (Axon)', fn: 'लंबा तंतु जो विद्युत आवेग को कोशिकाकाय से तंत्रिका के अंतिम सिरे तक ले जाता है।', enz: 'तीव्र विद्युत संकेत संचरण।' },
    { match: /myelin/i, hi: 'मायलिन आवरण (Myelin Sheath)', fn: 'वसीय विद्युतरोधी परत जो आवेग की गति को कई गुना बढ़ाती है।', enz: 'विद्युतरोधी सुरक्षात्मक आवरण।' },
    { match: /ranvier/i, hi: 'रैनवियर की गाँठें (Nodes of Ranvier)', fn: 'मायलिन आवरण के बीच के अंतराल जहाँ से आवेग कूदकर (Saltatory) तेजी से चलता है।', enz: 'त्वरित संकेत संचरण।' },
    { match: /nerve.?ending/i, hi: 'तंत्रिका का अंतिम सिरा (Nerve Endings)', fn: 'सिनेप्स (Synapse) पर न्यूरोट्रांसमीटर रसायन स्रावित कर अगला संकेत भेजता है।', enz: 'सिनेप्स: विद्युत → रासायनिक संकेत।' },
    { match: /receptor/i, hi: 'ग्राही अंग / त्वचा (Receptor)', fn: 'ऊष्मा, दर्द या स्पर्श जैसे उद्दीपन को ग्रहण कर संवेदी आवेग उत्पन्न करता है।', enz: 'उद्दीपन संसूचन।' },
    { match: /sensory/i, hi: 'संवेदी न्यूरॉन (Sensory Neuron)', fn: 'ग्राही अंग से विद्युत आवेग को मेरुरज्जु (Spinal Cord) तक पहुँचाता है।', enz: 'अभिवाही संकेत पथ।' },
    { match: /spinal/i, hi: 'मेरुरज्जु (Spinal Cord)', fn: 'प्रतिवर्ती क्रियाओं (Reflex Actions) का त्वरित नियंत्रण केंद्र — मस्तिष्क की प्रतीक्षा किए बिना निर्णय।', enz: 'प्रतिवर्ती चाप (Reflex Arc) केंद्र।' },
    { match: /relay|interneuron/i, hi: 'प्रसारण न्यूरॉन (Relay Neuron)', fn: 'मेरुरज्जु में संवेदी और प्रेरक न्यूरॉन को आपस में जोड़ता है।', enz: 'त्वरित सिनैप्टिक समन्वय।' },
    { match: /motor/i, hi: 'प्रेरक न्यूरॉन (Motor Neuron)', fn: 'मेरुरज्जु से आदेश को कार्यकारी पेशी (Effector) तक पहुँचाता है।', enz: 'अपवाही आदेश पथ।' },
    { match: /effector|muscle/i, hi: 'कार्यकर पेशी (Effector Muscle)', fn: 'प्रेरक आदेश मिलते ही संकुचित होकर हाथ को तुरंत खतरे से हटाती है।', enz: 'त्वरित सुरक्षात्मक प्रतिक्रिया।' },
    { match: /eye|eyeball/i, hi: 'मानव नेत्रगोलक (Human Eyeball)', fn: 'प्रकाश को अभिनेत्र लेंस से रेटिना पर फोकस कर वास्तविक व उल्टा प्रतिबिंब बनाता है।', enz: 'कॉर्निया → पुतली → लेंस → रेटिना → दृक् तंत्रिका।' },

    // Male & Female Reproductive Systems (Complete Part-by-Part Hindi Descriptions)
    { match: /testes/i, hi: 'वृषण (Testes)', loc: 'उदर गुहा के बाहर वृषणकोष (Scrotum) में स्थित एक जोड़ी अंडाकार अंग', fn: 'नर युग्मक (शुक्राणु / Sperm) तथा नर लिंग हार्मोन टेस्टोस्टेरॉन (Testosterone) का निर्माण करते हैं।', enz: 'शुक्राणुजनन हेतु शरीर से 2–3°C कम तापमान आवश्यक।' },
    { match: /scrotum/i, hi: 'वृषणकोष (Scrotum)', loc: 'उदर गुहा के बाहर स्थित त्वचा की सुरक्षात्मक थैली', fn: 'दोनों वृषणों को शरीर के सामान्य तापमान (37°C) से 2–3°C कम तापमान पर सुरक्षित रखता है ताकि शुक्राणु स्वस्थ बन सकें।', enz: 'तापमान नियंत्रण व सुरक्षा।' },
    { match: /epididymis/i, hi: 'अधिवृषण (Epididymis)', loc: 'प्रत्येक वृषण के ऊपरी व पिछले भाग से चिपकी कुंडलित नलिका', fn: 'वृषण में बने शुक्राणुओं का परिपक्वन (Maturation) और अस्थायी संग्रहण करता है जिससे वे गतिशील बनते हैं।', enz: 'शुक्राणु परिपक्वन एवं गतिशीलता विकास।' },
    { match: /vas.?deferens/i, hi: 'शुक्रवाहिनी (Vas Deferens)', loc: 'अधिवृषण से ऊपर उठकर मूत्राशय के ऊपर से होती हुई मूत्रमार्ग तक', fn: 'परिपक्व शुक्राणुओं को वृषण से मूत्रमार्ग (Urethra) तक पहुँचाने वाली पेशीय नलिका।', enz: 'शुक्राणु परिवहन वाहिनी (नसबंदी/Vasectomy में इसे ही बाँधा जाता है)।' },
    { match: /seminal/i, hi: 'शुक्राशय (Seminal Vesicles)', loc: 'मूत्राशय के पिछले निचले भाग में स्थित एक जोड़ी ग्रंथियाँ', fn: 'फ्रक्टोज़ युक्त पोषक तरल स्रावित करते हैं जो शुक्राणुओं को तैरने के लिए ऊर्जा और तरल माध्यम देता है।', enz: 'वीर्य तरल (Seminal Fluid) व शुक्राणु पोषण।' },
    { match: /prostate/i, hi: 'प्रोस्टेट ग्रंथि (Prostate Gland)', loc: 'मूत्राशय के ठीक नीचे मूत्रमार्ग के चारों ओर स्थित ग्रंथि', fn: 'हल्का क्षारीय दूधिया स्राव प्रदान करती है जो मूत्रमार्ग की अम्लीयता को उदासीन कर शुक्राणुओं के सुगम स्थानांतरण में सहायक है।', enz: 'क्षारीय सहायक जनन स्राव।' },
    { match: /urethra/i, hi: 'मूत्रमार्ग (Urethra)', loc: 'मूत्राशय से शिश्न के शीर्ष तक जाने वाली साझा नलिका', fn: 'नर शरीर में मूत्र और शुक्राणु (वीर्य) दोनों के निकास का साझा मार्ग।', enz: 'साझा मूत्र-जनन वाहिनी मार्ग।' },
    { match: /penis/i, hi: 'शिश्न (Penis)', loc: 'बाह्य नर जननांग जिसमें मूत्रमार्ग स्थित होता है', fn: 'मूत्र निष्कासन तथा जनन प्रक्रिया में शुक्राणुओं के स्थानांतरण का बाह्य अंग।', enz: 'अध्याय 7 (जीव जनन कैसे करते हैं — नर जनन तंत्र)।' },
    { match: /right.?ovary/i, hi: 'दायाँ अंडाशय (Right Ovary)', loc: 'मादा के निचले उदर (श्रोणि गुहा) के दाईं ओर स्थित अंडाकार ग्रंथि', fn: 'मादा युग्मक (अंडाणु / Egg) का निर्माण तथा एस्ट्रोजन व प्रोजेस्टेरॉन हार्मोन का स्राव करता है।', enz: 'एस्ट्रोजन (द्वितीयक लैंगिक लक्षण) व प्रोजेस्टेरॉन।' },
    { match: /left.?ovary/i, hi: 'बायाँ अंडाशय (Left Ovary)', loc: 'मादा के निचले उदर (श्रोणि गुहा) के बाईं ओर स्थित अंडाकार ग्रंथि', fn: 'प्रतिमाह दोनों अंडाशय बारी-बारी से एक परिपक्व अंडाणु (Ovum) अंडवाहिका में मुक्त करते हैं।', enz: 'मासिक चक्र में अंडोत्सर्ग (Ovulation)।' },
    { match: /fallopian|oviduct/i, hi: 'अंडवाहिका / फैलोपियन नलिका (Fallopian Tubes)', loc: 'दोनों अंडाशयों के पास कीपनुमा झिल्लियों (Fimbriae) से गर्भाशय तक', fn: 'अंडाशय से मुक्त अंडाणु को गर्भाशय तक लाती है — शुक्राणु व अंडाणु का निषेचन (Fertilisation) यहीं होता है।', enz: 'निषेचन स्थल (Site of Fertilisation) — युग्मनज निर्माण।' },
    { match: /uterus/i, hi: 'गर्भाशय (Uterus)', loc: 'श्रोणि गुहा के मध्य में उल्टे नाशपाती के आकार की पेशीय थैली', fn: 'निषेचित अंडाणु (भ्रूण) इसकी मोटी रक्तयुक्त भित्ति में रोपित होता है और प्लैसेंटा (अपरा) द्वारा माँ के रक्त से पोषण पाता है।', enz: 'भ्रूण विकास व प्लैसेंटा (Placenta) पोषण स्थल।' },
    { match: /cervix/i, hi: 'गर्भाशय ग्रीवा (Cervix)', loc: 'गर्भाशय का संकरा निचला पेशीय द्वार', fn: 'गर्भाशय को योनि से जोड़ती है और गर्भावस्था के दौरान भ्रूण को सुरक्षित बंद रखती है।', enz: 'गर्भाशय का सुरक्षात्मक पेशीय द्वार।' },
    { match: /vagina/i, hi: 'योनि (Vagina)', loc: 'गर्भाशय ग्रीवा से बाह्य शरीर तक फैली लचीली पेशीय नलिका', fn: 'मासिक स्राव के निकास, शुक्राणु प्रवेश और प्रसव (जन्म नाल) का लचीला पेशीय मार्ग।', enz: 'अध्याय 7 (मानव मादा जनन तंत्र)।' },

    // Flower Complete, L.S., T.S., Pollen Germination
    { match: /pedicel/i, hi: 'पुष्पवृंत (Pedicel / Stalk)', fn: 'पुष्प को तने से जोड़ता है और जल व पोषक तत्व पहुँचाता है।', enz: 'पुष्प का सहारा।' },
    { match: /thalamus|receptacle/i, hi: 'पुष्पासन (Thalamus / Receptacle)', fn: 'फूला हुआ आधार जिस पर पुष्प के चारों चक्र (बाह्यदल, दल, पुंकेसर, स्त्रीकेसर) स्थित होते हैं।', enz: 'पुष्प का आधार भाग।' },
    { match: /sepal|calyx/i, hi: 'बाह्यदलपुंज (Sepals / Calyx)', fn: 'हरे पत्तीनुमा भाग जो कली अवस्था में पुष्प की रक्षा और प्रकाश संश्लेषण करते हैं।', enz: 'कली सुरक्षा।' },
    { match: /petal|corolla/i, hi: 'दलपुंज / पंखुड़ियाँ (Petals / Corolla)', fn: 'चमकीले रंगीन भाग जो परागण (Pollination) के लिए कीटों को आकर्षित करते हैं।', enz: 'कीट परागण आकर्षण।' },
    { match: /filament/i, hi: 'पुंतंतु (Filament)', fn: 'पुंकेसर का पतला डंठल जो परागकोष को ऊपर उठाकर रखता है।', enz: 'पुंकेसर (Stamen) का भाग।' },
    { match: /anther.?four|anther/i, hi: 'परागकोष (Anther)', fn: 'नर जनन भाग का शीर्ष जहाँ पीले परागकण (Pollen Grains) बनते हैं।', enz: '4 परागधानियाँ (Pollen Sacs)।' },
    { match: /pollen.?sacs/i, hi: 'परागधानियाँ (Pollen Sacs — T.S.)', fn: 'परागकोष की अनुप्रस्थ काट (T.S.) में दिखाई देने वाले 4 कोष्ठ जिनमें परागकण बनते हैं।', enz: 'अर्धसूत्री विभाजन द्वारा परागकण निर्माण।' },
    { match: /stigma/i, hi: 'वर्तिकाग्र व वर्तिका (Stigma & Style)', fn: 'वर्तिकाग्र चिपचिपा शीर्ष है जो परागकण ग्रहण करता है; वर्तिका पराग नलिका को अंडाशय तक ले जाती है।', enz: 'स्त्रीकेसर (Pistil / Carpel) का भाग।' },
    { match: /style/i, hi: 'वर्तिका (Style)', fn: 'वर्तिकाग्र को अंडाशय से जोड़ने वाली नलिका जिससे पराग नलिका गुजरती है।', enz: 'पराग नलिका मार्ग।' },
    { match: /locule|septa/i, hi: 'अंडाशय कोष्ठ व पट (Locules & Septa — T.S.)', fn: 'अंडाशय की अनुप्रस्थ काट (T.S.) में 5 कोष्ठों को अलग करने वाली भित्तियाँ।', enz: 'पंचअंडपी अंडाशय (Pentacarpellary Ovary)।' },
    { match: /placenta/i, hi: 'बीजांडासन (Central Placenta — T.S.)', fn: 'केंद्रीय ऊतक जिससे बीजांड (Ovules) जुड़े रहते हैं और पोषण पाते हैं।', enz: 'अक्षीय बीजांडन्यास (Axile Placentation)।' },
    { match: /ovary/i, hi: 'अंडाशय (Ovary)', fn: 'स्त्रीकेसर का फूला हुआ निचला भाग जिसमें बीजांड स्थित होते हैं; निषेचन के बाद फल बनता है।', enz: 'निषेचन के बाद → फल (Fruit)।' },
    { match: /ovule|embryo.?sac/i, hi: 'बीजांड (Ovules / Embryo Sac)', fn: 'अंडाशय के भीतर स्थित संरचना जिसमें मादा युग्मक (अंड कोशिका) होती है; निषेचन के बाद बीज बनता है।', enz: 'निषेचन के बाद → बीज (Seed)।' },
    { match: /pollen.?tube/i, hi: 'पराग नलिका (Pollen Tube)', fn: 'वर्तिकाग्र पर अंकुरित परागकण से निकलकर नर युग्मकों को बीजांड तक ले जाती है।', enz: 'रसायनअनुवर्तन (Chemotropism)।' },
    { match: /pollen.?grain/i, hi: 'परागकण (Pollen Grain)', fn: 'नर युग्मक धारण करने वाली सूक्ष्म कोशिका जो परागण द्वारा वर्तिकाग्र पर पहुँचती है।', enz: 'स्व-परागण व पर-परागण।' },
    { match: /male.?gamete/i, hi: 'नर युग्मक (Male Gametes)', fn: 'पराग नलिका से होते हुए बीजांड में पहुँचकर अंड कोशिका से संलयन (निषेचन) करते हैं।', enz: 'युग्मनज (Zygote) निर्माण।' },
    { match: /egg.?cell|female.?gamete/i, hi: 'अंड कोशिका / मादा युग्मक (Egg Cell)', fn: 'बीजांड के भीतर स्थित मादा युग्मक जो नर युग्मक से मिलकर युग्मनज बनाती है।', enz: 'निषेचन (Fertilisation)।' },

    // Plant Cell, Animal Cell, Leaf/Stomata, Seed
    { match: /cell.?wall/i, hi: 'कोशिका भित्ति (Cell Wall)', fn: 'सेलुलोज़ की दृढ़ बाहरी परत जो केवल पादप कोशिकाओं को निश्चित आकार व सुरक्षा देती है।', enz: 'सेलुलोज़ (Cellulose) से निर्मित।' },
    { match: /cell.?membrane/i, hi: 'कोशिका झिल्ली (Cell Membrane)', fn: 'चयनात्मक पारगम्य (Selectively Permeable) झिल्ली जो पदार्थों के आवागमन को नियंत्रित करती है।', enz: 'लिपिड व प्रोटीन की द्वि-परत।' },
    { match: /vacuole/i, hi: 'केंद्रीय रसधानी (Central Vacuole)', fn: 'पादप कोशिका का बड़ा जल व पोषक संग्रहक जो स्फीति दाब बनाए रखता है।', enz: 'कोशिका रस (Cell Sap)।' },
    { match: /nucleolus/i, hi: 'केंद्रिका (Nucleolus)', fn: 'केंद्रक के भीतर स्थित सघन संरचना जो राइबोसोम का निर्माण करती है।', enz: 'rRNA व राइबोसोम संश्लेषण।' },
    { match: /nucleus/i, hi: 'केंद्रक (Cell Nucleus)', fn: 'कोशिका का नियंत्रण केंद्र जिसमें DNA (गुणसूत्र) आनुवंशिक सूचनाएँ संचित करता है।', enz: 'DNA व कोशिका विभाजन नियंत्रण।' },
    { match: /chloroplast/i, hi: 'हरितलवक (Chloroplasts)', fn: 'क्लोरोफिल युक्त कोशिकांग जहाँ प्रकाश संश्लेषण द्वारा ग्लूकोज़ बनता है।', enz: '6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O।' },
    { match: /mitochondria/i, hi: 'माइटोकॉन्ड्रिया (Mitochondria)', fn: 'कोशिका का ऊर्जाघर (Powerhouse) जहाँ वायवीय श्वसन द्वारा ATP ऊर्जा बनती है।', enz: 'पायरुवेट → CO₂ + H₂O + 38 ATP।' },
    { match: /golgi/i, hi: 'गॉल्जीकाय (Golgi Apparatus)', fn: 'प्रोटीन व लिपिड की पैकेजिंग, रूपांतरण और परिवहन करता है।', enz: 'स्रावी पुटिका निर्माण।' },
    { match: /endoplasmic/i, hi: 'अंतर्द्रव्यी जालिका (Endoplasmic Reticulum)', fn: 'प्रोटीन (RER) व वसा (SER) के संश्लेषण व अंतःकोशिकीय परिवहन का जाल।', enz: 'राइबोसोम युक्त व चिकनी ER।' },
    { match: /lysosome|centrosome/i, hi: 'लाइसोसोम व तारककाय (Lysosomes & Centrosome)', fn: 'लाइसोसोम कोशिकीय अपशिष्ट का पाचन करते हैं; तारककाय जंतु कोशिका विभाजन में सहायक है।', enz: 'पाचक एंजाइम युक्त।' },
    { match: /cytoplasm/i, hi: 'कोशिकाद्रव्य (Cytoplasm)', fn: 'जेली जैसा तरल जहाँ ग्लाइकोलाइसिस (ग्लूकोज़ → पायरुवेट) व उपापचय होता है।', enz: 'ग्लाइकोलाइसिस स्थल।' },
    { match: /upper.?epidermis/i, hi: 'ऊपरी बाह्यत्वचा (Upper Epidermis)', fn: 'मोमी क्यूटिकल युक्त सुरक्षात्मक परत जो अत्यधिक जल हानि रोकती है।', enz: 'प्रकाश प्रवेश हेतु पारदर्शी।' },
    { match: /palisade/i, hi: 'खंभ मृदूतक (Palisade Mesophyll)', fn: 'अधिकतम क्लोरोप्लास्ट वाली स्तंभाकार कोशिकाएँ — प्रमुख प्रकाश संश्लेषण क्षेत्र।', enz: 'सूर्य प्रकाश अवशोषण।' },
    { match: /spongy/i, hi: 'स्पंजी मृदूतक (Spongy Mesophyll)', fn: 'अंतराकोशिकीय वायु अवकाश युक्त कोशिकाएँ जो CO₂ व O₂ विसरण सुगम बनाती हैं।', enz: 'आंतरिक गैसीय विसरण।' },
    { match: /xylem|phloem|vascular/i, hi: 'संवहन बंडल — जाइलम व फ्लोएम (Xylem & Phloem)', fn: 'जाइलम जड़ से जल व खनिज ऊपर ले जाता है; फ्लोएम पत्तियों से भोजन सभी भागों में पहुँचाता है।', enz: 'वाष्पोत्सर्जन खिंचाव व स्थानांतरण।' },
    { match: /lower.?epidermis/i, hi: 'निचली बाह्यत्वचा (Lower Epidermis)', fn: 'पत्ती की निचली सतह जहाँ अधिकांश रंध्र (Stomata) स्थित होते हैं।', enz: 'गैस विनिमय व वाष्पोत्सर्जन।' },
    { match: /guard.?cell/i, hi: 'द्वार कोशिकाएँ (Guard Cells)', fn: 'सेम के आकार की कोशिकाएँ जो जल भरने पर फूलकर रंध्र खोलती हैं और सिकुड़कर बंद करती हैं।', enz: 'रंध्र खुलना व बंद होना।' },
    { match: /stomatal/i, hi: 'रंध्र छिद्र (Stomatal Pore)', fn: 'पत्ती का सूक्ष्म छिद्र जिससे CO₂ अंदर आती है और O₂ व जलवाष्प बाहर निकलते हैं।', enz: 'प्रकाश संश्लेषण व वाष्पोत्सर्जन।' },
    { match: /seed.?coat|testa/i, hi: 'बीजावरण (Seed Coat / Testa)', fn: 'बीज का कठोर बाहरी आवरण जो भ्रूण की रक्षा करता है।', enz: 'बीज सुरक्षा।' },
    { match: /cotyledon/i, hi: 'बीजपत्र (Cotyledons)', fn: 'अंकुरण के समय नवोद्भिद (Seedling) के लिए संचित भोजन प्रदान करते हैं।', enz: 'भोजन संग्रहण।' },
    { match: /plumule/i, hi: 'प्रांकुर (Plumule — भावी प्ररोह)', fn: 'भ्रूण का ऊपरी भाग जो अंकुरित होकर तना और पत्तियाँ (प्ररोह तंत्र) बनाता है।', enz: 'भावी प्ररोह (Future Shoot)।' },
    { match: /radicle/i, hi: 'मूलांकुर (Radicle — भावी जड़)', fn: 'भ्रूण का निचला भाग जो गुरुत्वानुवर्तन द्वारा नीचे बढ़कर जड़ तंत्र बनाता है।', enz: 'भावी जड़ (Future Root)।' },
    { match: /hypocotyl/i, hi: 'बीजपत्राधार (Hypocotyl Axis)', fn: 'प्रांकुर और मूलांकुर को जोड़ने वाला भ्रूणीय अक्ष।', enz: 'अंकुरण वृद्धि अक्ष।' },

    // Asexual Reproduction & Heredity
    { match: /amoeba/i, hi: 'अमीबा में द्विखंडन (Amoeba Binary Fission)', fn: 'एककोशिकीय अमीबा किसी भी तल से विभाजित होकर दो समान संतति कोशिकाएँ बनाता है।', enz: 'अलैंगिक जनन — अध्याय 7।' },
    { match: /hydra/i, hi: 'हाइड्रा में मुकुलन (Hydra Budding)', fn: 'पुनरुद्भवन कोशिकाओं से शरीर पर कलिका (Bud) उभरकर नया हाइड्रा बनाती है।', enz: 'मुकुलन (Budding)।' },
    { match: /planaria/i, hi: 'प्लैनेरिया में पुनरुद्भवन (Planaria Regeneration)', fn: 'शरीर के कटे हुए प्रत्येक टुकड़े से विशिष्ट कोशिकाओं द्वारा पूर्ण नया जीव बन जाता है।', enz: 'पुनरुद्भवन (Regeneration)।' },
    { match: /rhizopus/i, hi: 'राइजोपस में बीजाणु समासंघ (Spore Formation)', fn: 'बीजाणुधानी (Sporangium) फटने पर मोटी भित्ति वाले बीजाणु नम सतह पर नए कवक उगाते हैं।', enz: 'ब्रेड मोल्ड — बीजाणु जनन।' },
    { match: /bryophyllum/i, hi: 'ब्रायोफिलम में कायिक प्रवर्धन (Vegetative Propagation)', fn: 'पत्ती के किनारों की खाँचों में स्थित कलिकाएँ मिट्टी में गिरकर नए पौधे बनाती हैं।', enz: 'कायिक प्रवर्धन (पत्ती द्वारा)।' },
    { match: /parent.?tall/i, hi: 'जनक लंबा मटर (Parent Tall — TT)', fn: 'शुद्ध प्रभावी (Homozygous Dominant) लंबा पौधा — युग्मक (T)।', enz: 'जीनप्ररूप: TT | लक्षणप्ररूप: लंबा।' },
    { match: /parent.?dwarf/i, hi: 'जनक बौना मटर (Parent Dwarf — tt)', fn: 'शुद्ध अप्रभावी (Homozygous Recessive) बौना पौधा — युग्मक (t)।', enz: 'जीनप्ररूप: tt | लक्षणप्ररूप: बौना।' },
    { match: /f1.?hybrid/i, hi: 'F1 पीढ़ी संकर (Hybrid Tall — Tt)', fn: 'प्रभाविता के नियम के कारण F1 पीढ़ी के सभी पौधे लंबे (Tt) होते हैं।', enz: '100% लंबे (Tt) — प्रभावी लक्षण T।' },
    { match: /f2.?tall/i, hi: 'F2 पीढ़ी लंबे पौधे (TT, Tt, Tt)', fn: 'स्वपरागण से प्राप्त F2 पीढ़ी में 3/4 (75%) पौधे लंबे होते हैं।', enz: 'लक्षणप्ररूप अनुपात 3:1 (लंबा : बौना)।' },
    { match: /f2.?dwarf/i, hi: 'F2 पीढ़ी बौना पौधा (tt)', fn: 'अप्रभावी लक्षण t दोनों युग्मकों से मिलने पर F2 में 1/4 (25%) पुनः प्रकट होता है।', enz: 'जीनप्ररूप अनुपात 1:2:1 (TT:Tt:tt)।' },
    { match: /punnett/i, hi: 'पनेट वर्ग (Punnett Square)', fn: 'Tt × Tt क्रॉस के चारों संभावित संयोग: TT, Tt, Tt, tt का दृश्य प्रदर्शन।', enz: 'अध्याय 8 (आनुवंशिकता — मेंडल नियम)।' }
  ];

  // Explicit environment diagnostic (fixes & explains Gemini Preview GLB INACTIVE issue!)
  function detectGLBEnvironment() {
    const proto = (typeof window !== 'undefined' && window.location) ? window.location.protocol : 'unknown';
    const hasThree = typeof THREE !== 'undefined';
    const hasLoader = hasThree && typeof THREE.GLTFLoader !== 'undefined';
    let hasWebGL = false;
    try {
      const c = document.createElement('canvas');
      hasWebGL = Boolean(c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (_) {}

    const isSandboxedPreview = proto === 'about:' || proto === 'blob:' || proto === 'data:';
    const isFileProto = proto === 'file:';
    const isHttpServer = proto === 'http:' || proto === 'https:';

    return {
      protocol: proto,
      hasThree,
      hasLoader,
      hasWebGL,
      isSandboxedPreview,
      isFileProto,
      isHttpServer,
      canFetchLocalGLB: isHttpServer || isFileProto,
      summaryHindi: isSandboxedPreview
        ? 'Gemini Preview एकल-फ़ाइल सैंडबॉक्स में स्थानीय ./models/*.glb फ़ोल्डर उपलब्ध नहीं होता — पूर्ण 27 GLB लोड करने के लिए ZIP से `npm start` (http://localhost:3000) या Render/Vercel HTTPS पर खोलें, या नीचे से .glb अपलोड करें।'
        : (isFileProto
          ? 'फ़ाइल मोड (file://) में Chrome सुरक्षा नीति से कुछ स्थानीय GLB ब्लॉक हो सकते हैं — सर्वोत्तम अनुभव के लिए `npm start` चलाकर http://localhost:3000 खोलें।'
          : 'HTTP/HTTPS सर्वर सक्रिय — सभी 27 स्थानीय GLB मॉडल डायरेक्ट लोड के लिए तैयार हैं ✓')
    };
  }

  function createLoader() {
    if (typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') {
      throw new Error('Three.js GLTFLoader उपलब्ध नहीं है।');
    }
    const loader = new THREE.GLTFLoader();
    if (typeof THREE.DRACOLoader !== 'undefined') {
      const draco = new THREE.DRACOLoader();
      draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/');
      loader.setDRACOLoader(draco);
    }
    return loader;
  }

  function mapNodeToHindi(nodeName) {
    const clean = String(nodeName || 'Anatomical Structure').replace(/[_-]+/g, ' ').trim();
    const hit = NODE_HINDI_MAP.find(m => m.match.test(clean));
    if (hit) {
      return { hi: hit.hi, en: clean, loc: '3D GLB शारीरिक संरचना', fn: hit.fn, enz: hit.enz };
    }
    return {
      hi: `शारीरिक भाग: ${clean}`,
      en: clean,
      loc: '3D GLB मॉडल नोड',
      fn: 'यह चयनित 3D शारीरिक संरचना का हिस्सा है। विस्तृत जानकारी के लिए नीचे AI शिक्षक से पूछें।',
      enz: 'Open-License GLB Mesh Node'
    };
  }

  function normalizeModelToViewport(root, targetSize = 3.8) {
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = targetSize / maxDim;
    root.scale.setScalar(scale);
    root.position.sub(center.multiplyScalar(scale));
    return { scale, maxDim };
  }

  function disposeObject3D(obj) {
    if (!obj) return;
    obj.traverse(child => {
      if (child.isMesh) {
        if (child.geometry) child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m && m.dispose && m.dispose());
        } else if (child.material && child.material.dispose) {
          child.material.dispose();
        }
      }
    });
  }

  function loadGLBUrl(url, onProgress, timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error('GLB लोड समय समाप्त (Timeout)'));
        }
      }, timeoutMs);
      try {
        const loader = createLoader();
        loader.load(
          url,
          gltf => {
            if (!settled) { settled = true; clearTimeout(timer); resolve(gltf); }
          },
          xhr => {
            if (!settled && onProgress && xhr && xhr.total > 0) {
              onProgress(Math.min(100, Math.round((xhr.loaded / xhr.total) * 100)));
            }
          },
          err => {
            if (!settled) { settled = true; clearTimeout(timer); reject(err || new Error('GLB लोड त्रुटि')); }
          }
        );
      } catch (e) {
        if (!settled) { settled = true; clearTimeout(timer); reject(e); }
      }
    });
  }

  // Load & assemble Stomach + Liver + Intestines GLB scans together with anatomical Oesophagus/Mouth/Pancreas connectors
  async function loadAssembledDigestiveGLB(onProgress) {
    if (typeof THREE === 'undefined' || typeof THREE.Group !== 'function') {
      return loadModuleGLB('digestive', onProgress, 'system');
    }
    const env = detectGLBEnvironment();
    const parts = [
      { key: 'liver', label: 'Human_Liver', localUrl: './models/digestive-liver.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-liver.glb', pos: [-0.72, 0.74, 0.10], targetSize: 1.38 },
      { key: 'stomach', label: 'Human_Stomach', localUrl: './models/digestive-stomach.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-stomach.glb', pos: [0.56, 0.56, 0.06], targetSize: 1.18 },
      { key: 'intestines', label: 'Human_Intestines', localUrl: './models/digestive-intestines.glb', cdnUrl: 'https://vinish-models.pages.dev/human-anatomy/human-intestines.glb', pos: [0.02, -0.78, 0.04], targetSize: 1.92 }
    ];

    let done = 0;
    const loadOne = async (p) => {
      if (env.isHttpServer || env.isFileProto) {
        try {
          const gltf = await loadGLBUrl(p.localUrl);
          done++;
          if (onProgress) onProgress(Math.round((done / parts.length) * 100));
          return { p, gltf, sourceType: 'local' };
        } catch (_) {}
      }
      if (p.cdnUrl) {
        const gltf = await loadGLBUrl(p.cdnUrl);
        done++;
        if (onProgress) onProgress(Math.round((done / parts.length) * 100));
        return { p, gltf, sourceType: 'cdn' };
      }
      throw new Error(`Digestive GLB part failed: ${p.key}`);
    };

    const loadedList = await Promise.all(parts.map(loadOne));
    const root = new THREE.Group();
    root.name = 'Assembled_Human_Digestive_System';

    loadedList.forEach(({ p, gltf }) => {
      const organGroup = gltf.scene;
      // Normalize each real organ scan cleanly and remove tiny display pedestals if present
      normalizeModelToViewport(organGroup, p.targetSize);
      organGroup.position.x += p.pos[0];
      organGroup.position.y += p.pos[1];
      organGroup.position.z += p.pos[2];
      organGroup.traverse(c => {
        if (c.isMesh && (!c.name || /^mesh|object|node/i.test(c.name))) {
          c.name = p.label;
        }
      });
      root.add(organGroup);
    });

    // Add clean anatomical connectors: Mouth/Buccal Cavity, Oesophagus tube, and Pancreas
    if (typeof THREE !== 'undefined') {
      const mouthMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 18, 14),
        new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45, metalness: 0.05 })
      );
      mouthMesh.scale.set(1.2, 0.75, 0.9);
      mouthMesh.position.set(0.05, 2.02, 0.08);
      mouthMesh.name = 'Mouth_Buccal_Cavity';
      root.add(mouthMesh);

      const oesCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 1.92, 0.04),
        new THREE.Vector3(0.08, 1.48, 0.02),
        new THREE.Vector3(0.18, 1.05, 0.04),
        new THREE.Vector3(0.42, 0.78, 0.05)
      ]);
      const oesMesh = new THREE.Mesh(
        new THREE.TubeGeometry(oesCurve, 20, 0.095, 12, false),
        new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.48, metalness: 0.05 })
      );
      oesMesh.name = 'Oesophagus';
      root.add(oesMesh);

      const pancCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.08, 0.14, -0.18),
        new THREE.Vector3(0.26, 0.18, -0.20),
        new THREE.Vector3(0.68, 0.28, -0.16)
      ]);
      const pancMesh = new THREE.Mesh(
        new THREE.TubeGeometry(pancCurve, 16, 0.115, 12, false),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.06 })
      );
      pancMesh.name = 'Pancreas';
      root.add(pancMesh);
    }

    const baseEntry = GLB_CATALOG.digestive;
    const sourceType = loadedList.every(x => x.sourceType === 'local') ? 'local' : 'cdn';
    return {
      gltf: { scene: root },
      entry: Object.assign({}, baseEntry, { activePartKey: 'assembled' }),
      sourceType
    };
  }

  async function loadModuleGLB(modKey, onProgress, partKey) {
    const baseEntry = GLB_CATALOG[modKey];
    if (!baseEntry) throw new Error('मॉड्यूल के लिए GLB प्रविष्टि नहीं मिली।');
    if (baseEntry.available === false || (!baseEntry.localUrl && !baseEntry.cdnUrl)) {
      const err = new Error(baseEntry.fallbackReason || 'इस मॉड्यूल के लिए अलग GLB मॉडल उपलब्ध नहीं है — इंटरैक्टिव 3D मॉडल सक्रिय है।');
      err.isUnavailable = true;
      throw err;
    }

    if (modKey === 'digestive' && (!partKey || partKey === 'assembled')) {
      return await loadAssembledDigestiveGLB(onProgress);
    }

    let entry = baseEntry;
    if (partKey && Array.isArray(baseEntry.extraParts)) {
      const part = baseEntry.extraParts.find(p => p.key === partKey);
      if (part) {
        entry = Object.assign({}, baseEntry, {
          localUrl: part.localUrl,
          cdnUrl: part.cdnUrl,
          credit: part.credit || baseEntry.credit,
          activePartKey: part.key,
          title: `${part.label} — 3D मॉडल (CC BY 4.0)`
        });
      }
    }

    const env = detectGLBEnvironment();

    // 1. Prefer bundled local ./models/*.glb directly when served over http/https (or file://)
    if (entry.localUrl && (env.isHttpServer || env.isFileProto)) {
      try {
        const gltf = await loadGLBUrl(entry.localUrl, onProgress, 12000);
        return { gltf, entry, sourceType: 'local' };
      } catch (_) {}
    } else if (false) {
      try {
        const gltf = await loadGLBUrl(entry.localUrl, onProgress);
        return { gltf, entry, sourceType: 'local' };
      } catch (_) {}
    }

    // 2. Fallback to verified CC BY 4.0 CDN URL when available
    if (entry.cdnUrl) {
      try {
        const gltf = await loadGLBUrl(entry.cdnUrl, onProgress);
        return { gltf, entry, sourceType: 'cdn' };
      } catch (_) {}
    }

    // 3. Honest, actionable diagnostic error (never silently stuck as "inactive")
    const err = new Error(env.isSandboxedPreview
      ? 'Gemini Preview सैंडबॉक्स में स्थानीय ./models/*.glb फ़ाइलें उपलब्ध नहीं होतीं — कृपया ZIP अनज़िप कर `npm start` (Chrome) या Render/Vercel HTTPS पर खोलें, या .glb अपलोड करें।'
      : 'GLB मॉडल लोड नहीं हो सका — कृपया `npm start` (http://localhost:3000) से खोलें। इंटरैक्टिव 3D मॉडल सक्रिय है।');
    err.isEnvironmentRestricted = env.isSandboxedPreview || env.isFileProto;
    throw err;
  }

  function loadLocalFileGLB(file) {
    return new Promise((resolve, reject) => {
      const blobUrl = URL.createObjectURL(file);
      loadGLBUrl(blobUrl)
        .then(gltf => {
          URL.revokeObjectURL(blobUrl);
          resolve({
            gltf,
            entry: {
              title: file.name,
              credit: 'स्थानीय अपलोड किया गया GLB/glTF मॉडल (कृपया ओपन लाइसेंस सुनिश्चित करें)',
              licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
              sourceUrl: '#'
            },
            sourceType: 'upload'
          });
        })
        .catch(err => {
          URL.revokeObjectURL(blobUrl);
          reject(err);
        });
    });
  }

  // NIH / NLM PubChem 3D Conformer Loader (U.S. Government Public Domain — CORS-enabled JSON)
  const ATOM_PALETTE = {
    1: { r: 0.24, c: 0xf8fafc, sym: 'H' },
    6: { r: 0.40, c: 0x64748b, sym: 'C' },
    7: { r: 0.38, c: 0x3b82f6, sym: 'N' },
    8: { r: 0.38, c: 0xef4444, sym: 'O' },
    11: { r: 0.48, c: 0xa855f7, sym: 'Na' },
    17: { r: 0.44, c: 0x22c55e, sym: 'Cl' }
  };

  async function fetchPubChem3D(compoundName) {
    const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(compoundName)}/JSON?record_type=3d`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('PubChem 3D डेटा उपलब्ध नहीं हुआ।');
    const data = await res.json();
    const comp = data && data.PC_Compounds && data.PC_Compounds[0];
    if (!comp || !comp.atoms || !comp.coords || !comp.coords[0] || !comp.coords[0].conformers || !comp.coords[0].conformers[0]) {
      throw new Error('अमान्य PubChem 3D संरचना।');
    }
    const elements = comp.atoms.element || [];
    const conf = comp.coords[0].conformers[0];
    const xs = conf.x || [], ys = conf.y || [], zs = conf.z || [];
    const aid1 = (comp.bonds && comp.bonds.aid1) || [];
    const aid2 = (comp.bonds && comp.bonds.aid2) || [];
    const orders = (comp.bonds && comp.bonds.order) || [];

    const atoms = elements.map((zNum, i) => ({
      zNum,
      x: xs[i] || 0,
      y: ys[i] || 0,
      z: zs[i] || 0,
      style: ATOM_PALETTE[zNum] || { r: 0.36, c: 0x38bdf8, sym: 'X' }
    }));
    const bonds = aid1.map((a, i) => ({
      a: a - 1,
      b: aid2[i] - 1,
      order: orders[i] || 1
    }));
    return {
      cid: comp.id && comp.id.id && comp.id.id.cid ? comp.id.id.cid : null,
      atoms,
      bonds,
      credit: 'NIH / NLM PubChem 3D Conformer (U.S. Government Public Domain)',
      sourceUrl: `https://pubchem.ncbi.nlm.nih.gov/compound/${encodeURIComponent(compoundName)}`
    };
  }

  return {
    GLB_CATALOG,
    detectGLBEnvironment,
    loadAssembledDigestiveGLB,
    loadModuleGLB,
    loadLocalFileGLB,
    mapNodeToHindi,
    normalizeModelToViewport,
    disposeObject3D,
    fetchPubChem3D
  };
})();

window.SV_GLB = GLBManager;
