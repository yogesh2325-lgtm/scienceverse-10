
async function svStartCameraAR(title) {
  const old = document.getElementById("sv-cam-ar-overlay");
  if (old) old.remove();
  const overlay = document.createElement("div");
  overlay.id = "sv-cam-ar-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column;";
  const video = document.createElement("video");
  video.autoplay = true;
  video.playsInline = true;
  video.muted = true;
  video.style.cssText = "width:100%;height:100%;object-fit:cover;";
  const bar = document.createElement("div");
  bar.style.cssText = "position:absolute;top:14px;left:14px;right:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;z-index:2;";
  const badge = document.createElement("span");
  badge.textContent = "CAMERA AR: " + (title || "3D Model");
  badge.style.cssText = "background:rgba(0,0,0,0.7);color:#fff;padding:6px 12px;border-radius:999px;font-size:12px;";
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "Exit AR";
  closeBtn.style.cssText = "background:#ef4444;color:#fff;border:none;padding:8px 14px;border-radius:999px;font-size:13px;";
  let stream = null;
  closeBtn.onclick = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    overlay.remove();
  };
  bar.append(badge, closeBtn);
  overlay.append(video, bar);
  document.body.appendChild(overlay);
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    video.srcObject = stream;
  } catch (e) {
    badge.textContent = "Camera permission needed — 3D view ready";
  }
}

