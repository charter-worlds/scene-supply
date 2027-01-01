<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.md">English</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/mcp-tool-shop-org/brand/main/logos/scene-supply/readme.png" width="400" alt="Scene Supply">
</p>

<p align="center">
  <a href="https://github.com/charter-worlds/scene-supply/actions/workflows/ci.yml"><img src="https://github.com/charter-worlds/scene-supply/actions/workflows/ci.yml/badge.svg" alt="Verify"></a>
  <a href="https://codecov.io/gh/charter-worlds/scene-supply"><img src="https://codecov.io/gh/charter-worlds/scene-supply/graph/badge.svg" alt="Coverage"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-457268" alt="MIT code"></a>
  <a href="ART.md"><img src="https://img.shields.io/badge/art-CC_BY_4.0-9f5f30" alt="CC BY 4.0 art"></a>
  <a href="https://charter-worlds.github.io/scene-supply/"><img src="https://img.shields.io/badge/visit-handbook-1e434c" alt="Website"></a>
</p>

**सीन सप्लाई** आपको 24 गॉडोट मॉडल और 30 तैयार असेंबली प्रदान करता है। “अंधेरे के बाद छोटे हिस्सों की मरम्मत” जैसे किसी कार्य की खोज करें ताकि एक रोशन बेंच मिल सके जिसमें एक वाइस, स्टूल और टूल चेस्ट हो।

उद्देश्य के अनुसार चुनें, सटीक संशोधन सहेजें और केवल आवश्यक सेट को बेक करें। संयुक्त फिनिश सात टुकड़ों में उभार जोड़ता है और सेट पर स्लेट, लकड़ी, कांस्य और लोहे की बनावट को प्रोजेक्ट करता है। `godot --path .` के साथ कमरे में प्रवेश करें। `godot --path . -- --original` से तुलना करें।

![एक कार्यशील दरवाजे, एक निलंबित घंटी और वाइस के बगल में एक लैंप के साथ एक फाउंड्री](previews/river-ward.png)

## इसका उपयोग करें

`project.godot` खोलें या `index.html` को ऑफ़लाइन ब्राउज़ करें। गॉडोट 4.7 सीधे उदाहरण चलाता है। एनपीएम रिलीज़ के लिए विंडोज पर नोड.जेएस 22 या उसके बाद के संस्करण का उपयोग करें, macOS या लिनक्स।

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

`out/scenes/set-night-repairs.scn` को अपने गेम में खींचें। इसकी बेंच, वाइस, लालटेन, स्टूल और चेस्ट में अलग-अलग मेश, मार्कर और टकराव होते हैं। यदि गॉडोट कंसोल बाइनरी PATH के बाहर है, तो `GODOT_BIN` सेट करें।

## स्रोत से

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

असेंबली और आयात, समस्या निवारण और पुनर्प्राप्ति के लिए [ऑपरेटर गाइड](HANDBOOK.md) देखें। संस्करण 0.1.x समर्थित है।

## सुरक्षा और विश्वास

सीएलआई स्थानीय जीएलबी और रिकॉर्ड पढ़ता है। आयात और कैटलॉग कमांड स्थापित लाइब्रेरी को अपडेट करते हैं, इसलिए लेखक के लिए एक लिखने योग्य चेकआउट का उपयोग करें। पैक और बेक के लिए नए आउटपुट फ़ोल्डर की आवश्यकता होती है। केवल बेक एक बाहरी गॉडोट निष्पादन योग्य चलाता है। उपकरणों को सामान्य फ़ाइल एक्सेस की आवश्यकता होती है। वे टेलीमेट्री के बिना ऑफ़लाइन चलते हैं और क्रेडेंशियल्स का अनुरोध नहीं करते हैं। विश्वसनीय परियोजनाओं और इनपुट का उपयोग करें। [सुरक्षा](SECURITY.md) देखें।

## लाइसेंस

कोड के लिए [एमआईटी](LICENSE) और कला के लिए [सीसी बीवाई 4.0](ART.md)। चार्टर वर्ल्ड्स को श्रेय दें और किसी भी बदलाव को नोट करें।

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
