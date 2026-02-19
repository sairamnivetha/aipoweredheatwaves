"""
Multilingual AI Chatbot Service
Supports English, Tamil, Hindi. Rule-based with templated responses.
"""

from database import CITY_DATA

TRANSLATIONS = {
    "en": {
        "greeting": "Hello! I'm ClimateBot. How can I help you today?",
        "risk_high": "⚠️ The heatwave risk in {city} is HIGH. Please stay indoors, drink water, and avoid sun exposure between 11 AM - 4 PM.",
        "risk_moderate": "The heatwave risk in {city} is MODERATE. Stay hydrated and limit outdoor activities during peak hours.",
        "risk_low": "The heatwave risk in {city} is LOW. Normal precautions are sufficient.",
        "actions": "Recommended actions:\n1. Stay hydrated — drink 3-4 liters of water daily\n2. Avoid direct sunlight between 11 AM and 4 PM\n3. Wear light, loose cotton clothing\n4. Check on elderly neighbors\n5. Visit nearest cooling center if needed",
        "hospital": "Nearest hospitals in {city}: {hospitals}",
        "cooling": "Cooling centers in {city}: {centers}",
        "unknown": "I can help with heatwave risk, safety actions, hospital locations, and cooling centers. What would you like to know?",
    },
    "ta": {
        "greeting": "வணக்கம்! நான் ClimateBot. இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?",
        "risk_high": "⚠️ {city} இல் வெப்ப அலை ஆபத்து அதிகம். வீட்டிலேயே இருங்கள், தண்ணீர் குடியுங்கள், காலை 11 - மாலை 4 வரை வெயிலில் வெளியே செல்ல வேண்டாம்.",
        "risk_moderate": "  {city} இல் வெப்ப அலை ஆபத்து மிதமானது. நீரேற்றமாக இருங்கள், உச்ச நேரங்களில் வெளிப்புற நடவடிக்கைகளை குறையுங்கள்.",
        "risk_low": "{city} இல் வெப்ப அலை ஆபத்து குறைவு. சாதாரண முன்னெச்சரிக்கைகள் போதுமானது.",
        "actions": "பரிந்துரைக்கப்பட்ட நடவடிக்கைகள்:\n1. தினமும் 3-4 லிட்டர் தண்ணீர் குடியுங்கள்\n2. காலை 11 - மாலை 4 வரை நேரடி சூரிய ஒளியைத் தவிர்க்கவும்\n3. இலகுவான பருத்தி ஆடைகளை அணியுங்கள்\n4. வயதான அண்டை வீட்டாரை கவனியுங்கள்\n5. தேவைப்பட்டால் அருகிலுள்ள குளிர்விப்பு மையத்திற்குச் செல்லுங்கள்",
        "hospital": "{city} இல் அருகிலுள்ள மருத்துவமனைகள்: {hospitals}",
        "cooling": "{city} இல் குளிர்விப்பு மையங்கள்: {centers}",
        "unknown": "வெப்ப அலை ஆபத்து, பாதுகாப்பு நடவடிக்கைகள், மருத்துவமனை இருப்பிடங்கள் மற்றும் குளிர்விப்பு மையங்கள் பற்றி நான் உதவ முடியும்.",
    },
    "hi": {
        "greeting": "नमस्ते! मैं ClimateBot हूँ। आज मैं आपकी कैसे मदद कर सकता हूँ?",
        "risk_high": "⚠️ {city} में हीटवेव का खतरा अधिक है। कृपया घर के अंदर रहें, पानी पिएं, और सुबह 11 बजे से शाम 4 बजे तक धूप से बचें।",
        "risk_moderate": "{city} में हीटवेव का खतरा मध्यम है। हाइड्रेटेड रहें और चरम घंटों के दौरान बाहरी गतिविधियाँ सीमित करें।",
        "risk_low": "{city} में हीटवेव का खतरा कम है। सामान्य सावधानियाँ पर्याप्त हैं।",
        "actions": "अनुशंसित कार्रवाइयाँ:\n1. रोजाना 3-4 लीटर पानी पिएं\n2. सुबह 11 बजे से शाम 4 बजे तक सीधी धूप से बचें\n3. हल्के, ढीले सूती कपड़े पहनें\n4. बुजुर्ग पड़ोसियों की जाँच करें\n5. जरूरत पड़ने पर निकटतम कूलिंग सेंटर जाएं",
        "hospital": "{city} में निकटतम अस्पताल: {hospitals}",
        "cooling": "{city} में कूलिंग सेंटर: {centers}",
        "unknown": "मैं हीटवेव जोखिम, सुरक्षा कार्रवाइयों, अस्पताल स्थानों और कूलिंग सेंटरों में मदद कर सकता हूँ।",
    },
}

# Simple intent keywords
INTENT_MAP = {
    "risk": ["risk", "danger", "heatwave", "heat", "ஆபத்து", "வெப்பம்", "खतरा", "हीटवेव", "गर्मी"],
    "actions": ["action", "what to do", "tips", "safety", "precaution", "நடவடிக்கை", "என்ன செய்வது", "कार्रवाई", "क्या करें", "सुरक्षा"],
    "hospital": ["hospital", "medical", "doctor", "மருத்துவமனை", "अस्पताल", "डॉक्टर"],
    "cooling": ["cooling", "shelter", "center", "குளிர்விப்பு", "कूलिंग", "शेल्टर"],
    "greeting": ["hello", "hi", "hey", "vanakkam", "வணக்கம்", "नमस्ते", "namaste"],
}


def detect_language(text: str) -> str:
    tamil_chars = set("அஆஇஈஉஊஎஏஐஒஓஔககாகிகீகுகூகெகேகைகொகோகௌ")
    hindi_chars = set("अआइईउऊएऐओऔकखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह")
    if any(c in tamil_chars for c in text):
        return "ta"
    if any(c in hindi_chars for c in text):
        return "hi"
    return "en"


def detect_intent(text: str) -> str:
    text_lower = text.lower()
    for intent, keywords in INTENT_MAP.items():
        if any(kw in text_lower for kw in keywords):
            return intent
    return "unknown"


def chat(message: str, city: str = "Chennai", risk_level: str = "MODERATE") -> dict:
    lang = detect_language(message)
    intent = detect_intent(message)
    templates = TRANSLATIONS.get(lang, TRANSLATIONS["en"])

    city_data = CITY_DATA.get(city, {})

    if intent == "greeting":
        response = templates["greeting"]
    elif intent == "risk":
        key = f"risk_{risk_level.lower()}"
        response = templates.get(key, templates["risk_moderate"]).format(city=city)
    elif intent == "actions":
        response = templates["actions"]
    elif intent == "hospital":
        hospitals = ", ".join(h["name"] for h in city_data.get("hospitals", [])[:3])
        response = templates["hospital"].format(city=city, hospitals=hospitals)
    elif intent == "cooling":
        centers = ", ".join(c["name"] for c in city_data.get("cooling_centers", [])[:3])
        response = templates["cooling"].format(city=city, centers=centers)
    else:
        response = templates["unknown"]

    return {
        "response": response,
        "detected_language": lang,
        "detected_intent": intent,
        "city": city,
    }