// SCIENCEVERSE 10 — 3D Human Biology Lab (Three.js WebGL)
// ==================== 3D BIOLOGY LAB (THREE.JS WEBGL) ====================
  const BIO_DATA = {
    digestive: {
      title: 'मानव पाचन तंत्र (Digestive System)',
      stepTexts: [
        '1. मुखगुहा में दाँत भोजन चबाते हैं और लार एमाइलेज स्टार्च को शर्करा में बदलता है।',
        '2. ग्रासनली में क्रमाकुंचन गति से भोजन आमाशय तक पहुँचता है।',
        '3. आमाशय में HCl जीवाणु मारता है और पेप्सिन प्रोटीन का पाचन शुरू करता है।',
        '4. यकृत का पित्त रस वसा का इमल्सीकरण और अग्न्याशय रस पाचन पूरा करता है।',
        '5. छोटी आँत के रसांकुर (Villi) पचे हुए पोषक तत्वों का रक्त में अवशोषण करते हैं।',
        '6. बड़ी आँत अतिरिक्त जल सोखती है और अपशिष्ट मलाशय द्वारा बाहर निकलता है।'
      ],
      organs: [
        { id: 'mouth', hi: 'मुख एवं लार ग्रंथियाँ', en: 'Mouth & Salivary Glands', loc: 'चेहरे का निचला भाग', fn: 'भोजन को चबाकर छोटा करना और पाचन की शुरुआत करना।', enz: 'लार एमाइलेज (Salivary Amylase) — स्टार्च को माल्टोज़ शर्करा में तोड़ता है।', pos: [0, 2.75, 0.2], explode: [0, 0.9, 0.3], color: 0xf472b6 },
        { id: 'oesophagus', hi: 'ग्रासनली', en: 'Oesophagus', loc: 'गले से आमाशय तक वक्ष के मध्य', fn: 'क्रमाकुंचन (Peristalsis) गति द्वारा भोजन को मुख से आमाशय तक ले जाना।', enz: 'कोई पाचक एंजाइम नहीं; केवल श्लेष्मा (Mucus) भोजन को चिकना बनाती है।', pos: [0, 1.85, 0], explode: [0, 0.55, 0], color: 0xfb7185 },
        { id: 'liver', hi: 'यकृत', en: 'Liver', loc: 'उदर के दाएँ ऊपरी भाग में', fn: 'शरीर की सबसे बड़ी ग्रंथि; पित्त रस का निर्माण और विषैले पदार्थों का निराकरण।', enz: 'पित्त रस (Bile Juice) — माध्यम को क्षारीय बनाता है और वसा का इमल्सीकरण करता है।', pos: [-0.75, 0.85, 0.15], explode: [-0.9, 0.3, 0.35], color: 0x991b1b },
        { id: 'gallbladder', hi: 'पित्ताशय', en: 'Gallbladder', loc: 'यकृत के ठीक नीचे', fn: 'यकृत द्वारा निर्मित पित्त रस का भंडारण और सांद्रण करना।', enz: 'पित्त लवणों को छोटी आँत (ग्रहणी) में छोड़ता है।', pos: [-0.55, 0.38, 0.45], explode: [-0.95, 0.0, 0.65], color: 0x16a34a },
        { id: 'stomach', hi: 'आमाशय', en: 'Stomach', loc: 'उदर के बाएँ ऊपरी भाग में (J-आकार)', fn: 'भोजन का 3–4 घंटे मंथन व आंशिक पाचन करना।', enz: 'जठर रस: HCl (अम्लीय माध्यम), पेप्सिन (प्रोटीन पाचन), श्लेष्मा (भित्ति की रक्षा)।', pos: [0.55, 0.72, 0.12], explode: [0.85, 0.25, 0.3], color: 0xe11d48 },
        { id: 'pancreas', hi: 'अग्न्याशय', en: 'Pancreas', loc: 'आमाशय के ठीक नीचे पत्तीनुमा ग्रंथि', fn: 'पाचक रस (बहिःस्रावी) व इंसुलिन हार्मोन (अंतःस्रावी) दोनों का स्राव।', enz: 'ट्रिप्सिन (प्रोटीन), लाइपेज (इमल्सीकृत वसा), एमाइलेज (कार्बोहाइड्रेट)।', pos: [0.15, 0.15, -0.1], explode: [0.4, -0.1, -0.55], color: 0xf59e0b },
        { id: 'small_intestine', hi: 'छोटी आँत', en: 'Small Intestine', loc: 'उदर के मध्य भाग में कुंडलित नली (~6 मीटर)', fn: 'कार्बोहाइड्रेट, प्रोटीन व वसा का पूर्ण पाचन और पोषक तत्वों का अवशोषण।', enz: 'आंत्र रस + रसांकुर (Villi) जो रक्त वाहिकाओं में पोषक तत्व अवशोषित करते हैं।', pos: [0, -0.85, 0.18], explode: [0, -0.35, 0.7], color: 0xf97316 },
        { id: 'large_intestine', hi: 'बड़ी आँत', en: 'Large Intestine', loc: 'छोटी आँत के चारों ओर फ्रेम के रूप में', fn: 'अपचित भोजन से अतिरिक्त जल और खनिज लवणों का अवशोषण।', enz: 'कोई पाचक एंजाइम नहीं; मल निर्माण में सहायक।', pos: [0, -0.85, -0.12], explode: [0, -0.4, -0.55], color: 0xc2410c },
        { id: 'rectum', hi: 'मलाशय एवं गुदा', en: 'Rectum & Anus', loc: 'बड़ी आँत का अंतिम निचला सिरा', fn: 'अपचित ठोस अपशिष्ट (मल) का अस्थायी संग्रहण और गुदा अवरोधिनी द्वारा निष्कासन।', enz: 'अवरोधिनी पेशी (Anal Sphincter) द्वारा नियंत्रित।', pos: [0, -2.2, 0], explode: [0, -0.95, 0], color: 0x9a3412 }
      ]
    },
    respiratory: {
      title: 'मानव श्वसन तंत्र (Respiratory System)',
      stepTexts: [
        'अंतःश्वसन (Inhalation): डायाफ्राम चपटा होकर नीचे जाता है, पसलियाँ ऊपर उठती हैं और फेफड़ों में O₂ भरती है।',
        'कूपिकाओं (Alveoli) में विसरण द्वारा O₂ रक्त में और CO₂ फेफड़ों में आती है।',
        'उच्छ्वसन (Exhalation): डायाफ्राम पुनः गुंबदाकार ऊपर उठता है और CO₂ बाहर निकलती है।'
      ],
      organs: [
        { id: 'nose', hi: 'नासिका एवं नासा गुहा', en: 'Nose & Nasal Cavity', loc: 'चेहरे के मध्य ऊपर', fn: 'वायु को शरीर में लेना, छानना, नम और गर्म करना।', enz: 'महीन बाल व श्लेष्मा धूलकणों और रोगाणुओं को रोकते हैं।', pos: [0, 2.6, 0.25], explode: [0, 0.85, 0.3], color: 0x38bdf8 },
        { id: 'pharynx', hi: 'ग्रसनी एवं कंठ (लैरिंक्स)', en: 'Pharynx & Larynx', loc: 'गले का ऊपरी भाग', fn: 'वायु का साझा मार्ग और ध्वनि उत्पादन (स्वर यंत्र)।', enz: 'एपिग्लॉटिस भोजन को श्वासनली में जाने से रोकता है।', pos: [0, 1.95, 0.05], explode: [0, 0.55, 0.1], color: 0x0ea5e9 },
        { id: 'trachea', hi: 'श्वासनली', en: 'Trachea (Windpipe)', loc: 'कंठ से वक्ष गुहा तक', fn: 'वायु को फेफड़ों तक पहुँचाने वाली मुख्य नली।', enz: 'C-आकार के उपास्थि वलय (Cartilage Rings) इसे पिचकने से रोकते हैं।', pos: [0, 1.15, 0], explode: [0, 0.35, 0], color: 0x22d3ee },
        { id: 'bronchi', hi: 'श्वसनी एवं श्वसनिकाएँ', en: 'Bronchi & Bronchioles', loc: 'फेफड़ों के भीतर शाखित नलियाँ', fn: 'श्वासनली से वायु को दोनों फेफड़ों की सूक्ष्म कूपिकाओं तक बाँटना।', enz: 'सूक्ष्म शाखाओं द्वारा वायु का समान वितरण।', pos: [0, 0.35, 0.1], explode: [0, 0.1, 0.45], color: 0x67e8f9 },
        { id: 'lungs', hi: 'फेफड़े (दायाँ व बायाँ)', en: 'Left & Right Lungs', loc: 'वक्ष गुहा में हृदय के दोनों ओर', fn: 'गैसीय विनिमय (O₂ ग्रहण और CO₂ त्याग) का मुख्य अंग।', enz: 'लाखों कूपिकाएँ (~80 m² सतही क्षेत्रफल) बनाती हैं।', pos: [0.95, 0.15, 0], explode: [0.85, 0, 0], color: 0xfb7185 },
        { id: 'alveoli', hi: 'कूपिकाएँ (Alveoli)', en: 'Alveoli (Air Sacs)', loc: 'श्वसनिकाओं के अंतिम सिरों पर गुब्बारे जैसी संरचनाएँ', fn: 'रक्त केशिकाओं के साथ O₂ व CO₂ का प्रत्यक्ष आदान-प्रदान।', enz: 'हीमोग्लोबिन O₂ से जुड़कर ऑक्सीहीमोग्लोबिन बनाता है।', pos: [-0.95, -0.35, 0.45], explode: [-0.95, -0.2, 0.55], color: 0xfda4af },
        { id: 'diaphragm', hi: 'डायाफ्राम', en: 'Diaphragm', loc: 'फेफड़ों के ठीक नीचे गुंबदाकार पेशीय पर्दा', fn: 'अंतःश्वसन में चपटा होकर और उच्छ्वसन में ऊपर उठकर वक्ष आयतन बदलना।', enz: 'दाबांतर उत्पन्न करके साँस लेने की प्रक्रिया चलाता है।', pos: [0, -1.35, 0], explode: [0, -0.85, 0], color: 0xa78bfa }
      ]
    },
    circulatory: {
      title: 'मानव परिसंचरण तंत्र — दोहरा परिसंचरण (Double Circulation)',
      stepTexts: [
        'फुफ्फुसीय परिसंचरण: दायाँ निलय विऑक्सीजनित (नीला) रक्त फुफ्फुस धमनी द्वारा फेफड़ों में भेजता है।',
        'फेफड़ों से शुद्ध ऑक्सीजनित (लाल) रक्त फुफ्फुस शिरा द्वारा बाएँ आलिंद में आता है।',
        'दैहिक परिसंचरण: बायाँ निलय महाधमनी द्वारा शुद्ध रक्त पूरे शरीर की कोशिकाओं में पंप करता है।'
      ],
      organs: [
        { id: 'ra', hi: 'दायाँ आलिंद (Right Atrium)', en: 'Right Atrium', loc: 'हृदय का दायाँ ऊपरी कोष्ठ', fn: 'महाशिरा (Vena Cava) से पूरे शरीर का विऑक्सीजनित रक्त ग्रहण करना।', enz: 'त्रिवलन कपाट से रक्त दाएँ निलय में भेजता है।', pos: [-0.55, 0.65, 0.25], explode: [-0.7, 0.45, 0.3], color: 0x3b82f6 },
        { id: 'rv', hi: 'दायाँ निलय (Right Ventricle)', en: 'Right Ventricle', loc: 'हृदय का दायाँ निचला कोष्ठ', fn: 'विऑक्सीजनित रक्त को फुफ्फुस धमनी द्वारा फेफड़ों में पंप करना।', enz: 'फुफ्फुसीय परिसंचरण (Pulmonary Circulation) का प्रारंभ।', pos: [-0.45, -0.35, 0.3], explode: [-0.65, -0.45, 0.35], color: 0x2563eb },
        { id: 'la', hi: 'बायाँ आलिंद (Left Atrium)', en: 'Left Atrium', loc: 'हृदय का बायाँ ऊपरी कोष्ठ', fn: 'फुफ्फुस शिरा से फेफड़ों का शुद्ध ऑक्सीजनित रक्त प्राप्त करना।', enz: 'द्विवलन कपाट से रक्त बाएँ निलय में जाता है।', pos: [0.55, 0.65, 0.25], explode: [0.7, 0.45, 0.3], color: 0xef4444 },
        { id: 'lv', hi: 'बायाँ निलय (Left Ventricle)', en: 'Left Ventricle', loc: 'हृदय का बायाँ निचला कोष्ठ (सबसे मोटी पेशीय भित्ति)', fn: 'महाधमनी द्वारा उच्च दाब पर ऑक्सीजनित रक्त पूरे शरीर में पंप करना।', enz: 'दैहिक परिसंचरण (Systemic Circulation) का शक्ति केंद्र।', pos: [0.45, -0.35, 0.3], explode: [0.65, -0.45, 0.35], color: 0xdc2626 },
        { id: 'aorta', hi: 'महाधमनी (Aorta)', en: 'Aorta (Main Artery)', loc: 'बाएँ निलय से ऊपर निकलकर चाप बनाती हुई', fn: 'शुद्ध ऑक्सीजनित रक्त को शरीर के सभी अंगों तक पहुँचाना।', enz: 'धमनियों की भित्ति मोटी व लचीली होती है (उच्च रक्तदाब हेतु)।', pos: [0.2, 1.55, 0], explode: [0.3, 0.85, 0], color: 0xf43f5e },
        { id: 'venacava', hi: 'महाशिरा (Vena Cava)', en: 'Vena Cava (Main Vein)', loc: 'हृदय के दाईं ओर ऊर्ध्व व निम्न शिरा', fn: 'शरीर के अंगों से CO₂ युक्त रक्त को वापस दाएँ आलिंद में लाना।', enz: 'शिराओं में कपाट (Valves) होते हैं जो रक्त को उल्टा बहने से रोकते हैं।', pos: [-1.05, 1.2, -0.1], explode: [-0.95, 0.6, -0.2], color: 0x60a5fa },
        { id: 'capillaries', hi: 'केशिकाएँ (Capillaries)', en: 'Pulmonary & Systemic Capillaries', loc: 'फेफड़ों व शरीर के ऊतकों के भीतर', fn: 'एक-कोशिकीय पतली भित्ति से रक्त व कोशिकाओं के बीच गैसों व पोषक तत्वों का विनिमय।', enz: 'धमनी और शिरा को आपस में जोड़ती हैं।', pos: [0, -1.75, 0], explode: [0, -0.85, 0], color: 0xa855f7 }
      ]
    },
    excretory: {
      title: 'मानव उत्सर्जन तंत्र व वृक्काणु (Excretory System & Nephron)',
      hasSubmode: true,
      submodeLabels: ['वृक्काणु (3D Nephron) देखें', 'पूर्ण उत्सर्जन तंत्र देखें'],
      stepTexts: [
        '1. गुच्छीय निस्यंदन (Filtration): वृक्क की केशिकागुच्छ (Glomerulus) रक्त से यूरिया, जल, ग्लूकोज़ छानती है।',
        '2. चयनात्मक पुनरावशोषण: वृक्काणु नलिका ग्लूकोज़, अमीनो अम्ल व उपयोगी जल को वापस रक्त में सोख लेती है।',
        '3. मूत्र निर्माण व निष्कासन: शेष यूरियायुक्त द्रव मूत्रवाहिनी द्वारा मूत्राशय में एकत्र होकर बाहर निकलता है।'
      ],
      organs: [
        { id: 'kidney_l', hi: 'वृक्क (किडनी — बायाँ व दायाँ)', en: 'Kidneys (Pair)', loc: 'उदर में रीढ़ की हड्डी के दोनों ओर', fn: 'रक्त से नाइट्रोजनी अपशिष्ट (यूरिया, यूरिक अम्ल) को छानकर मूत्र बनाना।', enz: 'प्रत्येक वृक्क में लगभग 10 लाख निस्यंदन इकाइयाँ (वृक्काणु/Nephrons) होती हैं।', pos: [-1.05, 0.9, 0], explode: [-0.85, 0.35, 0], color: 0xb91c1c },
        { id: 'ureters', hi: 'मूत्रवाहिनी (Ureters)', en: 'Ureters', loc: 'दोनों वृक्कों से मूत्राशय तक पतली नलियाँ', fn: 'वृक्कों में बने मूत्र को मूत्राशय तक पहुँचाना।', enz: 'पेशीय तरंगों द्वारा मूत्र का एकदिशात्मक प्रवाह।', pos: [-0.45, -0.25, 0.1], explode: [-0.4, 0, 0.3], color: 0xfbbf24 },
        { id: 'bladder', hi: 'मूत्राशय (Urinary Bladder)', en: 'Urinary Bladder', loc: 'श्रोणि (Pelvic) क्षेत्र में निचला भाग', fn: 'मूत्र का अस्थायी भंडारण करना जब तक निष्कासन का दाब न बने।', enz: 'पेशीय थैली जो तंत्रिका नियंत्रण में रहती है।', pos: [0, -1.45, 0.15], explode: [0, -0.55, 0.3], color: 0xf59e0b },
        { id: 'urethra', hi: 'मूत्रमार्ग (Urethra)', en: 'Urethra', loc: 'मूत्राशय के निचले सिरे पर', fn: 'संग्रहीत मूत्र को शरीर से बाहर निकालना।', enz: 'अवरोधिनी पेशियों द्वारा नियंत्रित।', pos: [0, -2.2, 0.15], explode: [0, -0.95, 0.3], color: 0xd97706 },
        { id: 'nephron', hi: 'वृक्काणु (Nephron — बोमन संपुट व नलिका)', en: 'Nephron Unit', loc: 'वृक्क के भीतर सूक्ष्म कार्यात्मक इकाई', fn: 'निस्यंदन, चयनात्मक पुनरावशोषण और स्रावण द्वारा शुद्धिकरण।', enz: 'बोमन संपुट → केशिकागुच्छ → कुंडलित नलिका → संग्राहक वाहिनी।', pos: [1.05, 0.9, 0.2], explode: [0.9, 0.35, 0.3], color: 0x38bdf8 }
      ]
    },
    nervous: {
      title: 'मानव तंत्रिका तंत्र व प्रतिवर्ती चाप (Nervous System)',
      stepTexts: [
        '1. उद्दीपन (Stimulus): त्वचा के ग्राही अंग गर्म या नुकीले स्पर्श का अनुभव करते हैं।',
        '2. संवेदी न्यूरॉन (Sensory): विद्युत आवेग तेज़ी से मेरुरज्जु (Spinal Cord) तक जाता है।',
        '3. प्रेरक न्यूरॉन (Motor): मेरुरज्जु से तुरंत आदेश मांसपेशी को जाता है और हाथ हट जाता है।'
      ],
      organs: [
        { id: 'brain', hi: 'मानव मस्तिष्क (अग्र, मध्य, पश्च)', en: 'Human Brain', loc: 'कपाल (Skull) के भीतर सुरक्षित', fn: 'सोचना, स्मृति, ऐच्छिक व अनैच्छिक क्रियाओं तथा शरीर के संतुलन का मुख्य समन्वय केंद्र।', enz: 'प्रमस्तिष्क (सोच), अनुमस्तिष्क (संतुलन), मेडुला (हृदय/श्वसन)।', pos: [0, 1.85, 0], explode: [0, 0.75, 0], color: 0xf472b6 },
        { id: 'spinal', hi: 'मेरुरज्जु (Spinal Cord)', en: 'Spinal Cord', loc: 'कशेरुक दंड (रीढ़) के भीतर', fn: 'मस्तिष्क व शरीर के बीच संकेतों का आदान-प्रदान और त्वरित प्रतिवर्ती क्रियाओं का नियंत्रण।', enz: 'प्रतिवर्ती चाप (Reflex Arc) यहीं बनता है।', pos: [0, -0.35, -0.1], explode: [0, -0.35, -0.3], color: 0x38bdf8 },
        { id: 'neuron', hi: 'तंत्रिका कोशिका (Neuron)', en: 'Neuron (Axon & Dendrites)', loc: 'पूरे शरीर में फैला तंत्रिका जाल', fn: 'सूचनाओं को विद्युत आवेग (Electrical Impulse) के रूप में तेज़ी से संचारित करना।', enz: 'द्रुमिका (ग्रहण) → कोशिकाकाय → तंत्रिकाक्ष (Axon) → सिनेप्स (रासायनिक संकेत)।', pos: [1.35, 0.25, 0.2], explode: [0.95, 0.1, 0.4], color: 0xfbbf24 },
        { id: 'reflex', hi: 'प्रतिवर्ती चाप (Reflex Arc)', en: 'Reflex Arc Pathway', loc: 'ग्राही → मेरुरज्जु → कार्यकर मांसपेशी', fn: 'खतरे की स्थिति में मस्तिष्क की प्रतीक्षा किए बिना सेकंड के अंश में सुरक्षात्मक प्रतिक्रिया।', enz: 'उदाहरण: गर्म बर्तन छूते ही हाथ का अपने आप पीछे हटना।', pos: [-1.35, -0.35, 0.25], explode: [-0.95, -0.2, 0.45], color: 0x22d3ee }
      ]
    },
    eye3d: {
      title: 'मानव नेत्र 3D संरचना (Human Eye 3D Anatomy)',
      stepTexts: [
        '1. प्रकाश किरणें पारदर्शी कॉर्निया और पुतली (Pupil) से होकर नेत्र में प्रवेश करती हैं।',
        '2. पक्ष्माभी पेशियाँ अभिनेत्र लेंस की वक्रता बदलकर (समंजन क्षमता) किरणों को फोकस करती हैं।',
        '3. रेटिना (दृष्टिपटल) पर वास्तविक व उल्टा प्रतिबिंब बनता है और दृक् तंत्रिका संकेत मस्तिष्क को भेजती है।'
      ],
      organs: [
        { id: 'cornea', hi: 'कॉर्निया (स्वच्छ मंडल)', en: 'Cornea', loc: 'नेत्र गोलक का सबसे बाहरी पारदर्शी उभरा भाग', fn: 'नेत्र में प्रवेश करने वाले प्रकाश का अधिकांश अपवर्तन कॉर्निया की बाहरी सतह पर होता है।', enz: 'पारदर्शी सुरक्षात्मक झिल्ली।', pos: [0, 0, 1.55], explode: [0, 0, 0.95], color: 0x38bdf8 },
        { id: 'iris', hi: 'परितारिका एवं पुतली', en: 'Iris & Pupil', loc: 'कॉर्निया के ठीक पीछे रंगीन पेशीय पर्दा', fn: 'परितारिका पुतली के आकार को नियंत्रित करके नेत्र में जाने वाले प्रकाश की मात्रा तय करती है।', enz: 'तेज़ प्रकाश में पुतली सिकुड़ती है, कम प्रकाश में फैलती है।', pos: [0, 0, 1.15], explode: [0, 0.35, 0.6], color: 0x0ea5e9 },
        { id: 'lens', hi: 'अभिनेत्र लेंस (क्रिस्टलीय लेंस)', en: 'Crystalline Lens', loc: 'पुतली के ठीक पीछे लचीला उत्तल लेंस', fn: 'निकट और दूर की वस्तुओं का स्पष्ट प्रतिबिंब रेटिना पर बनाने हेतु फोकस दूरी समायोजित करता है।', enz: 'पक्ष्माभी पेशियों (Ciliary Muscles) द्वारा समंजन क्षमता।', pos: [0, 0, 0.72], explode: [0, -0.2, 0.35], color: 0xbae6fd },
        { id: 'retina', hi: 'रेटिना (दृष्टिपटल)', en: 'Retina', loc: 'नेत्र गोलक की सबसे भीतरी प्रकाश-सुग्राही परत', fn: 'यहाँ वस्तु का वास्तविक व उल्टा प्रतिबिंब बनता है; शलाका व शंकु कोशिकाएँ विद्युत संकेत बनाती हैं।', enz: 'प्रकाश ऊर्जा → विद्युत आवेग रूपांतरण।', pos: [0, 0, -1.2], explode: [0, 0, -0.75], color: 0xf43f5e },
        { id: 'optic_nerve', hi: 'दृक् तंत्रिका (Optic Nerve)', en: 'Optic Nerve', loc: 'नेत्र गोलक के पीछे से मस्तिष्क तक', fn: 'रेटिना पर बने विद्युत संकेतों को मस्तिष्क के दृष्टि केंद्र तक पहुँचाती है।', enz: 'अंध बिंदु (Blind Spot) से होकर बाहर निकलती है।', pos: [0, -0.2, -2.05], explode: [0, -0.3, -1.15], color: 0xfbbf24 }
      ]
    },
    reproductive: {
      title: 'जनन तंत्र — NCERT शैक्षणिक मॉडल (Reproductive System)',
      stepTexts: [
        'यह NCERT कक्षा 10 (अध्याय 7) पर आधारित शुद्ध शैक्षणिक व पाठ्यपुस्तक-संरेखित संरचनात्मक मॉडल है।',
        'पुष्पी पादपों में परागकण वर्तिकाग्र पर पहुँचकर बीजांड में निषेचन करते हैं जिससे बीज व फल बनते हैं।',
        'मानव में युग्मक (शुक्राणु व अंडाणु) के संलयन से युग्मनज बनता है जो गर्भाशय में भ्रूण के रूप में विकसित होता है।'
      ],
      organs: [
        { id: 'flower_stamen', hi: 'पुंकेसर (परागकोश व तंतु)', en: 'Stamen (Male Part of Flower)', loc: 'पुष्प के मध्य चक्र में', fn: 'परागकणों (नर युग्मक) का उत्पादन करना।', enz: 'परागण द्वारा वर्तिकाग्र तक पहुँचते हैं।', pos: [-1.25, 1.0, 0.1], explode: [-0.8, 0.45, 0.2], color: 0xfbbf24 },
        { id: 'flower_pistil', hi: 'स्त्रीकेसर (वर्तिकाग्र, वर्तिका, अंडाशय)', en: 'Pistil / Carpel (Female Part)', loc: 'पुष्प के केंद्र में', fn: 'परागकण ग्रहण करना और अंडाशय के बीजांड में निषेचन संपन्न करना।', enz: 'निषेचन के बाद अंडाशय → फल तथा बीजांड → बीज बनता है।', pos: [0, 0.8, 0.1], explode: [0, 0.45, 0.3], color: 0x34d399 },
        { id: 'human_gamete', hi: 'मानव जनन अंग (पाठ्यपुस्तक संरचना)', en: 'Human Reproductive Anatomy (Educational)', loc: 'अध्याय 7 NCERT अनुसार', fn: 'नर में वृषण (शुक्राणु व टेस्टोस्टेरोन) और मादा में अंडाशय (अंडाणु व एस्ट्रोजन), अंडवाहिका (निषेचन स्थल) व गर्भाशय।', enz: 'गर्भाशय में प्लेसेंटा (अपरा) द्वारा भ्रूण को पोषण मिलता है।', pos: [1.3, 0.35, 0.1], explode: [0.85, 0.1, 0.25], color: 0xa78bfa },
        { id: 'asexual_bud', hi: 'अलैंगिक जनन (हाइड्रा मुकुलन)', en: 'Asexual Reproduction (Budding)', loc: 'सरल जीवों (हाइड्रा, अमीबा) में', fn: 'केवल एक जनक से बिना युग्मक संलयन के नए संतति जीव का निर्माण।', enz: 'अमीबा में द्विखंडन, हाइड्रा में मुकुलन और प्लेनेरिया में पुनर्जनन।', pos: [0, -1.25, 0.1], explode: [0, -0.75, 0.2], color: 0x38bdf8 }
      ]
    }
  };

  let bioScene, bioCamera, bioRenderer, bioRootGroup, bioOrganMeshes = [], bioParticles = [];
  let bioInitialized = false, bioCurrentMod = 'digestive', bioSubMode = false;
  let bioExploded = false, bioShowLabels = true, bioPlaying = true, bioSelectedOrganId = null;
  let bioClock = null, bioAnimT = 0;
  let camSpherical = { theta: 0, phi: Math.PI / 2, radius: 7.4, panX: 0, panY: 0 };
  let isDraggingBio = false, lastPointer = { x: 0, y: 0 };

  function initBio3DIfNeeded() {
    if (bioInitialized) return;
    if (typeof THREE === 'undefined') {
      document.getElementById('bio-canvas-wrap').innerHTML = '<div class="p-6 text-center text-sm text-rose-300">WebGL / Three.js लोड नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचें।</div>';
      return;
    }
    const wrap = document.getElementById('bio-canvas-wrap');
    bioScene = new THREE.Scene();
    bioScene.fog = new THREE.FogExp2(0x040817, 0.045);

    const w = wrap.clientWidth || 640, h = wrap.clientHeight || 420;
    bioCamera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    bioRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    bioRenderer.setSize(w, h);
    bioRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    bioRenderer.outputEncoding = THREE.sRGBEncoding;
    bioRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    bioRenderer.toneMappingExposure = 1.15;
    wrap.insertBefore(bioRenderer.domElement, wrap.firstChild);

    // 3-Point Medical Studio Lighting (Hemisphere + Key + Cool Rim + Soft Warm Fill)
    bioScene.add(new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 0.95));
    bioScene.add(new THREE.AmbientLight(0xcbd5e1, 0.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 8, 7);
    bioScene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-6, 4, -5);
    bioScene.add(rimLight);
    const warmFill = new THREE.DirectionalLight(0xfef3c7, 0.55);
    warmFill.position.set(-4, -3, 6);
    bioScene.add(warmFill);

    // Subtle scientific grid floor
    const grid = new THREE.GridHelper(12, 16, 0x1e3a8a, 0x0f172a);
    grid.position.y = -3.0;
    bioScene.add(grid);

    bioRootGroup = new THREE.Group();
    bioScene.add(bioRootGroup);
    bioClock = new THREE.Clock();

    // Pointer controls (orbit + click raycast)
    const dom = bioRenderer.domElement;
    let downPos = { x: 0, y: 0 };
    dom.addEventListener('pointerdown', e => {
      isDraggingBio = true;
      lastPointer = { x: e.clientX, y: e.clientY };
      downPos = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', e => {
      if (!isDraggingBio) return;
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      lastPointer = { x: e.clientX, y: e.clientY };
      if (e.shiftKey) {
        camSpherical.panX -= dx * 0.008;
        camSpherical.panY += dy * 0.008;
      } else {
        camSpherical.theta -= dx * 0.009;
        camSpherical.phi = Math.max(0.35, Math.min(Math.PI - 0.35, camSpherical.phi - dy * 0.009));
      }
    });
    window.addEventListener('pointerup', e => {
      if (!isDraggingBio) return;
      isDraggingBio = false;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist < 6) handleBioClick(e);
    });
    dom.addEventListener('wheel', e => {
      e.preventDefault();
      camSpherical.radius = Math.max(3.6, Math.min(13, camSpherical.radius + e.deltaY * 0.005));
    }, { passive: false });

    // Mobile Chrome two-finger pinch-to-zoom support
    let lastPinchDist = null;
    dom.addEventListener('touchstart', e => {
      if (e.touches && e.touches.length === 2) {
        isDraggingBio = false;
        lastPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });
    dom.addEventListener('touchmove', e => {
      if (e.touches && e.touches.length === 2 && lastPinchDist !== null) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const delta = lastPinchDist - dist;
        lastPinchDist = dist;
        camSpherical.radius = Math.max(3.6, Math.min(13, camSpherical.radius + delta * 0.022));
      }
    }, { passive: false });
    dom.addEventListener('touchend', () => { lastPinchDist = null; }, { passive: true });

    bioInitialized = true;
    buildBioModule('digestive');
    animateBio3D();
  }

  function resizeBio3D() {
    if (!bioInitialized) return;
    const wrap = document.getElementById('bio-canvas-wrap');
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (w > 0 && h > 0) {
      bioCamera.aspect = w / h;
      bioCamera.updateProjectionMatrix();
      bioRenderer.setSize(w, h);
    }
  }

  function handleBioClick(e) {
    const rect = bioRenderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, bioCamera);
    const hits = raycaster.intersectObjects(bioOrganMeshes, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && !obj.userData.organId && obj.parent) obj = obj.parent;
      if (obj && obj.userData.organId) selectOrgan(obj.userData.organId);
    }
  }

  function makeMat(color, roughness = 0.35, metalness = 0.08, opacity = 1) {
    return new THREE.MeshStandardMaterial({
      color, roughness, metalness,
      transparent: opacity < 1, opacity,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0.0
    });
  }

  function registerOrganMesh(mesh, organMeta) {
    mesh.userData = {
      organId: organMeta.id,
      basePos: new THREE.Vector3(...organMeta.pos),
      explodeOffset: new THREE.Vector3(...organMeta.explode)
    };
    mesh.position.copy(mesh.userData.basePos);
    bioRootGroup.add(mesh);
    bioOrganMeshes.push(mesh);
    return mesh;
  }

  function buildBioModule(modKey) {
    bioCurrentMod = modKey;
    bioSelectedOrganId = null;
    bioAnimT = 0;

    // Update tab UI (horizontal scrollable pill bar)
    if (typeof updateBioTabPills === 'function') {
      updateBioTabPills(modKey);
    } else {
      document.querySelectorAll('.bio-tab').forEach(btn => {
        const on = btn.dataset.bio === modKey;
        btn.className = 'bio-tab shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition ' +
          (on ? 'bg-sky-500/25 border border-sky-400/60 text-white shadow-sm shadow-sky-500/20' : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10');
      });
    }
    if (typeof resetBioViewModes === 'function') resetBioViewModes();

    const data = BIO_DATA[modKey];
    document.getElementById('bio-system-badge').textContent = data.title;
    const subBtn = document.getElementById('bio-submode-btn');
    if (data.hasSubmode) {
      subBtn.classList.remove('hidden');
      subBtn.textContent = bioSubMode ? data.submodeLabels[1] : data.submodeLabels[0];
    } else {
      subBtn.classList.add('hidden');
      bioSubMode = false;
    }

    if (!bioInitialized) return;

    // Clear previous meshes
    while (bioRootGroup.children.length) { const ch = bioRootGroup.children[0]; bioRootGroup.remove(ch); if (window.SV_GLB) window.SV_GLB.disposeObject3D(ch); }
    bioOrganMeshes = [];
    bioParticles = [];
    bioLabelState.clear();

    // Subtle translucent torso silhouette ONLY for torso organ systems (never eye3d, nervous, reproductive, or GLB views)
    if (['digestive', 'respiratory', 'circulatory', 'excretory'].includes(modKey)) {
      const torsoGeo = new THREE.CylinderGeometry(1.75, 1.5, 5.2, 24, 1, true);
      const torsoMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.04, side: THREE.DoubleSide, wireframe: false, depthWrite: false });
      const torso = new THREE.Mesh(torsoGeo, torsoMat);
      torso.position.set(0, 0.1, -0.15);
      bioRootGroup.add(torso);
    }

    const byId = Object.fromEntries(data.organs.map(o => [o.id, o]));

    if (modKey === 'digestive') {
      // Mouth & Salivary glands
      const mouthGrp = new THREE.Group();
      const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), makeMat(0xf472b6, 0.4));
      jaw.scale.set(1.2, 0.7, 0.9);
      const salL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), makeMat(0xfde047, 0.3));
      salL.position.set(-0.55, -0.1, 0);
      const salR = salL.clone(); salR.position.x = 0.55;
      mouthGrp.add(jaw, salL, salR);
      registerOrganMesh(mouthGrp, byId.mouth);

      // Oesophagus
      const oesoCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.65, 0), new THREE.Vector3(0.05, 0, 0), new THREE.Vector3(0.2, -0.75, 0.05)]);
      const oeso = new THREE.Mesh(new THREE.TubeGeometry(oesoCurve, 24, 0.14, 14, false), makeMat(0xfb7185, 0.45));
      registerOrganMesh(oeso, byId.oesophagus);

      // Liver (sculpted wedge)
      const liver = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 20), makeMat(0x991b1b, 0.32));
      liver.scale.set(1.25, 0.72, 0.78);
      liver.rotation.z = 0.25;
      registerOrganMesh(liver, byId.liver);

      // Gallbladder
      const gb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), makeMat(0x16a34a, 0.28));
      gb.scale.set(0.85, 1.3, 0.85);
      registerOrganMesh(gb, byId.gallbladder);

      // Stomach (J-shaped curved tube)
      const stomCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3, 0.45, 0), new THREE.Vector3(0.25, 0.25, 0.1),
        new THREE.Vector3(0.35, -0.25, 0.05), new THREE.Vector3(-0.15, -0.45, 0)
      ]);
      const stom = new THREE.Mesh(new THREE.TubeGeometry(stomCurve, 28, 0.34, 16, false), makeMat(0xe11d48, 0.36));
      registerOrganMesh(stom, byId.stomach);

      // Pancreas
      const panc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.15, 16), makeMat(0xf59e0b, 0.4));
      panc.rotation.z = Math.PI / 2.2;
      registerOrganMesh(panc, byId.pancreas);

      // Small Intestine (coiled tube)
      const siPts = [];
      for (let i = 0; i < 42; i++) {
        const t = i / 41;
        siPts.push(new THREE.Vector3(Math.sin(t * Math.PI * 7) * 0.62, 0.65 - t * 1.35, Math.cos(t * Math.PI * 7) * 0.22));
      }
      const si = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(siPts), 90, 0.12, 10, false), makeMat(0xf97316, 0.42));
      registerOrganMesh(si, byId.small_intestine);

      // Large Intestine (frame)
      const liCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.98, -0.7, 0), new THREE.Vector3(-1.02, 0.65, 0),
        new THREE.Vector3(0, 0.78, 0.08), new THREE.Vector3(1.02, 0.65, 0),
        new THREE.Vector3(0.98, -0.75, 0), new THREE.Vector3(0.15, -1.05, 0)
      ]);
      const li = new THREE.Mesh(new THREE.TubeGeometry(liCurve, 44, 0.21, 12, false), makeMat(0xc2410c, 0.48));
      registerOrganMesh(li, byId.large_intestine);

      // Rectum & Anus
      const rect = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.75, 16), makeMat(0x9a3412, 0.45));
      registerOrganMesh(rect, byId.rectum);

      // Animated Food Bolus glowing sphere
      const bolus = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      bioRootGroup.add(bolus);
      const foodPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.75, 0.25), new THREE.Vector3(0, 1.8, 0.1),
        new THREE.Vector3(0.65, 0.75, 0.2), new THREE.Vector3(0.3, -0.35, 0.35),
        new THREE.Vector3(-0.4, -0.85, 0.35), new THREE.Vector3(0.45, -1.2, 0.35),
        new THREE.Vector3(-0.95, -0.4, 0.1), new THREE.Vector3(0.95, -0.4, 0.1),
        new THREE.Vector3(0, -2.2, 0.1)
      ]);
      bioParticles.push({ type: 'bolus', mesh: bolus, path: foodPath });

    } else if (modKey === 'respiratory') {
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 16), makeMat(0x38bdf8, 0.3));
      nose.rotation.x = Math.PI / 2;
      registerOrganMesh(nose, byId.nose);

      const phar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.6, 16), makeMat(0x0ea5e9, 0.35));
      registerOrganMesh(phar, byId.pharynx);

      // Trachea with cartilaginous rings
      const trachGrp = new THREE.Group();
      trachGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.2, 16), makeMat(0x22d3ee, 0.35)));
      for (let i = -4; i <= 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.028, 8, 20), makeMat(0xe0f2fe, 0.25));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = i * 0.13;
        trachGrp.add(ring);
      }
      registerOrganMesh(trachGrp, byId.trachea);

      // Bronchi
      const bronGrp = new THREE.Group();
      const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.9, 12), makeMat(0x67e8f9, 0.35));
      bL.position.set(-0.35, 0, 0); bL.rotation.z = -0.85;
      const bR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.9, 12), makeMat(0x67e8f9, 0.35));
      bR.position.set(0.35, 0, 0); bR.rotation.z = 0.85;
      bronGrp.add(bL, bR);
      registerOrganMesh(bronGrp, byId.bronchi);

      // Pair of Lungs
      const lungsGrp = new THREE.Group();
      const lungGeo = new THREE.SphereGeometry(0.88, 24, 20);
      const lungR = new THREE.Mesh(lungGeo, makeMat(0xfb7185, 0.4, 0.05, 0.88));
      lungR.scale.set(0.82, 1.35, 0.72); lungR.position.set(0, 0, 0);
      const lungL = new THREE.Mesh(lungGeo, makeMat(0xf43f5e, 0.4, 0.05, 0.88));
      lungL.scale.set(0.82, 1.35, 0.72); lungL.position.set(-1.9, 0, 0);
      lungsGrp.add(lungR, lungL);
      registerOrganMesh(lungsGrp, byId.lungs);
      bioParticles.push({ type: 'breathLung', mesh: lungsGrp });

      // Alveoli cluster
      const alvGrp = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), makeMat(0xfda4af, 0.25));
        s.position.set(Math.cos(i) * 0.22, Math.sin(i * 1.4) * 0.22, Math.sin(i * 2) * 0.18);
        alvGrp.add(s);
      }
      registerOrganMesh(alvGrp, byId.alveoli);

      // Diaphragm dome
      const dia = new THREE.Mesh(new THREE.SphereGeometry(1.45, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.38), makeMat(0xa78bfa, 0.4, 0.05, 0.9));
      dia.scale.set(1.1, 0.5, 0.75);
      registerOrganMesh(dia, byId.diaphragm);
      bioParticles.push({ type: 'diaphragm', mesh: dia });

      // O2/CO2 gas exchange particles
      for (let i = 0; i < 10; i++) {
        const isO2 = i % 2 === 0;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshBasicMaterial({ color: isO2 ? 0x38bdf8 : 0xfbbf24 }));
        bioRootGroup.add(p);
        bioParticles.push({ type: 'air', mesh: p, offset: i * 0.1, isO2 });
      }

    } else if (modKey === 'circulatory') {
      // 4 Chambers of the Heart
      const chamberGeo = new THREE.SphereGeometry(0.55, 22, 18);
      const ra = registerOrganMesh(new THREE.Mesh(chamberGeo, makeMat(0x3b82f6, 0.32)), byId.ra);
      const rv = registerOrganMesh(new THREE.Mesh(chamberGeo, makeMat(0x2563eb, 0.32)), byId.rv);
      rv.scale.set(0.95, 1.25, 0.9);
      const la = registerOrganMesh(new THREE.Mesh(chamberGeo, makeMat(0xef4444, 0.32)), byId.la);
      const lv = registerOrganMesh(new THREE.Mesh(chamberGeo, makeMat(0xdc2626, 0.3)), byId.lv);
      lv.scale.set(1.05, 1.32, 0.95);
      bioParticles.push({ type: 'heartbeat', meshes: [ra, rv, la, lv] });

      // Aorta arch
      const aortaCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.25, -0.6, 0), new THREE.Vector3(0.45, 0.35, 0),
        new THREE.Vector3(-0.15, 0.55, -0.1), new THREE.Vector3(-0.45, -0.1, -0.2)
      ]);
      registerOrganMesh(new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 28, 0.17, 14, false), makeMat(0xf43f5e, 0.3)), byId.aorta);

      // Vena Cava
      registerOrganMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 14), makeMat(0x60a5fa, 0.32)), byId.venacava);

      // Capillary Bed ring
      const cap = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 12, 32), makeMat(0xa855f7, 0.35));
      cap.rotation.x = Math.PI / 2.4;
      registerOrganMesh(cap, byId.capillaries);

      // Double Circulation Pathways (Pulmonary loop upper + Systemic loop lower)
      const oxyPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.35, 0), new THREE.Vector3(1.15, 1.4, 0.2),
        new THREE.Vector3(0.55, 0.6, 0.35), new THREE.Vector3(0.5, -0.35, 0.35),
        new THREE.Vector3(1.4, -1.2, 0.15), new THREE.Vector3(0, -1.75, 0.1)
      ]);
      const deoxyPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.75, 0.1), new THREE.Vector3(-1.4, -1.1, 0.15),
        new THREE.Vector3(-0.6, 0.65, 0.35), new THREE.Vector3(-0.5, -0.35, 0.35),
        new THREE.Vector3(-1.15, 1.45, 0.2), new THREE.Vector3(0, 2.35, 0)
      ]);
      // Guide tubes
      bioRootGroup.add(new THREE.Mesh(new THREE.TubeGeometry(oxyPath, 40, 0.045, 8, false), new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.45 })));
      bioRootGroup.add(new THREE.Mesh(new THREE.TubeGeometry(deoxyPath, 40, 0.045, 8, false), new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.45 })));

      for (let i = 0; i < 8; i++) {
        const redBall = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), new THREE.MeshBasicMaterial({ color: 0xff3b5c }));
        const blueBall = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        bioRootGroup.add(redBall, blueBall);
        bioParticles.push({ type: 'flow', mesh: redBall, path: oxyPath, offset: i / 8 });
        bioParticles.push({ type: 'flow', mesh: blueBall, path: deoxyPath, offset: i / 8 });
      }

    } else if (modKey === 'excretory') {
      if (!bioSubMode) {
        // Full Excretory System
        const kGeo = new THREE.SphereGeometry(0.55, 22, 18);
        const kL = new THREE.Mesh(kGeo, makeMat(0xb91c1c, 0.32));
        kL.scale.set(0.75, 1.25, 0.62);
        registerOrganMesh(kL, byId.kidney_l);

        const kR = new THREE.Mesh(kGeo, makeMat(0x991b1b, 0.32));
        kR.scale.set(0.75, 1.25, 0.62);
        registerOrganMesh(kR, byId.nephron);

        // Ureters
        const urGrp = new THREE.Group();
        const u1 = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.45, 1.1, 0), new THREE.Vector3(-0.15, 0, 0.05), new THREE.Vector3(0.35, -1.1, 0.1)]);
        const u2 = new THREE.CatmullRomCurve3([new THREE.Vector3(1.35, 1.1, 0), new THREE.Vector3(1.05, 0, 0.05), new THREE.Vector3(0.55, -1.1, 0.1)]);
        urGrp.add(new THREE.Mesh(new THREE.TubeGeometry(u1, 24, 0.075, 10, false), makeMat(0xfbbf24, 0.35)));
        urGrp.add(new THREE.Mesh(new THREE.TubeGeometry(u2, 24, 0.075, 10, false), makeMat(0xfbbf24, 0.35)));
        registerOrganMesh(urGrp, byId.ureters);

        // Bladder
        const bl = new THREE.Mesh(new THREE.SphereGeometry(0.58, 22, 18), makeMat(0xf59e0b, 0.36));
        bl.scale.set(1.1, 0.9, 0.85);
        registerOrganMesh(bl, byId.bladder);

        // Urethra
        registerOrganMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 14), makeMat(0xd97706, 0.38)), byId.urethra);

        // Urine flow particles
        const fPath = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.9, 0.9, 0.1), new THREE.Vector3(-0.55, -0.2, 0.15), new THREE.Vector3(0, -1.45, 0.2), new THREE.Vector3(0, -2.25, 0.2)]);
        for (let i = 0; i < 6; i++) {
          const drop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
          bioRootGroup.add(drop);
          bioParticles.push({ type: 'flow', mesh: drop, path: fPath, offset: i / 6 });
        }
      } else {
        // Detailed 3D Nephron Zoom View
        const nephCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.6, 1.1, 0), new THREE.Vector3(-0.8, 1.35, 0.2),
          new THREE.Vector3(-0.4, 0.6, -0.2), new THREE.Vector3(-0.2, -1.5, 0),
          new THREE.Vector3(0.35, -1.5, 0), new THREE.Vector3(0.55, 0.75, 0.2),
          new THREE.Vector3(1.25, 1.1, 0), new THREE.Vector3(1.5, -1.5, 0)
        ]);
        const bowman = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18, 0, Math.PI * 1.6), makeMat(0x38bdf8, 0.3, 0.1, 0.78));
        bowman.position.set(-1.6, 1.1, 0);
        const glom = new THREE.Mesh(new THREE.TorusKnotGeometry(0.28, 0.07, 48, 8), makeMat(0xef4444, 0.25));
        glom.position.set(-1.6, 1.1, 0);
        const tubule = new THREE.Mesh(new THREE.TubeGeometry(nephCurve, 70, 0.12, 12, false), makeMat(0xfbbf24, 0.35));
        const grp = new THREE.Group();
        grp.add(bowman, glom, tubule);
        registerOrganMesh(grp, { ...byId.nephron, pos: [0, 0, 0] });
        for (let i = 0; i < 8; i++) {
          const fp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x22d3ee : 0xfef08a }));
          bioRootGroup.add(fp);
          bioParticles.push({ type: 'flow', mesh: fp, path: nephCurve, offset: i / 8 });
        }
      }

    } else if (modKey === 'nervous') {
      // Brain (2 hemispheres + cerebellum)
      const brGrp = new THREE.Group();
      const hemiL = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 20), makeMat(0xf472b6, 0.4));
      hemiL.scale.set(0.85, 0.9, 1.15); hemiL.position.set(-0.32, 0.15, 0);
      const hemiR = hemiL.clone(); hemiR.position.x = 0.32;
      const cereb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), makeMat(0xc084fc, 0.4));
      cereb.position.set(0, -0.45, -0.45);
      brGrp.add(hemiL, hemiR, cereb);
      registerOrganMesh(brGrp, byId.brain);

      // Spinal Cord
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 3.2, 16), makeMat(0x38bdf8, 0.3));
      registerOrganMesh(sp, byId.spinal);

      // Neuron
      const neuGrp = new THREE.Group();
      neuGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), makeMat(0xfbbf24, 0.3)));
      const axon = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 12), makeMat(0x38bdf8, 0.3));
      axon.position.y = -0.85;
      neuGrp.add(axon);
      registerOrganMesh(neuGrp, byId.neuron);

      // Reflex Arc pathway
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.4, -0.9, 0.3), new THREE.Vector3(-0.7, -0.2, 0.2),
        new THREE.Vector3(0, 0.15, 0), new THREE.Vector3(-0.7, -0.6, 0.15),
        new THREE.Vector3(-1.4, -1.35, 0.3)
      ]);
      registerOrganMesh(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 36, 0.08, 10, false), makeMat(0x22d3ee, 0.25)), byId.reflex);

      for (let i = 0; i < 6; i++) {
        const imp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        bioRootGroup.add(imp);
        bioParticles.push({ type: 'flow', mesh: imp, path: rCurve, offset: i / 6 });
      }

    } else if (modKey === 'eye3d') {
      // Translucent Sclera outer shell
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(1.42, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.82), makeMat(0xe2e8f0, 0.35, 0.05, 0.22));
      sclera.rotation.x = -Math.PI / 2;
      bioRootGroup.add(sclera);

      const cornea = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), makeMat(0x38bdf8, 0.15, 0.1, 0.55));
      cornea.rotation.x = Math.PI / 2;
      registerOrganMesh(cornea, byId.cornea);

      const iris = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.16, 14, 28), makeMat(0x0ea5e9, 0.3));
      registerOrganMesh(iris, byId.iris);

      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), makeMat(0xbae6fd, 0.12, 0.08, 0.82));
      lens.scale.set(1.0, 1.0, 0.45);
      registerOrganMesh(lens, byId.lens);

      const retina = new THREE.Mesh(new THREE.SphereGeometry(1.32, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), makeMat(0xf43f5e, 0.4, 0.05, 0.78));
      retina.rotation.x = -Math.PI / 2;
      registerOrganMesh(retina, byId.retina);

      const optNerve = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.25, 16), makeMat(0xfbbf24, 0.38));
      optNerve.rotation.x = Math.PI / 2;
      registerOrganMesh(optNerve, byId.optic_nerve);

      // Animated light rays entering cornea -> lens -> focusing on retina
      const rayPath1 = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.35, 0.35, 2.7), new THREE.Vector3(-0.22, 0.22, 0.72), new THREE.Vector3(0, 0, -1.25)]);
      const rayPath2 = new THREE.CatmullRomCurve3([new THREE.Vector3(0.35, -0.35, 2.7), new THREE.Vector3(0.22, -0.22, 0.72), new THREE.Vector3(0, 0, -1.25)]);
      bioRootGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rayPath1, 24, 0.025, 6, false), new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.6 })));
      bioRootGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rayPath2, 24, 0.025, 6, false), new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.6 })));
      for (let i = 0; i < 4; i++) {
        const photon = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        bioRootGroup.add(photon);
        bioParticles.push({ type: 'flow', mesh: photon, path: i % 2 ? rayPath1 : rayPath2, offset: i / 4 });
      }
    } else if (modKey === 'reproductive') {
      // Textbook-aligned Flower + Educational Anatomy Schematic in 3D
      const stGrp = new THREE.Group();
      const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 12), makeMat(0xfde047, 0.35));
      const anth = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), makeMat(0xf59e0b, 0.3));
      anth.position.y = 0.6; anth.scale.set(1.2, 0.8, 0.8);
      stGrp.add(fil, anth);
      registerOrganMesh(stGrp, byId.flower_stamen);

      const piGrp = new THREE.Group();
      const ovary = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 18), makeMat(0x10b981, 0.35));
      ovary.position.y = -0.45;
      const style = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.0, 14), makeMat(0x34d399, 0.35));
      style.position.y = 0.2;
      const stigma = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.07, 10, 20), makeMat(0x6ee7b7, 0.3));
      stigma.rotation.x = Math.PI / 2; stigma.position.y = 0.72;
      piGrp.add(ovary, style, stigma);
      registerOrganMesh(piGrp, byId.flower_pistil);

      const hg = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 2), makeMat(0xa78bfa, 0.35));
      registerOrganMesh(hg, byId.human_gamete);

      const budGrp = new THREE.Group();
      const parentH = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.0, 14), makeMat(0x38bdf8, 0.35));
      const bud = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.45, 12), makeMat(0x67e8f9, 0.35));
      bud.position.set(0.28, -0.05, 0); bud.rotation.z = -0.7;
      budGrp.add(parentH, bud);
      registerOrganMesh(budGrp, byId.asexual_bud);

      const pollPath = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.25, 1.6, 0.1), new THREE.Vector3(-0.6, 2.0, 0.2), new THREE.Vector3(0, 1.5, 0.1), new THREE.Vector3(0, 0.35, 0.1)]);
      for (let i = 0; i < 4; i++) {
        const pol = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        bioRootGroup.add(pol);
        bioParticles.push({ type: 'flow', mesh: pol, path: pollPath, offset: i / 4 });
      }
    }

    // Build organ quick chips & 3D labels
    const listEl = document.getElementById('bio-organ-list');
    listEl.innerHTML = '';
    const labelsLayer = document.getElementById('bio-labels-layer');
    labelsLayer.innerHTML = '';

    data.organs.forEach(org => {
      const chip = document.createElement('button');
      chip.className = 'organ-chip px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-sky-500/20 border border-white/10 text-slate-200 transition';
      chip.dataset.organId = org.id;
      chip.textContent = org.hi;
      chip.addEventListener('click', () => selectOrgan(org.id));
      listEl.appendChild(chip);

      const lbl = document.createElement('div');
      lbl.className = 'label-3d';
      lbl.dataset.organId = org.id;
      lbl.textContent = shortHindiLabel(org.hi);
      lbl.addEventListener('click', () => selectOrgan(org.id));
      labelsLayer.appendChild(lbl);
    });

    selectOrgan(data.organs[0].id);
  }

  function selectOrgan(organId) {
    const data = BIO_DATA[bioCurrentMod];
    const org = data.organs.find(o => o.id === organId);
    if (!org) return;
    bioSelectedOrganId = organId;

    document.getElementById('organ-title').textContent = org.hi;
    document.getElementById('organ-en').textContent = org.en;
    document.getElementById('organ-location').textContent = org.loc;
    document.getElementById('organ-function').textContent = org.fn;
    document.getElementById('organ-enzyme').textContent = org.enz;

    document.querySelectorAll('.organ-chip').forEach(c => {
      const on = c.dataset.organId === organId;
      c.className = 'organ-chip px-2.5 py-1 rounded-lg text-[11px] transition ' +
        (on ? 'bg-amber-400/20 border border-amber-400 text-amber-200 font-semibold' : 'bg-white/5 hover:bg-sky-500/20 border border-white/10 text-slate-200');
    });
    document.querySelectorAll('.label-3d').forEach(l => l.classList.toggle('active', l.dataset.organId === organId));

    // Emissive highlight on 3D meshes
    bioOrganMeshes.forEach(mesh => {
      const isSelected = mesh.userData.organId === organId;
      mesh.traverse(child => {
        if (child.isMesh && child.material && child.material.emissive) {
          child.material.emissive.setHex(isSelected ? 0x38bdf8 : 0x000000);
          child.material.emissiveIntensity = isSelected ? 0.55 : 0.0;
        }
      });
    });
  }

  function animateBio3D() {
    requestAnimationFrame(animateBio3D);
    if (state.view !== 'biology' || !bioInitialized) return;

    const dt = Math.min(bioClock.getDelta(), 0.05);
    if (bioPlaying) {
      bioAnimT += dt;
      if (state.settings.autoRotate && !isDraggingBio) {
        camSpherical.theta += dt * 0.16;
      }
    }

    // Update camera position
    const { theta, phi, radius, panX, panY } = camSpherical;
    bioCamera.position.set(
      panX + radius * Math.sin(phi) * Math.sin(theta),
      panY + radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta)
    );
    bioCamera.lookAt(panX, panY, 0);

    // Exploded view interpolation
    bioOrganMeshes.forEach(mesh => {
      const target = mesh.userData.basePos.clone();
      if (bioExploded) target.add(mesh.userData.explodeOffset);
      mesh.position.lerp(target, 0.1);
    });

    // Pulse the golden Guided Walkthrough focus beacon when active
    if (bioGuideBeacon && bioGuideBeacon.visible) {
      const pulse = 1 + Math.sin(bioAnimT * 4.5) * 0.22;
      bioGuideBeacon.scale.set(pulse, pulse, pulse);
    }

    bioParticles.forEach(p => {
      if (p.isGlbOverlay && !bioGlbAnimActive) return;
      if (p.type === 'bolus') {
        const t = (bioAnimT * 0.11) % 1;
        p.mesh.position.copy(p.path.getPointAt(t));
      } else if (p.type === 'flow') {
        const t = (bioAnimT * 0.22 + p.offset) % 1;
        p.mesh.position.copy(p.path.getPointAt(t));
      } else if (p.type === 'breathLung') {
        const s = 1 + Math.sin(bioAnimT * 2.1) * 0.09;
        p.mesh.scale.set(s, s, s);
      } else if (p.type === 'diaphragm') {
        p.mesh.position.y = p.mesh.userData.basePos.y - Math.sin(bioAnimT * 2.1) * 0.22;
      } else if (p.type === 'air') {
        const wave = Math.sin(bioAnimT * 2.1 + p.offset * 6);
        p.mesh.position.set((p.isO2 ? 0.85 : -0.85) + Math.sin(bioAnimT + p.offset * 10) * 0.3, 0.2 + wave * 0.9, 0.4);
      } else if (p.type === 'heartbeat') {
        const beat = 1 + Math.pow(Math.max(0, Math.sin(bioAnimT * 4.2)), 6) * 0.1;
        p.meshes.forEach(m => m.scale.y = (m.userData.organId.includes('v') ? 1.25 : 1.0) * beat);
      }
    });

    bioRenderer.render(bioScene, bioCamera);
    updateBioLabelsOverlay();
  }

  const _tmpLabelBox = typeof THREE !== 'undefined' ? new THREE.Box3() : null;
  const _tmpLabelVec = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
  const bioLabelState = new Map();

  function shortHindiLabel(raw) {
    if (!raw) return '';
    // Keep clean short Hindi name on floating 3D pins (strip long English parentheses)
    const stripped = String(raw).replace(/\s*\([^)]*\)/g, '').trim();
    return stripped || String(raw).trim();
  }

  function updateBioLabelsOverlay() {
    const svg = document.getElementById('bio-leader-svg');
    const layer = document.getElementById('bio-labels-layer');
    if (!svg || !layer) return;
    if (!bioShowLabels) {
      layer.classList.add('hidden');
      svg.innerHTML = '';
      return;
    }
    layer.classList.remove('hidden');
    const w = bioRenderer.domElement.clientWidth;
    const h = bioRenderer.domElement.clientHeight;
    if (!w || !h) return;

    const isMobileW = w < 480;
    const marginX = isMobileW ? 62 : 88;
    const pillHalf = isMobileW ? 44 : 62;
    const topMargin = 50;
    const bottomMargin = isMobileW ? 88 : 84;
    const leftCol = [];
    const rightCol = [];
    let idxCounter = 0;

    bioOrganMeshes.forEach(mesh => {
      const oid = mesh.userData && mesh.userData.organId;
      if (!oid) return;
      const lbl = layer.querySelector(`[data-organ-id="${oid}"]`);
      if (!lbl) return;
      if (!mesh.visible) {
        lbl.style.display = 'none';
        return;
      }
      const worldPos = _tmpLabelVec || new THREE.Vector3();
      if (bioGlbModeActive && _tmpLabelBox && !(mesh.userData && mesh.userData.isHotspot)) {
        _tmpLabelBox.setFromObject(mesh);
        if (!_tmpLabelBox.isEmpty()) {
          _tmpLabelBox.getCenter(worldPos);
        } else {
          mesh.getWorldPosition(worldPos);
        }
      } else {
        mesh.getWorldPosition(worldPos);
      }
      const proj = worldPos.clone().project(bioCamera);
      if (proj.z > 1 || proj.z < -1) { lbl.style.display = 'none'; return; }
      const x = (proj.x * 0.5 + 0.5) * w;
      const y = (-proj.y * 0.5 + 0.5) * h;

      // Stable left/right edge docking with hysteresis so labels NEVER pile over center or flicker on 360° rotation
      let st = bioLabelState.get(oid);
      const midX = w * 0.5;
      if (!st) {
        const initSide = Math.abs(x - midX) < w * 0.10 ? (idxCounter % 2 === 0 ? -1 : 1) : (x < midX ? -1 : 1);
        st = { side: initSide, lx: null, ly: null };
        bioLabelState.set(oid, st);
      } else {
        const flipThresh = w * 0.26;
        if (st.side === -1 && x > midX + flipThresh) st.side = 1;
        else if (st.side === 1 && x < midX - flipThresh) st.side = -1;
      }
      idxCounter++;

      const targetLx = st.side === -1 ? marginX : (w - marginX);
      const targetLy = Math.max(topMargin, Math.min(h - bottomMargin, y));
      const item = { oid, lbl, x, y, lx: targetLx, ly: targetLy, st, side: st.side, isSel: oid === bioSelectedOrganId };
      if (st.side === -1) leftCol.push(item);
      else rightCol.push(item);
    });

    // Two-pass vertical anti-overlap independently per docked edge column
    const minGapY = isMobileW ? 25 : 28;
    const resolveColumn = (col) => {
      col.sort((a, b) => a.ly - b.ly);
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < col.length; i++) {
          if (col[i].ly - col[i - 1].ly < minGapY) {
            col[i].ly = Math.min(h - bottomMargin, col[i - 1].ly + minGapY);
          }
        }
        for (let i = col.length - 2; i >= 0; i--) {
          if (col[i + 1].ly - col[i].ly < minGapY) {
            col[i].ly = Math.max(topMargin, col[i + 1].ly - minGapY);
          }
        }
      }
    };
    resolveColumn(leftCol);
    resolveColumn(rightCol);

    const placed = leftCol.concat(rightCol);
    let linesHtml = '';
    placed.forEach(item => {
      if (item.st.lx === null || Math.abs(item.lx - item.st.lx) > w * 0.45) {
        item.st.lx = item.lx;
        item.st.ly = item.ly;
      } else {
        item.st.lx += (item.lx - item.st.lx) * 0.22;
        item.st.ly += (item.ly - item.st.ly) * 0.22;
      }
      const rx = item.st.lx;
      const ry = item.st.ly;
      item.lbl.style.display = 'block';
      item.lbl.style.left = rx.toFixed(1) + 'px';
      item.lbl.style.top = ry.toFixed(1) + 'px';
      item.lbl.classList.toggle('active', item.isSel);
      const lineEndX = item.side === -1 ? Math.min(item.x, rx + pillHalf) : Math.max(item.x, rx - pillHalf);
      const strokeCol = item.isSel ? '#fbbf24' : 'rgba(56,189,248,0.48)';
      linesHtml += `<line x1="${item.x.toFixed(1)}" y1="${item.y.toFixed(1)}" x2="${lineEndX.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${strokeCol}" stroke-width="${item.isSel ? 1.8 : 1.15}" stroke-linecap="round" />`;
      linesHtml += `<circle cx="${item.x.toFixed(1)}" cy="${item.y.toFixed(1)}" r="${item.isSel ? 3.8 : 2.6}" fill="${item.isSel ? '#fbbf24' : '#38bdf8'}" />`;
    });
    svg.innerHTML = linesHtml;
  }

  // Biology Toolbar Controls
  document.querySelectorAll('.bio-tab').forEach(btn => btn.addEventListener('click', () => {
    bioSubMode = false;
    buildBioModule(btn.dataset.bio);
  }));
  document.getElementById('bio-play-btn').addEventListener('click', e => {
    bioPlaying = !bioPlaying;
    e.currentTarget.innerHTML = bioPlaying
      ? '<i data-lucide="pause" class="w-3.5 h-3.5"></i> <span>चल रहा है</span>'
      : '<i data-lucide="play" class="w-3.5 h-3.5"></i> <span>रुका हुआ</span>';
    lucide.createIcons();
  });
  document.getElementById('bio-replay-btn').addEventListener('click', () => { bioAnimT = 0; bioPlaying = true; showToast('एनीमेशन फिर से शुरू हुआ'); });
  document.getElementById('bio-explode-btn').addEventListener('click', e => {
    bioExploded = !bioExploded;
    e.currentTarget.classList.toggle('bg-amber-500/25', bioExploded);
    e.currentTarget.classList.toggle('border-amber-400', bioExploded);
  });
  document.getElementById('bio-labels-btn').addEventListener('click', e => {
    bioShowLabels = !bioShowLabels;
    e.currentTarget.classList.toggle('bg-sky-500/20', bioShowLabels);
  });
  document.getElementById('bio-submode-btn').addEventListener('click', () => {
    bioSubMode = !bioSubMode;
    buildBioModule(bioCurrentMod);
  });
  document.getElementById('bio-zoom-in').addEventListener('click', () => { camSpherical.radius = Math.max(3.6, camSpherical.radius - 0.9); });
  document.getElementById('bio-zoom-out').addEventListener('click', () => { camSpherical.radius = Math.min(13, camSpherical.radius + 0.9); });
  document.getElementById('bio-pan-left').addEventListener('click', () => { camSpherical.panX -= 0.45; });
  document.getElementById('bio-pan-right').addEventListener('click', () => { camSpherical.panX += 0.45; });
  document.getElementById('bio-reset-cam').addEventListener('click', () => { camSpherical = { theta: 0, phi: Math.PI / 2, radius: 7.4, panX: 0, panY: 0 }; bioExploded = false; });
  document.getElementById('organ-speak-btn').addEventListener('click', () => {
    const title = document.getElementById('organ-title').textContent;
    const fn = document.getElementById('organ-function').textContent;
    const enz = document.getElementById('organ-enzyme').textContent;
    speakHindi(`${title}। ${fn} ${enz}`);
  });
  document.getElementById('ask-ai-about-organ').addEventListener('click', () => {
    const title = document.getElementById('organ-title').textContent;
    navigate('ai');
    submitAIMessage(`${title} का काम क्या है?`);
  });


  // ==================== PROFESSIONAL OPEN-LICENSE GLB INTEGRATION ====================
  let bioGlbModeActive = false;
  let bioGlbAnimActive = true;
  let bioGlbAnimGroup = null;
  let bioEyeHotspotCount = 0;
  let bioHotspotCount = 0;
  let bioLastTotalBoxMinY = 0;
  let bioLastAnaBoxMinY = 0;
  let bioGuideStepIdx = 0;
  let bioGuideAutoPlaying = false;
  let bioGuideTimer = null;
  let bioGuideBeacon = null;
  let bioActivePartKey = '';

  // Exclude lower black display stand (y < minY + sizeY * 0.42) on stand-mounted vinish.dev scans
  function computeAnatomicalBounds(sceneRoot, urlStr) {
    const totalBox = new THREE.Box3().setFromObject(sceneRoot);
    const u = String(urlStr || '').toLowerCase();
    const hasStand = u.includes('human-eye.glb') || u.includes('circulatory-heart.glb') ||
                     u.includes('nervous-brain.glb') || u.includes('excretory-kidneys.glb');
    if (!hasStand || totalBox.isEmpty()) {
      return { totalBox, anaBox: totalBox.clone() };
    }
    const size = totalBox.getSize(new THREE.Vector3());
    const yCut = totalBox.min.y + size.y * 0.42;
    const anaBox = new THREE.Box3();
    const v = new THREE.Vector3();
    sceneRoot.traverse(ch => {
      if (!ch.isMesh || !ch.geometry || !ch.geometry.attributes || !ch.geometry.attributes.position) return;
      const pos = ch.geometry.attributes.position;
      const step = Math.max(1, Math.floor(pos.count / 2500));
      for (let i = 0; i < pos.count; i += step) {
        v.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
        if (v.y >= yCut) anaBox.expandByPoint(v);
      }
    });
    if (anaBox.isEmpty()) return { totalBox, anaBox: totalBox.clone() };
    return { totalBox, anaBox };
  }

  // Accurate clickable 3D anatomical hotspot pins for ALL 5 single-mesh HD scans
  const HD_ORGAN_HOTSPOTS = {
    'human-eye.glb': [
      { id: 'cornea', hi: 'कॉर्निया (स्वच्छ मंडल)', en: 'Cornea', loc: 'नेत्र गोलक का सबसे बाहरी पारदर्शी उभरा भाग', fn: 'नेत्र में प्रवेश करने वाले प्रकाश का अधिकांश अपवर्तन कॉर्निया की बाहरी सतह पर होता है।', enz: 'पारदर्शी सुरक्षात्मक झिल्ली।', color: 0x38bdf8, anchor: [0.0, 0.06, 0.94] },
      { id: 'iris', hi: 'परितारिका एवं पुतली', en: 'Iris & Pupil', loc: 'कॉर्निया के ठीक पीछे रंगीन पेशीय पर्दा', fn: 'परितारिका पुतली के आकार को नियंत्रित करके नेत्र में जाने वाले प्रकाश की मात्रा तय करती है।', enz: 'तेज़ प्रकाश में पुतली सिकुड़ती है, कम प्रकाश में फैलती है।', color: 0x0ea5e9, anchor: [0.24, 0.22, 0.78] },
      { id: 'lens', hi: 'अभिनेत्र लेंस', en: 'Crystalline Eye Lens', loc: 'पुतली के ठीक पीछे पक्ष्माभी पेशियों से जुड़ा', fn: 'लचीला उत्तल लेंस जो समंजन क्षमता द्वारा विभिन्न दूरियों की वस्तुओं को रेटिना पर फोकस करता है।', enz: 'रेशेदार जेलीवत प्रोटीन से बना उत्तल लेंस।', color: 0x22d3ee, anchor: [-0.22, -0.08, 0.44] },
      { id: 'retina', hi: 'रेटिना (दृष्टिपटल)', en: 'Retina', loc: 'नेत्रगोलक की सबसे भीतरी पिछली प्रकाश-सुग्राही सतह', fn: 'यहाँ वस्तु का वास्तविक व उल्टा प्रतिबिंब बनता है; शंकु व शलाका कोशिकाएँ प्रकाश को विद्युत संकेतों में बदलती हैं।', enz: 'प्रकाश-सुग्राही कोशिकाएँ (Rods & Cones)।', color: 0xfbbf24, anchor: [0.34, 0.14, -0.74] },
      { id: 'optic', hi: 'दृक् तंत्रिका', en: 'Optic Nerve', loc: 'रेटिना के पीछे से मस्तिष्क तक जाने वाली तंत्रिका', fn: 'रेटिना द्वारा उत्पन्न विद्युत संकेतों को मस्तिष्क तक पहुँचाती है जहाँ सीधा प्रतिबिंब अनुभव होता है।', enz: 'अंध बिंदु (Blind Spot) से होकर बाहर निकलती है।', color: 0xf472b6, anchor: [-0.30, -0.18, -0.92] }
    ],
    'circulatory-heart.glb': [
      { id: 'ra', hi: 'दायाँ आलिंद (Right Atrium)', en: 'Right Atrium', loc: 'हृदय का दायाँ ऊपरी कोष्ठ', fn: 'महाशिरा (Vena Cava) से पूरे शरीर का CO₂ युक्त विऑक्सीजनित रक्त ग्रहण करता है।', enz: 'त्रिवलन कपाट द्वारा रक्त दाएँ निलय में भेजता है।', color: 0x3b82f6, anchor: [-0.46, 0.22, 0.56] },
      { id: 'rv', hi: 'दायाँ निलय (Right Ventricle)', en: 'Right Ventricle', loc: 'हृदय का दायाँ निचला कोष्ठ', fn: 'विऑक्सीजनित रक्त को फुफ्फुस धमनी द्वारा शुद्धिकरण हेतु फेफड़ों में पंप करता है।', enz: 'फुफ्फुसीय परिसंचरण (Pulmonary Circulation) का प्रारंभ।', color: 0x2563eb, anchor: [-0.28, -0.36, 0.62] },
      { id: 'la', hi: 'बायाँ आलिंद (Left Atrium)', en: 'Left Atrium', loc: 'हृदय का बायाँ ऊपरी कोष्ठ', fn: 'फुफ्फुस शिरा के माध्यम से फेफड़ों से शुद्ध ऑक्सीजनित (O₂ युक्त) रक्त प्राप्त करता है।', enz: 'द्विवलन कपाट से रक्त बाएँ निलय में जाता है।', color: 0xef4444, anchor: [0.44, 0.24, 0.54] },
      { id: 'lv', hi: 'बायाँ निलय (Left Ventricle)', en: 'Left Ventricle', loc: 'हृदय का बायाँ निचला कोष्ठ (सबसे मोटी पेशीय भित्ति)', fn: 'उच्च दाब के साथ शुद्ध ऑक्सीजनित रक्त को महाधमनी द्वारा पूरे शरीर में पंप करता है।', enz: 'दैहिक परिसंचरण (Systemic Circulation) का मुख्य पंप।', color: 0xdc2626, anchor: [0.34, -0.38, 0.60] },
      { id: 'aorta', hi: 'महाधमनी (Aorta)', en: 'Aorta (Main Artery)', loc: 'बाएँ निलय से ऊपर निकलकर चाप बनाती हुई मुख्य धमनी', fn: 'ऑक्सीजनित रक्त को शरीर के सभी अंगों व कोशिकाओं तक पहुँचाती है।', enz: 'मोटी व लचीली भित्ति उच्च रक्तदाब सहने हेतु।', color: 0xf43f5e, anchor: [0.08, 0.78, 0.34] },
      { id: 'venacava', hi: 'महाशिरा (Vena Cava)', en: 'Vena Cava (Main Vein)', loc: 'हृदय के दाईं ओर ऊर्ध्व व निम्न मुख्य शिरा', fn: 'शरीर के ऊपरी व निचले भागों से विऑक्सीजनित रक्त को वापस दाएँ आलिंद में लाती है।', enz: 'कपाट (Valves) रक्त को उल्टा बहने से रोकते हैं।', color: 0x60a5fa, anchor: [-0.56, 0.68, 0.22] },
      { id: 'pulmonary', hi: 'फुफ्फुस धमनी व शिरा (Pulmonary Vessels)', en: 'Pulmonary Artery & Vein', loc: 'हृदय के ऊपरी मध्य भाग से फेफड़ों तक', fn: 'फुफ्फुस धमनी अशुद्ध रक्त फेफड़ों को ले जाती है और फुफ्फुस शिरा शुद्ध रक्त वापस हृदय में लाती है।', enz: 'दोहरा परिसंचरण (Double Circulation) सेतु।', color: 0xa855f7, anchor: [0.40, 0.62, 0.34] }
    ],
    'nervous-brain.glb': [
      { id: 'cerebrum', hi: 'प्रमस्तिष्क / अग्रमस्तिष्क (Cerebrum)', en: 'Cerebrum (Forebrain)', loc: 'मस्तिष्क का सबसे बड़ा ऊपरी व अगला भाग', fn: 'सोचना, स्मृति, तर्क, भाषा, देखना-सुनना और सभी ऐच्छिक क्रियाओं का मुख्य नियंत्रण केंद्र।', enz: 'अग्रमस्तिष्क का प्रमुख सोचने वाला भाग।', color: 0xf472b6, anchor: [0.0, 0.62, 0.44] },
      { id: 'midbrain', hi: 'मध्यमस्तिष्क (Midbrain)', en: 'Midbrain', loc: 'अग्रमस्तिष्क और पश्चमस्तिष्क के ठीक बीच में', fn: 'दृष्टि व श्रवण संबंधी प्रतिवर्ती क्रियाओं (जैसे पुतली का आकार बदलना) का समन्वय करता है।', enz: 'संवेदी आवेगों का सेतु केंद्र।', color: 0x38bdf8, anchor: [0.08, 0.08, 0.48] },
      { id: 'cerebellum', hi: 'अनुमस्तिष्क (Cerebellum)', en: 'Cerebellum', loc: 'मस्तिष्क के पिछले निचले भाग में', fn: 'शरीर की संस्थिति (Posture), संतुलन और सटीक ऐच्छिक गतियों (जैसे साइकिल चलाना, सीधी रेखा में चलना) को नियंत्रित करता है।', enz: 'पश्चमस्तिष्क का संतुलन केंद्र।', color: 0xfbbf24, anchor: [-0.46, -0.34, -0.50] },
      { id: 'pons', hi: 'पोंस (Pons)', en: 'Pons', loc: 'मध्यमस्तिष्क के नीचे और मेडुला के ऊपर', fn: 'श्वसन की लय (Breathing Rhythm) और मस्तिष्क के विभिन्न भागों के बीच संदेशों का समन्वय करता है।', enz: 'पश्चमस्तिष्क का श्वसन नियामक भाग।', color: 0x22d3ee, anchor: [0.24, -0.30, 0.46] },
      { id: 'medulla', hi: 'मेडुला ऑब्लॉन्गेटा (Medulla Oblongata)', en: 'Medulla Oblongata', loc: 'मस्तिष्क का सबसे निचला भाग जो मेरुरज्जु से जुड़ता है', fn: 'सभी अनैच्छिक क्रियाओं — रक्तदाब, हृदय धड़कन, लार आना, खाँसी व वमन (उल्टी) का नियंत्रण करता है।', enz: 'जीवन-रक्षक अनैच्छिक क्रिया केंद्र।', color: 0xa78bfa, anchor: [0.0, -0.74, 0.22] }
    ],
    'excretory-kidneys.glb': [
      { id: 'left_kidney', hi: 'बायाँ वृक्क (Left Kidney)', en: 'Left Kidney', loc: 'उदर में रीढ़ की हड्डी के बाईं ओर', fn: 'रक्त से यूरिया, यूरिक अम्ल व अतिरिक्त जल छानकर मूत्र का निर्माण करता है।', enz: 'लगभग 10 लाख वृक्काणु (Nephrons) द्वारा निस्यंदन।', color: 0xef4444, anchor: [0.58, 0.48, 0.38] },
      { id: 'right_kidney', hi: 'दायाँ वृक्क (Right Kidney)', en: 'Right Kidney', loc: 'उदर में रीढ़ की हड्डी के दाईं ओर (यकृत के कारण थोड़ा नीचे)', fn: 'नाइट्रोजनी अपशिष्ट का निष्कासन तथा शरीर में जल-लवण संतुलन (परासरण नियमन) बनाए रखता है।', enz: 'गुच्छीय निस्यंदन व चयनात्मक पुनरावशोषण।', color: 0xdc2626, anchor: [-0.58, 0.42, 0.38] },
      { id: 'ureters', hi: 'मूत्रवाहिनी (Ureters)', en: 'Ureters (Pair)', loc: 'दोनों वृक्कों से मूत्राशय तक जाने वाली पतली नलियाँ', fn: 'वृक्कों में बने मूत्र को पेशीय क्रमाकुंचन द्वारा नीचे मूत्राशय तक पहुँचाती हैं।', enz: 'एकदिशात्मक मूत्र परिवहन नलिका।', color: 0xfbbf24, anchor: [-0.24, -0.10, 0.44] },
      { id: 'bladder', hi: 'मूत्राशय (Urinary Bladder)', en: 'Urinary Bladder', loc: 'श्रोणि (Pelvic) गुहा के निचले मध्य भाग में', fn: 'पेशीय थैली जो मूत्र को अस्थायी रूप से संग्रहीत रखती है जब तक बाहर निकालने का दाब न बने।', enz: 'तंत्रिका नियंत्रण के अधीन पेशीय भंडारण अंग।', color: 0xf59e0b, anchor: [0.0, -0.60, 0.48] },
      { id: 'urethra', hi: 'मूत्रमार्ग (Urethra)', en: 'Urethra', loc: 'मूत्राशय के सबसे निचले सिरे पर स्थित नलिका', fn: 'संग्रहीत मूत्र को शरीर से बाहर निष्कासित करने का अंतिम मार्ग।', enz: 'अवरोधिनी पेशी (Sphincter) द्वारा नियंत्रित।', color: 0x38bdf8, anchor: [0.0, -0.88, 0.42] }
    ],
    'respiratory-lungs.glb': [
      { id: 'trachea', hi: 'श्वासनली (Trachea)', en: 'Trachea (Windpipe)', loc: 'कंठ (Larynx) से वक्ष गुहा के ऊपरी मध्य भाग तक', fn: 'वायु को नासागुहा से दोनों फेफड़ों तक पहुँचाने वाली मुख्य नली।', enz: 'C-आकार के उपास्थि वलय (Cartilage Rings) इसे पिचकने से रोकते हैं।', color: 0x22d3ee, anchor: [0.0, 0.80, 0.36] },
      { id: 'bronchi', hi: 'श्वसनी (Bronchi)', en: 'Bronchi & Bronchioles', loc: 'श्वासनली के दो शाखाओं में विभाजन स्थल से फेफड़ों के भीतर', fn: 'वायु को दाएँ और बाएँ फेफड़ों की सूक्ष्म श्वसनिकाओं (Bronchioles) तक बाँटती हैं।', enz: 'शाखित वायु वितरण नलियाँ।', color: 0x38bdf8, anchor: [0.0, 0.36, 0.42] },
      { id: 'right_lung', hi: 'दायाँ फेफड़ा (Right Lung)', en: 'Right Lung', loc: 'वक्ष गुहा के दाईं ओर (3 पालियाँ / Lobes)', fn: 'अंतःश्वसन में फैलकर ऑक्सीजन युक्त वायु भरता है और गैसीय विनिमय करता है।', enz: 'स्पंजी ऊतक जो पसलियों के पिंजरे में सुरक्षित रहता है।', color: 0xfb7185, anchor: [-0.56, -0.08, 0.46] },
      { id: 'left_lung', hi: 'बायाँ फेफड़ा (Left Lung)', en: 'Left Lung', loc: 'वक्ष गुहा के बाईं ओर (हृदय के कारण थोड़ा छोटा, 2 पालियाँ)', fn: 'रक्त से CO₂ ग्रहण कर उच्छ्वसन द्वारा बाहर निकालता है और O₂ रक्त में घोलता है।', enz: 'डायाफ्राम के संकुचन से वायु दाबांतर बनता है।', color: 0xf43f5e, anchor: [0.56, -0.08, 0.46] },
      { id: 'alveoli', hi: 'कूपिकाएँ (Alveoli)', en: 'Alveoli (Air Sacs)', loc: 'श्वसनिकाओं के अंतिम सिरों पर गुब्बारे जैसी सूक्ष्म थैलियाँ', fn: 'पतली रक्त केशिकाओं के साथ O₂ और CO₂ का प्रत्यक्ष विसरण (गैसीय विनिमय) करती हैं।', enz: 'हीमोग्लोबिन O₂ से जुड़कर ऑक्सीहीमोग्लोबिन बनाता है।', color: 0xfbbf24, anchor: [0.48, -0.52, 0.48] }
    ]
  };

  // Rich 4-6 step Guided Walkthroughs with synchronized Hindi AI Voice Teacher
  const GUIDED_WALKTHROUGHS = {
    digestive: [
      { organ: 'मुख एवं लार ग्रंथियाँ', match: /mouth|मुख/i, text: 'चरण 1: मुखगुहा में दाँत भोजन को चबाकर छोटा करते हैं और लार ग्रंथियों का एमाइलेज एंजाइम जटिल स्टार्च को सरल माल्टोज़ शर्करा में बदलना शुरू करता है।' },
      { organ: 'ग्रसिका (ग्रासनली)', match: /oesophagus|esophagus|ग्रासनली|ग्रसिका/i, text: 'चरण 2: चबाया हुआ भोजन बोलस के रूप में ग्रसिका से नीचे उतरता है। इसकी पेशीय भित्ति में होने वाली क्रमाकुंचन (Peristalsis) गति भोजन को आमाशय तक पहुँचाती है।' },
      { organ: 'आमाशय (Stomach)', match: /stomach|आमाशय/i, text: 'चरण 3: आमाशय में जठर ग्रंथियाँ HCl, पेप्सिन और श्लेष्मा स्रावित करती हैं। HCl अम्लीय माध्यम बनाकर जीवाणु मारता है और पेप्सिन प्रोटीन का पाचन प्रारंभ करता है।' },
      { organ: 'यकृत व अग्न्याशय', match: /liver|pancreas|यकृत|अग्न्याशय/i, text: 'चरण 4: यकृत का पित्त रस भोजन को क्षारीय बनाकर वसा का इमल्सीकरण करता है, जबकि अग्न्याशय के ट्रिप्सिन व लाइपेज एंजाइम प्रोटीन और वसा को पचाते हैं।' },
      { organ: 'छोटी आँत (क्षुद्रांत्र)', match: /small|intestin|छोटी|आँत/i, text: 'चरण 5: छोटी आँत पूर्ण पाचन का मुख्य स्थल है। इसकी आंतरिक भित्ति पर स्थित अंगुलीनुमा रसांकुर (Villi) पचे हुए ग्लूकोज़, अमीनो अम्ल व वसीय अम्लों को रक्त में अवशोषित करते हैं।' },
      { organ: 'बड़ी आँत व मलाशय', match: /large|rectum|बड़ी|मलाशय/i, text: 'चरण 6: अपचित भोजन बड़ी आँत में पहुँचता है जहाँ अतिरिक्त जल और खनिज लवण सोख लिए जाते हैं, और शेष ठोस अपशिष्ट मलाशय द्वारा शरीर से बाहर निकल जाता है।' }
    ],
    circulatory: [
      { organ: 'महाशिरा (Vena Cava)', match: /venacava|vena|महाशिरा/i, text: 'चरण 1: पूरे शरीर की कोशिकाओं से CO₂ युक्त विऑक्सीजनित (अशुद्ध) रक्त ऊर्ध्व व निम्न महाशिरा द्वारा हृदय के दाएँ आलिंद में लाया जाता है।' },
      { organ: 'दायाँ आलिंद (Right Atrium)', match: /ra|right.?atrium|दायाँ आलिंद/i, text: 'चरण 2: दायाँ आलिंद शिथिल होकर महाशिरा से अशुद्ध रक्त भरता है और संकुचित होकर त्रिवलन कपाट के माध्यम से रक्त को दाएँ निलय में भेजता है।' },
      { organ: 'दायाँ निलय (Right Ventricle)', match: /rv|right.?ventricle|दायाँ निलय/i, text: 'चरण 3: दायाँ निलय संकुचित होकर इस विऑक्सीजनित रक्त को फुफ्फुस धमनी के रास्ते ऑक्सीजन ग्रहण करने के लिए फेफड़ों में पंप करता है।' },
      { organ: 'फुफ्फुस धमनी व शिरा', match: /pulmonary|फुफ्फुस/i, text: 'चरण 4: फेफड़ों की कूपिकाओं में रक्त CO₂ छोड़कर शुद्ध ऑक्सीजन ग्रहण करता है, फिर फुफ्फुस शिरा इस शुद्ध रक्त को वापस हृदय के बाएँ आलिंद में लाती है।' },
      { organ: 'बायाँ आलिंद व बायाँ निलय', match: /lv|left.?ventricle|बायाँ निलय|बायाँ आलिंद/i, text: 'चरण 5: बाएँ आलिंद से शुद्ध रक्त द्विवलन कपाट द्वारा बाएँ निलय में आता है। बाएँ निलय की पेशीय भित्ति सबसे मोटी होती है ताकि वह उच्च दाब पर रक्त पंप कर सके।' },
      { organ: 'महाधमनी (Aorta)', match: /aorta|महाधमनी/i, text: 'चरण 6: बायाँ निलय शुद्ध ऑक्सीजनित रक्त को महाधमनी में पंप करता है, जहाँ से यह पूरे शरीर के अंगों तक पहुँचता है। इसी कारण मानव में दोहरा परिसंचरण होता है।' }
    ],
    respiratory: [
      { organ: 'श्वासनली (Trachea)', match: /trachea|श्वासनली/i, text: 'चरण 1: अंतःश्वसन के समय डायाफ्राम नीचे की ओर चपटा होता है और स्वच्छ वायु नासागुहा से होते हुए उपास्थि वलयों वाली श्वासनली में प्रवेश करती है।' },
      { organ: 'श्वसनी (Bronchi)', match: /bronch|श्वसनी/i, text: 'चरण 2: श्वासनली वक्ष गुहा में दाईं और बाईं श्वसनी में विभाजित होकर वायु को दोनों फेफड़ों के भीतर महीन श्वसनिकाओं तक पहुँचाती है।' },
      { organ: 'दायाँ व बायाँ फेफड़ा', match: /right_lung|left_lung|lung|फेफड़ा|फेफड़े/i, text: 'चरण 3: दोनों स्पंजी फेफड़े ऑक्सीजन युक्त वायु से भरकर फूल जाते हैं, जिससे वक्ष गुहा का आयतन बढ़ता है और वायु दाब कम होने से हवा अंदर खिंचती है।' },
      { organ: 'कूपिकाएँ (Alveoli)', match: /alveoli|कूपिका/i, text: 'चरण 4: लाखों गुब्बारेनुमा कूपिकाओं की पतली भित्ति पर विसरण द्वारा ऑक्सीजन रक्त के हीमोग्लोबिन से जुड़ती है और CO₂ रक्त से निकलकर कूपिकाओं में आ जाती है।' },
      { organ: 'उच्छ्वसन (Exhalation)', match: /trachea|diaphragm|श्वासनली|डायाफ्राम/i, text: 'चरण 5: उच्छ्वसन में डायाफ्राम पुनः ऊपर उठकर गुंबदाकार हो जाता है और CO₂ युक्त वायु श्वसनी व श्वासनली से होते हुए नासिका द्वारा बाहर निकल जाती है।' }
    ],
    excretory: [
      { organ: 'बायाँ व दायाँ वृक्क (Kidneys)', match: /left_kidney|right_kidney|kidney|वृक्क|cortex/i, text: 'चरण 1: उदर में रीढ़ की हड्डी के दोनों ओर स्थित एक जोड़ी वृक्क रक्त में घुले नाइट्रोजनी अपशिष्ट (यूरिया और यूरिक अम्ल) को लगातार छानते हैं।' },
      { organ: 'वृक्काणु निस्यंदन (Filtration)', match: /right_kidney|bowman|glomerulus|nephron|वृक्काणु|बोमन/i, text: 'चरण 2: प्रत्येक वृक्क में स्थित लगभग 10 लाख वृक्काणुओं के केशिकागुच्छ उच्च दाब पर रक्त को छानते हैं और उपयोगी ग्लूकोज़ व जल का चयनात्मक पुनरावशोषण करते हैं।' },
      { organ: 'मूत्रवाहिनी (Ureters)', match: /ureter|मूत्रवाहिनी/i, text: 'चरण 3: वृक्कों में तैयार मूत्र दोनों पतली मूत्रवाहिनियों की पेशीय तरंगों द्वारा धीरे-धीरे नीचे की ओर मूत्राशय तक पहुँचाया जाता है।' },
      { organ: 'मूत्राशय (Urinary Bladder)', match: /bladder|मूत्राशय/i, text: 'चरण 4: श्रोणि क्षेत्र में स्थित पेशीय मूत्राशय मूत्र को अस्थायी रूप से संग्रहीत रखता है और भरने पर तंत्रिका तंत्र को निष्कासन का संकेत देता है।' },
      { organ: 'मूत्रमार्ग (Urethra)', match: /urethra|मूत्रमार्ग/i, text: 'चरण 5: अवरोधिनी पेशियों के शिथिल होते ही संग्रहीत मूत्र मूत्रमार्ग के रास्ते सुरक्षित रूप से शरीर से बाहर निकल जाता है।' }
    ],
    nervous: [
      { organ: 'प्रमस्तिष्क / अग्रमस्तिष्क', match: /cerebrum|brain|प्रमस्तिष्क|मस्तिष्क|soma|receptor/i, text: 'चरण 1: अग्रमस्तिष्क का प्रमस्तिष्क भाग सोचने, स्मृति, तर्क और आँख-कान-त्वचा से प्राप्त संवेदी सूचनाओं को समझने का मुख्य केंद्र है।' },
      { organ: 'मध्यमस्तिष्क (Midbrain)', match: /midbrain|मध्यमस्तिष्क|dendrite|sensory/i, text: 'चरण 2: मध्यमस्तिष्क अग्रमस्तिष्क और पश्चमस्तिष्क के बीच संकेतों का सेतु है और दृष्टि व श्रवण से जुड़ी त्वरित प्रतिवर्ती क्रियाओं का समन्वय करता है।' },
      { organ: 'अनुमस्तिष्क (Cerebellum)', match: /cerebellum|अनुमस्तिष्क|axon|spinal/i, text: 'चरण 3: पश्चमस्तिष्क में स्थित अनुमस्तिष्क हमारे शरीर के संतुलन, संस्थिति और साइकिल चलाने या पेन पकड़ने जैसी सटीक ऐच्छिक गतियों को नियंत्रित करता है।' },
      { organ: 'पोंस (Pons)', match: /pons|पोंस|myelin|relay/i, text: 'चरण 4: पोंस श्वसन क्रिया की नियमित लय को संतुलित रखने तथा मस्तिष्क के विभिन्न हिस्सों के बीच तंत्रिका आवेगों को जोड़ने में सहायक होता है।' },
      { organ: 'मेडुला ऑब्लॉन्गेटा', match: /medulla|मेडुला|synapse|motor|effector/i, text: 'चरण 5: मेडुला हृदय की धड़कन, रक्तदाब, लार आना और वमन जैसी सभी अनैच्छिक क्रियाओं को नियंत्रित करता है और आगे मेरुरज्जु से जुड़ता है।' }
    ],
    eye3d: [
      { organ: 'कॉर्निया (स्वच्छ मंडल)', match: /cornea|कॉर्निया/i, text: 'चरण 1: किसी वस्तु से आने वाली प्रकाश किरणें सबसे पहले नेत्र के पारदर्शी उभरे भाग कॉर्निया पर पड़ती हैं, जहाँ प्रकाश का अधिकांश अपवर्तन होता है।' },
      { organ: 'परितारिका एवं पुतली', match: /iris|परितारिका/i, text: 'चरण 2: कॉर्निया के पीछे स्थित रंगीन परितारिका पुतली के आकार को छोटा या बड़ा करके नियंत्रित करती है कि आँख के भीतर कितना प्रकाश प्रवेश करे।' },
      { organ: 'अभिनेत्र लेंस', match: /lens|लेंस/i, text: 'चरण 3: पक्ष्माभी पेशियाँ लचीले उत्तल अभिनेत्र लेंस की फोकस दूरी को समायोजित (समंजन क्षमता) करती हैं ताकि दूर या पास की वस्तु स्पष्ट फोकस हो सके।' },
      { organ: 'रेटिना (दृष्टिपटल)', match: /retina|रेटिना/i, text: 'चरण 4: अपवर्तित किरणें रेटिना पर अभिसरित होकर वस्तु का वास्तविक और उल्टा प्रतिबिंब बनाती हैं, जहाँ शंकु व शलाका कोशिकाएँ विद्युत संकेत उत्पन्न करती हैं।' },
      { organ: 'दृक् तंत्रिका (Optic Nerve)', match: /optic|दृक्/i, text: 'चरण 5: दृक् तंत्रिका इन विद्युत संकेतों को तुरंत मस्तिष्क के दृष्टि केंद्र तक भेजती है, जहाँ मस्तिष्क हमें वस्तु का सीधा और स्पष्ट दृश्य अनुभव कराता है।' }
    ],
    reproductive_male: [
      { organ: 'वृषण व वृषणकोष (Testes & Scrotum)', match: /testes|scrotum|वृषण/i, text: 'चरण 1: उदर गुहा के बाहर वृषणकोष में स्थित वृषण शरीर से 2–3°C कम तापमान पर नर युग्मक (शुक्राणु) तथा टेस्टोस्टेरॉन हार्मोन का निर्माण करते हैं।' },
      { organ: 'अधिवृषण (Epididymis)', match: /epididymis|अधिवृषण/i, text: 'चरण 2: वृषण में बने शुक्राणु अधिवृषण में एकत्र होकर परिपक्व होते हैं और तैरने की गतिशीलता प्राप्त करते हैं।' },
      { organ: 'शुक्रवाहिनी (Vas Deferens)', match: /vas|शुक्रवाहिनी/i, text: 'चरण 3: परिपक्व शुक्राणु लंबी पेशीय शुक्रवाहिनी के माध्यम से ऊपर उठकर मूत्राशय के पास से होते हुए मूत्रमार्ग की ओर आगे बढ़ते हैं।' },
      { organ: 'शुक्राशय व प्रोस्टेट ग्रंथि', match: /seminal|prostate|शुक्राशय|प्रोस्टेट/i, text: 'चरण 4: शुक्राशय और प्रोस्टेट ग्रंथि पोषक व क्षारीय तरल स्रावित करती हैं जो शुक्राणुओं को ऊर्जा देता है और उनके परिवहन को सुगम बनाता है।' },
      { organ: 'मूत्रमार्ग व शिश्न', match: /urethra|penis|मूत्रमार्ग|शिश्न/i, text: 'चरण 5: मूत्रमार्ग नर शरीर में मूत्र और शुक्राणु दोनों के निकास का साझा मार्ग है, जो बाह्य जननांग शिश्न से होकर बाहर खुलता है।' }
    ],
    reproductive_female: [
      { organ: 'दायाँ व बायाँ अंडाशय (Ovaries)', match: /ovary|अंडाशय/i, text: 'चरण 1: मादा के निचले उदर में स्थित दोनों अंडाशय प्रतिमाह बारी-बारी से एक परिपक्व अंडाणु (Egg) मुक्त करते हैं तथा एस्ट्रोजन व प्रोजेस्टेरॉन हार्मोन स्रावित करते हैं।' },
      { organ: 'अंडवाहिका / फैलोपियन नलिका', match: /fallopian|अंडवाहिका/i, text: 'चरण 2: अंडाशय से निकला अंडाणु कीपनुमा अंडवाहिका में प्रवेश करता है। शुक्राणु और अंडाणु का निषेचन (Fertilisation) इसी फैलोपियन नलिका में होता है।' },
      { organ: 'गर्भाशय (Uterus)', match: /uterus|गर्भाशय/i, text: 'चरण 3: निषेचन के बाद बना युग्मनज विभाजित होकर भ्रूण बनता है और गर्भाशय की मोटी रक्तयुक्त भित्ति में रोपित होकर प्लैसेंटा द्वारा माँ से पोषण पाता है।' },
      { organ: 'गर्भाशय ग्रीवा (Cervix)', match: /cervix|ग्रीवा/i, text: 'चरण 4: गर्भाशय का संकरा निचला पेशीय द्वार ग्रीवा (Cervix) कहलाता है जो गर्भावस्था के दौरान विकसित हो रहे भ्रूण की रक्षा करता है।' },
      { organ: 'योनि (Vagina)', match: /vagina|योनि/i, text: 'चरण 5: योनि एक लचीली पेशीय नलिका है जो गर्भाशय ग्रीवा को बाह्य शरीर से जोड़ती है और प्रसव के समय जन्म नाल का कार्य करती है।' }
    ],
    flower: [
      { organ: 'बाह्यदल व दलपुंज (Sepals & Petals)', match: /sepal|petal|बाह्यदल|दलपुंज/i, text: 'चरण 1: हरे बाह्यदल कली अवस्था में पुष्प की रक्षा करते हैं, जबकि चमकीली रंगीन पंखुड़ियाँ (दलपुंज) परागण के लिए कीटों को आकर्षित करती हैं।' },
      { organ: 'पुंकेसर — परागकोष व पुंतंतु', match: /anther|filament|परागकोष|पुंतंतु/i, text: 'चरण 2: पुंकेसर पुष्प का नर जनन अंग है। इसके शीर्ष परागकोष में पीले परागकण बनते हैं जिनमें नर युग्मक उपस्थित होते हैं।' },
      { organ: 'वर्तिकाग्र व वर्तिका', match: /stigma|style|वर्तिकाग्र|वर्तिका/i, text: 'चरण 3: परागण द्वारा परागकण चिपचिपे वर्तिकाग्र पर पहुँचकर अंकुरित होते हैं और पराग नलिका वर्तिका से होती हुई अंडाशय की ओर बढ़ती है।' },
      { organ: 'अंडाशय व बीजांड (Ovary & Ovule)', match: /ovary|ovule|अंडाशय|बीजांड/i, text: 'चरण 4: पराग नलिका नर युग्मक को बीजांड की अंड कोशिका तक पहुँचाती है। निषेचन के बाद बीजांड से बीज और अंडाशय से फल का निर्माण होता है।' }
    ],
    plant: [
      { organ: 'कोशिका भित्ति व झिल्ली', match: /wall|membrane|भित्ति|झिल्ली/i, text: 'चरण 1: पादप कोशिका के चारों ओर सेलुलोज़ की दृढ़ कोशिका भित्ति होती है, जिसके भीतर चयनात्मक पारगम्य कोशिका झिल्ली पदार्थों का आवागमन नियंत्रित करती है।' },
      { organ: 'केंद्रक (Nucleus)', match: /nucleus|केंद्रक/i, text: 'चरण 2: केंद्रक कोशिका का नियंत्रण केंद्र है जिसमें DNA और गुणसूत्र आनुवंशिक सूचनाएँ संचित रखते हैं तथा कोशिका विभाजन को निर्देशित करते हैं।' },
      { organ: 'हरितलवक (Chloroplasts)', match: /chloroplast|हरितलवक/i, text: 'चरण 3: हरे हरितलवकों में स्थित क्लोरोफिल सूर्य के प्रकाश को अवशोषित कर CO₂ और जल से प्रकाश संश्लेषण द्वारा ग्लूकोज़ का निर्माण करता है।' },
      { organ: 'माइटोकॉन्ड्रिया व रसधानी', match: /mitochondria|vacuole|माइटोकॉन्ड्रिया|रसधानी/i, text: 'चरण 4: माइटोकॉन्ड्रिया कोशिका का ऊर्जाघर है जहाँ वायवीय श्वसन द्वारा ATP ऊर्जा बनती है, और केंद्रीय रसधानी जल व पोषक तत्व संग्रहीत करती है।' }
    ],
    asexual: [
      { organ: 'अमीबा में द्विखंडन', match: /amoeba|अमीबा/i, text: 'चरण 1: एककोशिकीय अमीबा में कोशिका विभाजन किसी भी तल से होकर दो समान संतति अमीबा बनाता है — इसे द्विखंडन (Binary Fission) कहते हैं।' },
      { organ: 'हाइड्रा में मुकुलन', match: /hydra|हाइड्रा/i, text: 'चरण 2: हाइड्रा में पुनरुद्भवन कोशिकाओं के विभाजन से शरीर पर एक कलिका (Bud) उभरती है, जो विकसित होकर नया स्वतंत्र हाइड्रा बन जाती है।' },
      { organ: 'प्लैनेरिया में पुनरुद्भवन', match: /planaria|प्लैनेरिया/i, text: 'चरण 3: प्लैनेरिया के शरीर के कई टुकड़े हो जाने पर भी प्रत्येक टुकड़ा विशिष्ट कोशिकाओं द्वारा विभाजित होकर पूर्ण नया जीव बना लेता है।' },
      { organ: 'राइजोपस व ब्रायोफिलम', match: /rhizopus|bryophyllum|राइजोपस|ब्रायोफिलम/i, text: 'चरण 4: राइजोपस बीजाणुधानी से बीजाणु छोड़कर और ब्रायोफिलम पत्ती के किनारों की कलिकाओं (कायिक प्रवर्धन) से नए पौधे उत्पन्न करता है।' }
    ],
    heredity: [
      { organ: 'जनक पौधे (TT × tt)', match: /parent|जनक/i, text: 'चरण 1: मेंडल ने शुद्ध लंबे (TT) और शुद्ध बौने (tt) मटर के पौधों के बीच पर-परागण कराकर एकसंकर क्रॉस प्रारंभ किया।' },
      { organ: 'F1 पीढ़ी संकर (Tt)', match: /f1|संकर/i, text: 'चरण 2: प्रभाविता के नियम के कारण F1 पीढ़ी के सभी 100% पौधे लंबे (Tt) प्राप्त हुए, क्योंकि लंबाई (T) प्रभावी और बौनापन (t) अप्रभावी लक्षण है।' },
      { organ: 'पनेट वर्ग (Tt × Tt)', match: /punnett|पनेट/i, text: 'चरण 3: F1 पीढ़ी के पौधों में स्वपरागण कराने पर पनेट वर्ग में चार संभावित संयोग बनते हैं: TT, Tt, Tt और tt।' },
      { organ: 'F2 पीढ़ी अनुपात (3:1 व 1:2:1)', match: /f2|F2/i, text: 'चरण 4: F2 पीढ़ी में लक्षणप्ररूप अनुपात 3:1 (3 लंबे : 1 बौना) तथा जीनप्ररूप अनुपात 1:2:1 (1 TT : 2 Tt : 1 tt) प्राप्त होता है।' }
    ]
  };

  function getActiveWalkthrough() {
    if (bioCurrentMod === 'reproductive') {
      const isFemale = String(bioActivePartKey || '').includes('female') || String(bioCurrentGlbUrl || '').includes('female');
      return isFemale ? GUIDED_WALKTHROUGHS.reproductive_female : GUIDED_WALKTHROUGHS.reproductive_male;
    }
    return GUIDED_WALKTHROUGHS[bioCurrentMod] || GUIDED_WALKTHROUGHS.digestive;
  }

  function updateGuidePlayBtnUI() {
    const btn = document.getElementById('bio-guide-play');
    if (!btn) return;
    if (bioGuideAutoPlaying) {
      btn.textContent = '⏹ AI गाइड रोकें';
      btn.className = 'px-3 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/60 text-rose-100 text-xs font-bold transition whitespace-nowrap';
    } else {
      btn.textContent = '🔊 AI गाइड बोलकर समझाएँ';
      btn.className = 'px-3 py-1 rounded-lg bg-gradient-to-r from-amber-500/25 to-emerald-500/25 hover:from-amber-500/40 hover:to-emerald-500/40 border border-amber-400/50 text-amber-100 text-xs font-bold transition whitespace-nowrap';
    }
  }

  function stopGuidedWalkthrough(silent = false) {
    bioGuideAutoPlaying = false;
    if (bioGuideTimer) {
      clearTimeout(bioGuideTimer);
      bioGuideTimer = null;
    }
    if (!silent && typeof HindiVoice !== 'undefined' && HindiVoice && HindiVoice.stop) {
      HindiVoice.stop();
    }
    updateGuidePlayBtnUI();
  }

  function goToGuideStep(stepIndex, shouldSpeak = false) {
    const steps = getActiveWalkthrough();
    if (!steps || !steps.length) return;
    const total = steps.length;
    bioGuideStepIdx = ((stepIndex % total) + total) % total;
    const step = steps[bioGuideStepIdx];

    const badgeEl = document.getElementById('bio-guide-badge');
    const organEl = document.getElementById('bio-guide-organ');
    const textEl = document.getElementById('bio-step-text');
    if (badgeEl) badgeEl.textContent = `चरण ${bioGuideStepIdx + 1} / ${total}`;
    if (organEl) organEl.textContent = step.organ;
    if (textEl) textEl.textContent = step.text;

    // Highlight matching 3D organ/hotspot in bright gold & place pulsing beacon on it
    let matchedNode = null;
    if (bioGlbNodes.length && step.match) {
      matchedNode = bioGlbNodes.find(n => step.match.test(n.id) || step.match.test(n.meta.hi) || step.match.test(n.meta.en));
    }
    if (!matchedNode && bioGlbNodes.length) {
      matchedNode = bioGlbNodes[bioGuideStepIdx % bioGlbNodes.length];
    }
    if (matchedNode) {
      selectGLBNode(matchedNode.id, true);
      if (bioGuideBeacon) {
        const wPos = new THREE.Vector3();
        if (matchedNode.mesh.userData && matchedNode.mesh.userData.isHotspot) {
          matchedNode.mesh.getWorldPosition(wPos);
        } else {
          const b = new THREE.Box3().setFromObject(matchedNode.mesh);
          if (!b.isEmpty()) b.getCenter(wPos);
          else matchedNode.mesh.getWorldPosition(wPos);
        }
        bioGuideBeacon.position.copy(wPos);
        bioGuideBeacon.visible = true;
      }
    }

    if (bioGuideTimer) {
      clearTimeout(bioGuideTimer);
      bioGuideTimer = null;
    }

    if (shouldSpeak) {
      if (typeof HindiVoice !== 'undefined' && HindiVoice && HindiVoice.stop) HindiVoice.stop();
      const myStep = bioGuideStepIdx;
      const myMod = bioCurrentMod;
      if (typeof speakHindi === 'function') {
        speakHindi(step.text, () => {
          if (!bioGuideAutoPlaying || bioCurrentMod !== myMod || bioGuideStepIdx !== myStep) return;
          if (bioGuideStepIdx + 1 < total) {
            bioGuideTimer = setTimeout(() => {
              if (bioGuideAutoPlaying && bioCurrentMod === myMod) {
                goToGuideStep(bioGuideStepIdx + 1, true);
              }
            }, 1200);
          } else {
            stopGuidedWalkthrough(true);
            showToast('सभी चरण पूर्ण हुए ✓');
          }
        });
      }
    }
  }
  let bioCurrentGlbUrl = null;
  let bioCurrentGlbTitle = 'SCIENCEVERSE 10 3D Model';
  let bioGlbNodes = [];
  let bioGlbLoadSeq = 0;
  let bioXrayMode = false;
  let bioIsolateMode = false;

  function updateLiveAnimBtnUI() {
    const procBtn = document.getElementById('bio-procedural-btn');
    if (!procBtn) return;
    procBtn.textContent = bioGlbAnimActive ? '✨ लाइव एनीमेशन ✓' : '✨ लाइव एनीमेशन';
    procBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ' + (
      bioGlbAnimActive
        ? 'bg-emerald-500/25 border border-emerald-400/55 text-emerald-100 shadow-sm shadow-emerald-500/20'
        : 'bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300'
    );
  }

  // Build glowing, anatomically aligned live particle flow directly ON TOP OF any loaded GLB model
  function buildGLBLiveOverlay(modKey, totalBox) {
    if (bioGlbAnimGroup && bioGlbAnimGroup.parent) {
      bioGlbAnimGroup.parent.remove(bioGlbAnimGroup);
      if (window.SV_GLB) window.SV_GLB.disposeObject3D(bioGlbAnimGroup);
    }
    bioGlbAnimGroup = new THREE.Group();
    bioGlbAnimGroup.name = 'SV_GLB_LiveOverlay';
    const c = totalBox.getCenter(new THREE.Vector3());
    const s = totalBox.getSize(new THREE.Vector3());
    const hx = Math.max(0.6, s.x * 0.5);
    const hy = Math.max(0.6, s.y * 0.5);
    const hz = Math.max(0.45, s.z * 0.5);

    const makeGlowOrb = (hex, r = 0.085) => new THREE.Mesh(
      new THREE.SphereGeometry(r, 14, 14),
      new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.15, roughness: 0.2 })
    );
    const addFlowCurve = (pts, hex, count, r = 0.08, type = 'flow') => {
      const curve = new THREE.CatmullRomCurve3(pts);
      for (let i = 0; i < count; i++) {
        const orb = makeGlowOrb(hex, r);
        bioGlbAnimGroup.add(orb);
        bioParticles.push({ type, mesh: orb, path: curve, offset: i / count, isGlbOverlay: true });
      }
    };

    if (modKey === 'digestive') {
      addFlowCurve([
        new THREE.Vector3(c.x, c.y + hy * 0.92, c.z + hz * 0.35),
        new THREE.Vector3(c.x, c.y + hy * 0.45, c.z + hz * 0.25),
        new THREE.Vector3(c.x + hx * 0.32, c.y + hy * 0.14, c.z + hz * 0.38),
        new THREE.Vector3(c.x - hx * 0.18, c.y - hy * 0.22, c.z + hz * 0.42),
        new THREE.Vector3(c.x + hx * 0.26, c.y - hy * 0.46, c.z + hz * 0.36),
        new THREE.Vector3(c.x, c.y - hy * 0.88, c.z + hz * 0.28)
      ], 0xfbbf24, 5, 0.095, 'flow');
    } else if (modKey === 'respiratory') {
      // Cyan O2 inhaling into both lungs
      addFlowCurve([
        new THREE.Vector3(c.x, c.y + hy * 0.95, c.z + hz * 0.35),
        new THREE.Vector3(c.x, c.y + hy * 0.38, c.z + hz * 0.32),
        new THREE.Vector3(c.x + hx * 0.48, c.y - hy * 0.05, c.z + hz * 0.42),
        new THREE.Vector3(c.x + hx * 0.38, c.y - hy * 0.55, c.z + hz * 0.36)
      ], 0x22d3ee, 5, 0.075, 'flow');
      addFlowCurve([
        new THREE.Vector3(c.x, c.y + hy * 0.95, c.z + hz * 0.35),
        new THREE.Vector3(c.x, c.y + hy * 0.38, c.z + hz * 0.32),
        new THREE.Vector3(c.x - hx * 0.48, c.y - hy * 0.05, c.z + hz * 0.42),
        new THREE.Vector3(c.x - hx * 0.38, c.y - hy * 0.55, c.z + hz * 0.36)
      ], 0x22d3ee, 5, 0.075, 'flow');
      // Amber CO2 exhaling upward
      addFlowCurve([
        new THREE.Vector3(c.x - hx * 0.32, c.y - hy * 0.45, c.z + hz * 0.48),
        new THREE.Vector3(c.x - hx * 0.12, c.y + hy * 0.18, c.z + hz * 0.46),
        new THREE.Vector3(c.x, c.y + hy * 0.95, c.z + hz * 0.42)
      ], 0xf59e0b, 4, 0.07, 'flow');
    } else if (modKey === 'circulatory') {
      // Red oxygenated systemic loop
      addFlowCurve([
        new THREE.Vector3(c.x + hx * 0.35, c.y + hy * 0.25, c.z + hz * 0.45),
        new THREE.Vector3(c.x + hx * 0.45, c.y - hy * 0.35, c.z + hz * 0.48),
        new THREE.Vector3(c.x + hx * 0.12, c.y + hy * 0.82, c.z + hz * 0.42),
        new THREE.Vector3(c.x + hx * 0.78, c.y + hy * 0.18, c.z + hz * 0.22),
        new THREE.Vector3(c.x + hx * 0.35, c.y + hy * 0.25, c.z + hz * 0.45)
      ], 0xef4444, 6, 0.08, 'flow');
      // Blue deoxygenated pulmonary loop
      addFlowCurve([
        new THREE.Vector3(c.x - hx * 0.65, c.y + hy * 0.55, c.z + hz * 0.32),
        new THREE.Vector3(c.x - hx * 0.35, c.y + hy * 0.18, c.z + hz * 0.45),
        new THREE.Vector3(c.x - hx * 0.32, c.y - hy * 0.38, c.z + hz * 0.48),
        new THREE.Vector3(c.x - hx * 0.15, c.y + hy * 0.75, c.z + hz * 0.38),
        new THREE.Vector3(c.x - hx * 0.65, c.y + hy * 0.55, c.z + hz * 0.32)
      ], 0x3b82f6, 6, 0.08, 'flow');
    } else if (modKey === 'excretory') {
      // Golden urine filtrate drops from both kidneys -> ureters -> bladder -> urethra
      addFlowCurve([
        new THREE.Vector3(c.x - hx * 0.52, c.y + hy * 0.45, c.z + hz * 0.42),
        new THREE.Vector3(c.x - hx * 0.26, c.y - hy * 0.08, c.z + hz * 0.42),
        new THREE.Vector3(c.x, c.y - hy * 0.62, c.z + hz * 0.42),
        new THREE.Vector3(c.x, c.y - hy * 0.92, c.z + hz * 0.40)
      ], 0xfacc15, 4, 0.075, 'flow');
      addFlowCurve([
        new THREE.Vector3(c.x + hx * 0.52, c.y + hy * 0.45, c.z + hz * 0.42),
        new THREE.Vector3(c.x + hx * 0.26, c.y - hy * 0.08, c.z + hz * 0.42),
        new THREE.Vector3(c.x, c.y - hy * 0.62, c.z + hz * 0.42),
        new THREE.Vector3(c.x, c.y - hy * 0.92, c.z + hz * 0.40)
      ], 0xfacc15, 4, 0.075, 'flow');
    } else if (modKey === 'nervous') {
      // Electric cyan nerve impulses zipping across brain / neuron
      addFlowCurve([
        new THREE.Vector3(c.x - hx * 0.68, c.y + hy * 0.28, c.z + hz * 0.45),
        new THREE.Vector3(c.x - hx * 0.15, c.y + hy * 0.55, c.z + hz * 0.50),
        new THREE.Vector3(c.x + hx * 0.35, c.y + hy * 0.15, c.z + hz * 0.48),
        new THREE.Vector3(c.x, c.y - hy * 0.72, c.z + hz * 0.42)
      ], 0x22d3ee, 6, 0.075, 'flow');
      addFlowCurve([
        new THREE.Vector3(c.x + hx * 0.62, c.y + hy * 0.35, c.z + hz * 0.45),
        new THREE.Vector3(c.x, c.y + hy * 0.08, c.z + hz * 0.52),
        new THREE.Vector3(c.x - hx * 0.45, c.y - hy * 0.45, c.z + hz * 0.44)
      ], 0xfbbf24, 4, 0.068, 'flow');
    } else if (modKey === 'eye3d') {
      // Golden light rays entering Cornea -> Pupil -> Lens -> converging on Retina
      [-0.32, 0, 0.32].forEach(yOff => {
        addFlowCurve([
          new THREE.Vector3(c.x, c.y + hy * yOff, c.z + hz * 1.55),
          new THREE.Vector3(c.x, c.y + hy * yOff * 0.65, c.z + hz * 0.75),
          new THREE.Vector3(c.x, c.y + hy * yOff * 0.22, c.z + hz * 0.15),
          new THREE.Vector3(c.x, c.y, c.z - hz * 0.68)
        ], 0xfde047, 3, 0.062, 'flow');
      });
    } else if (modKey === 'flower') {
      // Glowing yellow pollen grains Anther -> Stigma -> down Style -> Ovary
      addFlowCurve([
        new THREE.Vector3(c.x + hx * 0.42, c.y + hy * 0.62, c.z + hz * 0.35),
        new THREE.Vector3(c.x + hx * 0.16, c.y + hy * 0.92, c.z + hz * 0.35),
        new THREE.Vector3(c.x, c.y + hy * 0.78, c.z + hz * 0.38),
        new THREE.Vector3(c.x, c.y + hy * 0.25, c.z + hz * 0.38),
        new THREE.Vector3(c.x, c.y - hy * 0.28, c.z + hz * 0.38)
      ], 0xfacc15, 5, 0.075, 'flow');
    } else {
      // Gentle bio-highlight halo particles for Plant Cell / Reproductive / Asexual / Heredity
      addFlowCurve([
        new THREE.Vector3(c.x - hx * 0.72, c.y + hy * 0.45, c.z + hz * 0.45),
        new THREE.Vector3(c.x, c.y + hy * 0.65, c.z + hz * 0.55),
        new THREE.Vector3(c.x + hx * 0.72, c.y + hy * 0.45, c.z + hz * 0.45),
        new THREE.Vector3(c.x + hx * 0.62, c.y - hy * 0.45, c.z + hz * 0.45),
        new THREE.Vector3(c.x - hx * 0.62, c.y - hy * 0.45, c.z + hz * 0.45),
        new THREE.Vector3(c.x - hx * 0.72, c.y + hy * 0.45, c.z + hz * 0.45)
      ], 0x38bdf8, 4, 0.06, 'flow');
    }

    bioGlbAnimGroup.visible = bioGlbAnimActive;
    bioRootGroup.add(bioGlbAnimGroup);
  }

  function updateBioTabPills(modKey) {
    document.querySelectorAll('.bio-tab').forEach(btn => {
      const on = btn.dataset.bio === modKey;
      btn.className = 'bio-tab shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition ' +
        (on ? 'bg-sky-500/25 border border-sky-400/60 text-white shadow-sm shadow-sky-500/20' : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10');
    });
  }

  function resetBioViewModes() {
    bioExploded = false;
    bioXrayMode = false;
    bioIsolateMode = false;
    const expBtn = document.getElementById('bio-explode-btn');
    const xrayBtnEl = document.getElementById('bio-xray-btn');
    const isoBtnEl = document.getElementById('bio-isolate-part-btn');
    if (expBtn) expBtn.classList.remove('active', 'bg-amber-500/25', 'border-amber-400');
    if (xrayBtnEl) xrayBtnEl.classList.remove('active', 'bg-cyan-500/30');
    if (isoBtnEl) isoBtnEl.classList.remove('active', 'bg-sky-500/30');
  }

  function mountLoadedGLB(result) {
    if (result && result.entry) {
      bioCurrentGlbUrl = result.entry.localUrl || result.entry.cdnUrl || null;
      bioCurrentGlbTitle = result.entry.title || 'SCIENCEVERSE 10 3D Model';
    }
    if (!bioInitialized) initBio3DIfNeeded();
    bioGlbModeActive = true;
    bioSelectedOrganId = null;
    resetBioViewModes();
    bioGlbNodes = [];
    while (bioRootGroup.children.length) {
      const ch = bioRootGroup.children[0];
      bioRootGroup.remove(ch);
      if (window.SV_GLB) window.SV_GLB.disposeObject3D(ch);
    }
    bioOrganMeshes = [];
    bioParticles = [];

    const sceneRoot = result.gltf.scene;
    window.SV_GLB.normalizeModelToViewport(sceneRoot, 3.6);
    bioRootGroup.add(sceneRoot);
    sceneRoot.updateMatrixWorld(true);

    // Frame the full 3D GLB model cleanly in the center of the camera viewport
    camSpherical.radius = 7.2;
    camSpherical.theta = 0.28;
    camSpherical.phi = 1.38;
    camSpherical.panX = 0;
    camSpherical.panY = 0;
    if (bioCamera) {
      bioCamera.position.set(
        camSpherical.radius * Math.sin(camSpherical.phi) * Math.sin(camSpherical.theta),
        camSpherical.radius * Math.cos(camSpherical.phi),
        camSpherical.radius * Math.sin(camSpherical.phi) * Math.cos(camSpherical.theta)
      );
      bioCamera.lookAt(0, 0, 0);
    }

    // Overall & stand-excluding anatomical bounding box for accurate pins and Exploded View
    const { totalBox, anaBox } = computeAnatomicalBounds(sceneRoot, bioCurrentGlbUrl);
    bioLastTotalBoxMinY = totalBox.min.y;
    bioLastAnaBoxMinY = anaBox.min.y;
    bioActivePartKey = (result && result.entry && result.entry.activePartKey) ? result.entry.activePartKey : '';
    const modelCenter = anaBox.getCenter(new THREE.Vector3());

    let meshIdx = 0;
    const listEl = document.getElementById('bio-organ-list');
    const labelsLayer = document.getElementById('bio-labels-layer');
    if (listEl) listEl.innerHTML = '';
    if (labelsLayer) labelsLayer.innerHTML = '';
    bioLabelState.clear();
    const seenLabelNames = new Set();

    sceneRoot.traverse(child => {
      if (child.isMesh) {
        // Clone material per mesh so highlighting & X-Ray never leak across parts
        if (child.material && child.material.clone) {
          child.material = child.material.clone();
          if (child.material.roughness !== undefined && child.material.roughness > 0.85) {
            child.material.roughness = 0.62;
          }
        }
        const id = 'glb_node_' + meshIdx++;
        const meta = window.SV_GLB.mapNodeToHindi(child.name || `Structure ${meshIdx}`);
        child.userData.organId = id;
        child.userData.basePos = child.position.clone();
        child.userData.origRotation = child.rotation.clone();

        // Compute outward explode vector in the mesh's parent local space using 3D bounding-box centers
        const mBox = new THREE.Box3().setFromObject(child);
        const mCenter = mBox.isEmpty() ? child.getWorldPosition(new THREE.Vector3()) : mBox.getCenter(new THREE.Vector3());
        const worldDir = mCenter.clone().sub(modelCenter);
        if (worldDir.lengthSq() < 0.002) {
          const ang = meshIdx * 2.15;
          worldDir.set(Math.cos(ang), ((meshIdx % 3) - 1) * 0.45, Math.sin(ang));
        }
        worldDir.normalize().multiplyScalar(0.75);

        let localOffset = worldDir.clone();
        if (child.parent) {
          const parentScale = new THREE.Vector3();
          child.parent.getWorldScale(parentScale);
          const parentQuat = new THREE.Quaternion();
          child.parent.getWorldQuaternion(parentQuat);
          localOffset.applyQuaternion(parentQuat.clone().invert());
          localOffset.set(
            localOffset.x / (Math.abs(parentScale.x) > 1e-4 ? parentScale.x : 1),
            localOffset.y / (Math.abs(parentScale.y) > 1e-4 ? parentScale.y : 1),
            localOffset.z / (Math.abs(parentScale.z) > 1e-4 ? parentScale.z : 1)
          );
        }
        child.userData.explodeOffset = localOffset;

        bioOrganMeshes.push(child);
        bioGlbNodes.push({ id, mesh: child, meta });

        if (listEl && bioGlbNodes.length <= 16) {
          const chip = document.createElement('button');
          chip.className = 'organ-chip px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-sky-500/20 border border-white/10 text-slate-200 transition';
          chip.dataset.organId = id;
          chip.textContent = meta.hi;
          chip.addEventListener('click', () => selectGLBNode(id));
          listEl.appendChild(chip);
        }

        // Create interactive 3D Hindi label pin for GLB meshes (deduped by label name, capped at 10 for clarity)
        if (labelsLayer && seenLabelNames.size < 10 && !seenLabelNames.has(meta.hi)) {
          seenLabelNames.add(meta.hi);
          const lblBtn = document.createElement('button');
          lblBtn.className = 'label-3d';
          lblBtn.dataset.organId = id;
          lblBtn.textContent = shortHindiLabel(meta.hi);
          lblBtn.addEventListener('click', () => selectGLBNode(id));
          labelsLayer.appendChild(lblBtn);
        }
      }
    });

    // Attach accurate clickable 3D anatomical hotspot pins onto ALL 5 single-mesh HD organ scans
    bioEyeHotspotCount = 0;
    bioHotspotCount = 0;
    const urlLower = String(bioCurrentGlbUrl || '').toLowerCase();
    const matchedScanKey = Object.keys(HD_ORGAN_HOTSPOTS).find(k => urlLower.includes(k));
    if (matchedScanKey && HD_ORGAN_HOTSPOTS[matchedScanKey]) {
      const pins = HD_ORGAN_HOTSPOTS[matchedScanKey];
      const c = anaBox.getCenter(new THREE.Vector3());
      const s = anaBox.getSize(new THREE.Vector3());
      const hx = Math.max(0.45, s.x * 0.5);
      const hy = Math.max(0.45, s.y * 0.5);
      const hz = Math.max(0.45, s.z * 0.5);

      if (listEl) listEl.innerHTML = '';
      if (labelsLayer) labelsLayer.innerHTML = '';
      seenLabelNames.clear();
      const hotspotGroup = new THREE.Group();
      hotspotGroup.name = 'SV_HD_Organ_Hotspots';

      pins.forEach(org => {
        const pos = new THREE.Vector3(
          c.x + hx * org.anchor[0],
          c.y + hy * org.anchor[1],
          c.z + hz * org.anchor[2]
        );
        const pinMat = new THREE.MeshStandardMaterial({
          color: org.color || 0x38bdf8,
          emissive: org.color || 0x38bdf8,
          emissiveIntensity: 0.85,
          roughness: 0.2
        });
        const pinMesh = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 16), pinMat);
        pinMesh.position.copy(pos);
        const hid = `glb_node_${bioCurrentMod}_${org.id}`;
        pinMesh.userData.organId = hid;
        pinMesh.userData.isHotspot = true;
        pinMesh.userData.baseColorHex = org.color || 0x38bdf8;
        pinMesh.userData.basePos = pos.clone();
        pinMesh.userData.origRotation = pinMesh.rotation.clone();
        pinMesh.userData.explodeOffset = pos.clone().sub(c).normalize().multiplyScalar(0.55);
        hotspotGroup.add(pinMesh);
        bioOrganMeshes.push(pinMesh);
        const hMeta = { hi: org.hi, en: org.en, loc: org.loc, fn: org.fn, enz: org.enz };
        bioGlbNodes.push({ id: hid, mesh: pinMesh, meta: hMeta });
        bioHotspotCount++;
        if (matchedScanKey === 'human-eye.glb') bioEyeHotspotCount++;

        if (listEl) {
          const chip = document.createElement('button');
          chip.className = 'organ-chip px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-sky-500/20 border border-white/10 text-slate-200 transition';
          chip.dataset.organId = hid;
          chip.textContent = hMeta.hi;
          chip.addEventListener('click', () => selectGLBNode(hid));
          listEl.appendChild(chip);
        }
        if (labelsLayer) {
          const lblBtn = document.createElement('button');
          lblBtn.className = 'label-3d';
          lblBtn.dataset.organId = hid;
          lblBtn.textContent = shortHindiLabel(hMeta.hi);
          lblBtn.addEventListener('click', () => selectGLBNode(hid));
          labelsLayer.appendChild(lblBtn);
        }
      });
      bioRootGroup.add(hotspotGroup);
    }

    // Always-visible prominent 1-tap Sub-Model Bar RIGHT ABOVE the 3D canvas for multi-model modules
    const subBar = document.getElementById('bio-subparts-bar');
    if (subBar) {
      if (result.entry && Array.isArray(result.entry.extraParts) && result.entry.extraParts.length > 1) {
        subBar.innerHTML = '';
        subBar.classList.remove('hidden');
        const activeKey = result.entry.activePartKey || result.entry.extraParts[0].key;
        const barTitle = document.createElement('span');
        barTitle.className = 'text-[11px] font-semibold text-amber-300/90 mr-1 whitespace-nowrap';
        barTitle.textContent = bioCurrentMod === 'reproductive' ? 'तंत्र चुनें:' : 'मॉडल चुनें:';
        subBar.appendChild(barTitle);

        result.entry.extraParts.forEach(part => {
          const isOn = part.key === activeKey;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.subpartKey = part.key;
          if (bioCurrentMod === 'reproductive') btn.dataset.reproPart = part.key;
          btn.className = 'px-2.5 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ' + (
            isOn
              ? 'bg-gradient-to-r from-sky-500/35 to-violet-500/35 border border-sky-400 text-white shadow-sm shadow-sky-500/20'
              : 'bg-white/5 hover:bg-white/15 border border-white/15 text-slate-300'
          );
          if (bioCurrentMod === 'reproductive') {
            btn.textContent = part.key === 'female' ? '♀ मादा जनन तंत्र (6 भाग)' : '♂ नर जनन तंत्र (8 भाग)';
          } else {
            btn.textContent = part.label;
          }
          btn.addEventListener('click', async () => {
            stopGuidedWalkthrough(true);
            const stEl2 = document.getElementById('bio-glb-status');
            if (stEl2) stEl2.textContent = `${part.label} GLB लोड हो रहा है...`;
            try {
              const r2 = await window.SV_GLB.loadModuleGLB(bioCurrentMod, null, part.key);
              mountLoadedGLB(r2);
            } catch (e) {
              showToast('3D मॉडल भाग लोड नहीं हो सका।');
            }
          });
          subBar.appendChild(btn);
        });
      } else {
        subBar.innerHTML = '';
        subBar.classList.add('hidden');
      }
    }

    // Create pulsing golden Guided Walkthrough beacon ring
    bioGuideBeacon = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.032, 12, 28),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 1.35, roughness: 0.15 })
    );
    bioGuideBeacon.visible = false;
    bioRootGroup.add(bioGuideBeacon);

    // Overlay live glowing flow particles directly ON TOP OF the loaded GLB model's anatomical bounds
    buildGLBLiveOverlay(bioCurrentMod, anaBox);

    const stEl = document.getElementById('bio-glb-status');
    if (stEl) stEl.textContent = `GLB सक्रिय (${result.entry.credit})`;
    const procBtn = document.getElementById('bio-procedural-btn');
    if (procBtn) {
      procBtn.classList.remove('hidden');
      updateLiveAnimBtnUI();
    }
    const sysBadge = document.getElementById('bio-system-badge');
    if (sysBadge) sysBadge.textContent = result.entry.title + ' • CC BY 4.0';
    const stepEl = document.getElementById('bio-step-text');
    if (stepEl) stepEl.textContent = `${result.entry.title} (${bioGlbNodes.length} भाग) — किसी भी 3D अंग पर टैप करें।`;

    /* SV_EXTRA_PARTS_SWITCHER */
    if (listEl && result.entry && Array.isArray(result.entry.extraParts) && result.entry.extraParts.length > 1) {
      const divider = document.createElement('div');
      divider.className = 'w-full text-[10px] text-cyan-300/90 font-semibold pt-1.5 mt-1 border-t border-white/10';
      divider.textContent = '3D मॉडल भाग बदलें:';
      listEl.appendChild(divider);
      const activeKey = result.entry.activePartKey || result.entry.extraParts[0].key;
      result.entry.extraParts.forEach(part => {
        const pBtn = document.createElement('button');
        const isOn = part.key === activeKey;
        pBtn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ' +
          (isOn ? 'bg-cyan-500/30 border border-cyan-400 text-cyan-100' : 'bg-white/5 hover:bg-cyan-500/20 border border-white/15 text-slate-200');
        pBtn.textContent = '🧬 ' + part.label;
        pBtn.addEventListener('click', async () => {
          const stEl2 = document.getElementById('bio-glb-status');
          if (stEl2) stEl2.textContent = `${part.label} GLB लोड हो रहा है...`;
          try {
            const r2 = await window.SV_GLB.loadModuleGLB(bioCurrentMod, null, part.key);
            mountLoadedGLB(r2);
          } catch (e) {
            showToast('GLB भाग लोड नहीं हो सका।');
          }
        });
        listEl.appendChild(pBtn);
      });
    }
    if (bioGlbNodes.length) {
      const firstHotspot = bioGlbNodes.find(n => n.mesh && n.mesh.userData && n.mesh.userData.isHotspot);
      selectGLBNode(firstHotspot ? firstHotspot.id : bioGlbNodes[0].id);
    }
    stopGuidedWalkthrough(true);
    goToGuideStep(0, false);
    updateBioLabelsOverlay();
  }

  function selectGLBNode(nodeId, isGuidedHighlight = false) {
    const found = bioGlbNodes.find(n => n.id === nodeId);
    if (!found) return;
    bioSelectedOrganId = nodeId;
    document.getElementById('organ-title').textContent = found.meta.hi;
    document.getElementById('organ-en').textContent = found.meta.en;
    document.getElementById('organ-location').textContent = found.meta.loc;
    document.getElementById('organ-function').textContent = found.meta.fn;
    document.getElementById('organ-enzyme').textContent = found.meta.enz;
    if (window.SV && window.SV.updateAIContext) {
      window.SV.updateAIContext({ currentView: 'biology', selectedOrgan: { mod: bioCurrentMod, id: nodeId, name: found.meta.hi, module: bioCurrentMod } });
    }

    document.querySelectorAll('.organ-chip').forEach(c => {
      const on = c.dataset.organId === nodeId;
      c.className = 'organ-chip px-2.5 py-1 rounded-lg text-[11px] transition ' +
        (on ? 'bg-amber-400/20 border border-amber-400 text-amber-200 font-semibold' : 'bg-white/5 hover:bg-sky-500/20 border border-white/10 text-slate-200');
    });

    bioGlbNodes.forEach(n => {
      const isSel = n.id === nodeId;
      const isPin = Boolean(n.mesh.userData && n.mesh.userData.isHotspot);
      if (n.mesh.material && n.mesh.material.emissive) {
        if (isSel) {
          n.mesh.material.emissive.setHex(isGuidedHighlight ? 0xfbbf24 : 0x38bdf8);
          n.mesh.material.emissiveIntensity = isPin ? 1.4 : 0.6;
        } else if (isPin) {
          n.mesh.material.emissive.setHex(n.mesh.userData.baseColorHex || 0x38bdf8);
          n.mesh.material.emissiveIntensity = 0.55;
        } else {
          n.mesh.material.emissive.setHex(0x000000);
          n.mesh.material.emissiveIntensity = 0.0;
        }
      }
      if (isPin) {
        const s = isSel ? 1.45 : 1.0;
        n.mesh.scale.set(s, s, s);
      }
    });
  }

  const origSelectOrganRef = selectOrgan;
  selectOrgan = function(organId) {
    if (bioGlbModeActive && String(organId).startsWith('glb_node_')) {
      selectGLBNode(organId);
      return;
    }
    origSelectOrganRef(organId);
  };

  const loadGlbBtn = document.getElementById('bio-load-glb-btn');
  if (loadGlbBtn) {
    loadGlbBtn.addEventListener('click', async () => {
      if (!window.SV_GLB) return;
      const stEl = document.getElementById('bio-glb-status');
      loadGlbBtn.disabled = true;
      if (stEl) stEl.textContent = '3D GLB मॉडल लोड हो रहा है...';
      try {
        const res = await window.SV_GLB.loadModuleGLB(bioCurrentMod, pct => {
          if (stEl) stEl.textContent = `GLB लोड हो रहा है: ${pct}%`;
        });
        mountLoadedGLB(res);
        showToast('प्रोफेशनल 3D GLB मॉडल लोड हो गया ✓');
      } catch (err) {
        const msg = (err && err.isUnavailable && err.message)
          ? err.message
          : 'GLB मॉडल लोड नहीं हो सका — इंटरैक्टिव 3D सिस्टम सक्रिय है।';
        if (stEl) stEl.textContent = msg;
        showToast(msg);
      } finally {
        loadGlbBtn.disabled = false;
      }
    });
  }

  const uploadGlbInput = document.getElementById('bio-upload-glb-input');
  if (uploadGlbInput) {
    uploadGlbInput.addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      if (!file || !window.SV_GLB) return;
      const stEl = document.getElementById('bio-glb-status');
      if (stEl) stEl.textContent = `${file.name} लोड हो रहा है...`;
      try {
        const res = await window.SV_GLB.loadLocalFileGLB(file);
        mountLoadedGLB(res);
        showToast(`${file.name} लोड हो गया ✓`);
      } catch (err) {
        showToast('GLB/glTF फ़ाइल पढ़ने में त्रुटि आई। कृपया वैध .glb फ़ाइल चुनें।');
        if (stEl) stEl.textContent = 'फ़ाइल लोड असफल';
      }
      e.target.value = '';
    });
  }

  const procBtn = document.getElementById('bio-procedural-btn');
  if (procBtn) {
    procBtn.addEventListener('click', () => {
      bioGlbAnimActive = !bioGlbAnimActive;
      if (bioGlbAnimGroup) bioGlbAnimGroup.visible = bioGlbAnimActive;
      updateLiveAnimBtnUI();
      showToast(bioGlbAnimActive ? '✨ लाइव 3D एनीमेशन सक्रिय ✓' : 'लाइव 3D एनीमेशन रोका गया');
    });
  }

  // Guided Step-by-Step Walkthrough Controls (Synchronized with Hindi AI Voice Teacher)
  const guidePrevBtn = document.getElementById('bio-guide-prev');
  const guideNextBtn = document.getElementById('bio-guide-next');
  const guidePlayBtn = document.getElementById('bio-guide-play');
  if (guidePrevBtn) {
    guidePrevBtn.addEventListener('click', () => {
      goToGuideStep(bioGuideStepIdx - 1, true);
    });
  }
  if (guideNextBtn) {
    guideNextBtn.addEventListener('click', () => {
      goToGuideStep(bioGuideStepIdx + 1, true);
    });
  }
  if (guidePlayBtn) {
    guidePlayBtn.addEventListener('click', () => {
      if (bioGuideAutoPlaying) {
        stopGuidedWalkthrough(false);
        showToast('AI गाइड रोका गया');
      } else {
        bioGuideAutoPlaying = true;
        updateGuidePlayBtnUI();
        goToGuideStep(bioGuideStepIdx, true);
      }
    });
  }

  // Attribution modal handlers
  const openAttr = document.getElementById('open-attribution-btn');
  const closeAttr = document.getElementById('close-attribution-btn');
  const bgAttr = document.getElementById('attribution-modal-bg');
  const attrMod = document.getElementById('attribution-modal');
  if (openAttr && attrMod) openAttr.addEventListener('click', () => attrMod.classList.remove('hidden'));
  if (closeAttr && attrMod) closeAttr.addEventListener('click', () => attrMod.classList.add('hidden'));
  if (bgAttr && attrMod) bgAttr.addEventListener('click', () => attrMod.classList.add('hidden'));

  // ==================== PART 6: SHARED 360-DEGREE COMPONENT CONTROLS & 27-GLB SUPPORT ====================
  /* SV_PART6_CONTROLS */
  function getSelectedMeshObj() {
    if (bioGlbModeActive && bioSelectedOrganId) {
      const n = bioGlbNodes.find(x => x.id === bioSelectedOrganId);
      if (n && n.mesh) return n.mesh;
    }
    return bioOrganMeshes.find(m => m.userData && m.userData.organId === bioSelectedOrganId) || null;
  }

  function applyXrayToObject(obj, enabled) {
    obj.traverse(child => {
      if (child.isMesh && child.material) {
        if (child.userData._origOpacity === undefined) child.userData._origOpacity = child.material.opacity !== undefined ? child.material.opacity : 1;
        if (child.userData._origTransparent === undefined) child.userData._origTransparent = Boolean(child.material.transparent);
        child.material.transparent = enabled ? true : child.userData._origTransparent;
        child.material.opacity = enabled ? 0.35 : child.userData._origOpacity;
        child.material.needsUpdate = true;
      }
    });
  }

  const hidePartBtn = document.getElementById('bio-hide-part-btn');
  if (hidePartBtn) {
    hidePartBtn.addEventListener('click', () => {
      const m = getSelectedMeshObj();
      if (!m) { showToast('पहले किसी 3D अंग का चयन करें।'); return; }
      m.visible = !m.visible;
      showToast(m.visible ? 'चयनित अंग दिखाया गया ✓' : 'चयनित अंग छिपाया गया (सभी दिखाएँ से वापस लाएँ)');
    });
  }

  const isolatePartBtn = document.getElementById('bio-isolate-part-btn');
  if (isolatePartBtn) {
    isolatePartBtn.addEventListener('click', () => {
      const m = getSelectedMeshObj();
      if (!m) { showToast('एकल व्यू के लिए पहले किसी 3D अंग का चयन करें।'); return; }
      bioIsolateMode = !bioIsolateMode;
      const allMeshes = bioGlbModeActive ? bioGlbNodes.map(n => n.mesh) : bioOrganMeshes;
      allMeshes.forEach(mesh => { mesh.visible = bioIsolateMode ? (mesh === m) : true; });
      isolatePartBtn.classList.toggle('active', bioIsolateMode);
      isolatePartBtn.classList.toggle('bg-sky-500/30', bioIsolateMode);
      showToast(bioIsolateMode ? 'एकल अंग व्यू सक्रिय ✓' : 'सभी अंग पुनः दिखाए गए ✓');
    });
  }

  const xrayBtn = document.getElementById('bio-xray-btn');
  if (xrayBtn) {
    xrayBtn.addEventListener('click', () => {
      bioXrayMode = !bioXrayMode;
      const allMeshes = bioGlbModeActive ? bioGlbNodes.map(n => n.mesh) : bioOrganMeshes;
      allMeshes.forEach(mesh => applyXrayToObject(mesh, bioXrayMode));
      xrayBtn.classList.toggle('active', bioXrayMode);
      xrayBtn.classList.toggle('bg-cyan-500/30', bioXrayMode);
      showToast(bioXrayMode ? 'पारदर्शी (X-Ray 35%) व्यू सक्रिय ✓' : 'सामान्य व्यू सक्रिय ✓');
    });
  }

  const rotPartBtn = document.getElementById('bio-rot-part-btn');
  if (rotPartBtn) {
    rotPartBtn.addEventListener('click', () => {
      const m = getSelectedMeshObj();
      if (!m) { showToast('पहले किसी 3D अंग का चयन करें।'); return; }
      m.rotation.y += Math.PI / 4;
      showToast('चयनित अंग 45° घुमाया गया ✓');
    });
  }

  const resetModelBtn = document.getElementById('bio-reset-model-btn');
  if (resetModelBtn) {
    resetModelBtn.addEventListener('click', () => {
      resetBioViewModes();
      const allMeshes = bioGlbModeActive ? bioGlbNodes.map(n => n.mesh) : bioOrganMeshes;
      allMeshes.forEach(mesh => {
        mesh.visible = true;
        if (mesh.userData && mesh.userData.origRotation) {
          mesh.rotation.copy(mesh.userData.origRotation);
        } else {
          mesh.rotation.set(0, 0, 0);
        }
        if (mesh.userData && mesh.userData.basePos) mesh.position.copy(mesh.userData.basePos);
        applyXrayToObject(mesh, false);
      });
      showToast('सभी अंग दिखाए गए और 3D मॉडल रीसेट हो गया ✓');
    });
  }

  // Collapsible Organ Inspector toggle on mobile
  const inspectorToggleBtn = document.getElementById('bio-inspector-toggle');
  const inspectorBody = document.getElementById('bio-inspector-body');
  if (inspectorToggleBtn && inspectorBody) {
    inspectorToggleBtn.addEventListener('click', () => {
      const hidden = inspectorBody.classList.toggle('hidden');
      inspectorToggleBtn.setAttribute('aria-expanded', String(!hidden));
      const lbl = inspectorToggleBtn.querySelector('span');
      if (lbl) lbl.textContent = hidden ? 'विवरण देखें' : 'छोटा करें';
    });
  }

  // Support ALL 11 Biology tabs with clean state reset + automatic bundled GLB loading when served over HTTP(S)
  const GLB_NATIVE_MODS = ['flower', 'plant', 'asexual', 'heredity'];
  const origBuildBioRef = buildBioModule;
  buildBioModule = function(mod, skipAutoGlb = false) {
    stopGuidedWalkthrough(true);
    bioGlbLoadSeq++;
    const mySeq = bioGlbLoadSeq;
    bioGlbModeActive = false;
    resetBioViewModes();
    updateBioTabPills(mod);

    if (GLB_NATIVE_MODS.includes(mod)) {
      bioCurrentMod = mod;
      const stEl = document.getElementById('bio-glb-status');
      if (stEl) stEl.textContent = '3D GLB मॉडल लोड हो रहा है...';
      if (window.SV_GLB) {
        window.SV_GLB.loadModuleGLB(mod).then(res => {
          if (mySeq !== bioGlbLoadSeq) return;
          mountLoadedGLB(res);
        }).catch(err => {
          if (mySeq !== bioGlbLoadSeq) return;
          const msg = (err && err.message) ? err.message : 'GLB लोड नहीं हो सका।';
          if (stEl) stEl.textContent = msg;
          showToast(msg);
        });
      }
      return;
    }

    const procBtnEl = document.getElementById('bio-procedural-btn');
    if (procBtnEl) procBtnEl.classList.add('hidden');
    origBuildBioRef(mod);

    // Automatically upgrade to the real bundled GLB (including Full Assembled Digestive System) when running over HTTP(S)
    if (!skipAutoGlb && !bioSubMode && window.SV_GLB && window.SV_GLB.detectGLBEnvironment) {
      const env = window.SV_GLB.detectGLBEnvironment();
      if (env.canFetchLocalGLB) {
        const stEl = document.getElementById('bio-glb-status');
        if (stEl) stEl.textContent = 'प्रोफेशनल 3D GLB लोड हो रहा है...';
        window.SV_GLB.loadModuleGLB(mod).then(res => {
          if (mySeq !== bioGlbLoadSeq || bioCurrentMod !== mod) return;
          try {
            mountLoadedGLB(res);
          } catch (mountErr) {
            const stErr = document.getElementById('bio-glb-status');
            if (stErr) stErr.textContent = 'इंटरैक्टिव 3D स्टूडियो तैयार';
          }
        }).catch(() => {
          if (mySeq !== bioGlbLoadSeq || bioCurrentMod !== mod) return;
          const stErr = document.getElementById('bio-glb-status');
          if (stErr) stErr.textContent = 'इंटरैक्टिव 3D स्टूडियो तैयार (GLB पुनः प्रयास करें)';
        });
      }
    }
  };

  // Expose lightweight debug & state hook for automated WebGL verification
  window.SV_BIO = {
    getState: () => ({
      initialized: bioInitialized,
      mod: bioCurrentMod,
      glbMode: bioGlbModeActive,
      glbAnimActive: bioGlbAnimActive,
      eyeHotspotCount: bioEyeHotspotCount,
      hotspotCount: bioHotspotCount,
      anaBoxMinY: bioLastAnaBoxMinY,
      totalBoxMinY: bioLastTotalBoxMinY,
      guideStepIdx: bioGuideStepIdx,
      guideStepCount: getActiveWalkthrough().length,
      guideAutoPlaying: bioGuideAutoPlaying,
      exploded: bioExploded,
      xray: bioXrayMode,
      isolate: bioIsolateMode,
      labels: bioShowLabels,
      glbNodeCount: bioGlbNodes.length,
      organMeshCount: bioOrganMeshes.length,
      outputEncoding: bioRenderer ? bioRenderer.outputEncoding : null,
      toneMapping: bioRenderer ? bioRenderer.toneMapping : null,
      toneMappingExposure: bioRenderer ? bioRenderer.toneMappingExposure : null
    }),
    mountLoadedGLB
  };

  // Show honest GLB environment diagnostic on startup (explains Gemini Preview sandbox cleanly)
  if (window.SV_GLB && window.SV_GLB.detectGLBEnvironment) {
    const envInfo = window.SV_GLB.detectGLBEnvironment();
    const stEl = document.getElementById('bio-glb-status');
    if (stEl && envInfo.isSandboxedPreview) {
      stEl.textContent = 'Gemini Preview सैंडबॉक्स: इंटरैक्टिव 3D सक्रिय (27 GLB हेतु npm start / Render खोलें)';
    }
  }


  // ==================== AR MODE (ANDROID SCENE VIEWER / WEBXR FALLBACK) ====================
  const bioArBtn = document.getElementById('bio-ar-btn');
  if (bioArBtn) {
    bioArBtn.addEventListener('click', () => {
      const catalogEntry = window.SV_GLB && window.SV_GLB.GLB_CATALOG ? window.SV_GLB.GLB_CATALOG[bioCurrentMod] : null;
      const rawUrl = bioCurrentGlbUrl || (catalogEntry && (catalogEntry.localUrl || catalogEntry.cdnUrl)) || './models/circulatory-heart.glb';
      const title = bioCurrentGlbTitle || (catalogEntry && catalogEntry.title) || 'SCIENCEVERSE 10 3D Model';

      let absUrl = rawUrl;
      try {
        absUrl = new URL(rawUrl, window.location.href).href;
      } catch (_) {}

      const ua = navigator.userAgent || '';
      const isAndroid = /Android/i.test(ua);
      const isHttpsPublic = /^https:\/\//i.test(absUrl) && !/localhost|127\.0\.0\.1/i.test(absUrl);

      if (isAndroid && isHttpsPublic) {
        const intentUrl =
          `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(absUrl)}&mode=ar_preferred&title=${encodeURIComponent(title)}` +
          `#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(window.location.href)};end;`;
        showToast('AR कैमरा (Google Scene Viewer) खुल रहा है...');
        window.location.href = intentUrl;
      } else if (isAndroid && !isHttpsPublic) {
        // If testing on localhost/file:// on Android, fallback to verified CC BY 4.0 CDN URL when available so AR still works!
        const cdnFallback = catalogEntry && catalogEntry.cdnUrl;
        if (cdnFallback && /^https:\/\//i.test(cdnFallback)) {
          const intentUrl =
            `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(cdnFallback)}&mode=ar_preferred&title=${encodeURIComponent(title)}` +
            `#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(window.location.href)};end;`;
          showToast('AR कैमरा (Google Scene Viewer) खुल रहा है...');
          window.location.href = intentUrl;
        } else {
          showToast('AR कैमरा मोड के लिए वेबसाइट को Render/Vercel HTTPS URL पर Android Chrome में खोलें।');
        }
      } else {
        showToast('AR कैमरा ("अपने टेबल पर 3D मॉडल देखें") Android Chrome में समर्थित है — इस वेबसाइट को अपने Android फ़ोन में खोलें।');
      }
    });
  }
