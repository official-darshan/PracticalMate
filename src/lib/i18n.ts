export type Language = "en" | "hi";

export const translations = {
  en: {
    // Navigation
    navHome: "Home",
    navCourseProgress: "Course Progress",
    navSkillCard: "Skill Card",
    navProfile: "Profile",
    navSettings: "Settings",
    navPractice: "Daily Practice",
    navSkills: "Skills Checklist",
    navAiMentor: "Coding Mentor",
    navSignOut: "Sign Out",

    // Home Hub
    homeTitle: "Welcome back",
    homeSubtitle: "Your cozy corner for daily Python practice",
    homeDailyPracticeTitle: "Daily Practice",
    homeDailyPracticeDesc: "Tackle today's Python puzzle and get thoughtful, line-by-line feedback.",
    homeSkillsTitle: "Skills Checklist",
    homeSkillsDesc: "Keep track of the Python topics you're comfortable with and see what's next.",
    homeProgressTitle: "Course Progress",
    homeProgressDesc: "See how far you've come—your daily streak, topic progress, and points.",
    homeSkillCardTitle: "Skill Card",
    homeSkillCardDesc: "View and download your verified Python Skill Card.",
    homeAiMentorTitle: "Your Coding Mentor",
    homeAiMentorDesc: "Stuck on a concept? Ask anything in plain language, no judgment.",

    // Progress
    progressTitle: "Course Progress",
    progressSubject: "Subject",
    progressStreak: "Practice Streak",
    progressDays: "days",
    progressMastery: "Skill Mastery",
    progressPoints: "Total Points",
    progressAvgScore: "Average Score",
    progressSolved: "Problems Solved",
    progressTopicBreakdown: "Topic Breakdown",
    progressMasteredOf: "mastered",

    // Profile
    profileTitle: "Your Profile",
    profileSubtitle: "Manage your personal details and learning account",
    profileName: "Full Name",
    profileEmail: "Email Address",
    profileAvatar: "Avatar",
    profileGender: "Gender",
    profilePhone: "Phone Number",
    profileAccountType: "Account Type",
    profileCountry: "Country",
    profileState: "State",
    profileCity: "City",
    profileAddress: "Address",
    profileCompanyName: "School / Company Name",
    profileSave: "Save Profile",
    profileSaving: "Saving...",
    profileSaved: "Profile saved successfully!",

    // Settings
    settingsTitle: "Settings",
    settingsSubtitle: "Customize your appearance and language preferences",
    settingsTheme: "Appearance Theme",
    settingsThemeLight: "Light",
    settingsThemeDark: "Dark",
    settingsLanguage: "Language",
    settingsLangEnglish: "English",
    settingsLangHindi: "Hindi (हिन्दी)",
    settingsSave: "Save Settings",
    settingsSaved: "Settings updated!",
  },
  hi: {
    // Navigation
    navHome: "होम",
    navCourseProgress: "कोर्स प्रगति",
    navSkillCard: "स्किल कार्ड",
    navProfile: "प्रोफ़ाइल",
    navSettings: "सेटिंग्स",
    navPractice: "दैनिक अभ्यास",
    navSkills: "कौशल सूची",
    navAiMentor: "कोडिंग मेंटर",
    navSignOut: "लॉग आउट",

    // Home Hub
    homeTitle: "वापसी पर स्वागत है",
    homeSubtitle: "दैनिक Python अभ्यास के लिए आपकी अपनी जगह",
    homeDailyPracticeTitle: "दैनिक अभ्यास",
    homeDailyPracticeDesc: "आज की Python पहेली हल करें और तुरंत मददगार फीडबैक पाएं।",
    homeSkillsTitle: "कौशल सूची",
    homeSkillsDesc: "अपने सीखे हुए Python विषयों को सहेजें और आगे के नए विषय देखें।",
    homeProgressTitle: "कोर्स प्रगति",
    homeProgressDesc: "अपनी रोज़ की स्ट्रीक, विषय-वार प्रगति और कुल अंक देखें।",
    homeSkillCardTitle: "स्किल कार्ड",
    homeSkillCardDesc: "अपना सत्यापित Python स्किल कार्ड देखें और डाउनलोड करें।",
    homeAiMentorTitle: "आपका कोडिंग मेंटर",
    homeAiMentorDesc: "किसी कॉन्सेप्ट में अटक गए हैं? सरल भाषा में कोई भी सवाल पूछें।",

    // Progress
    progressTitle: "कोर्स प्रगति",
    progressSubject: "विषय",
    progressStreak: "अभ्यास स्ट्रीक",
    progressDays: "दिन",
    progressMastery: "कौशल महारत",
    progressPoints: "कुल अंक",
    progressAvgScore: "औसत स्कोर",
    progressSolved: "हल की गई समस्याएं",
    progressTopicBreakdown: "विषय विवरण",
    progressMasteredOf: "पूर्ण",

    // Profile
    profileTitle: "आपकी प्रोफ़ाइल",
    profileSubtitle: "अपना व्यक्तिगत विवरण और खाता प्रबंधित करें",
    profileName: "पूरा नाम",
    profileEmail: "ईमेल पता",
    profileAvatar: "अवतार",
    profileGender: "लिंग",
    profilePhone: "फ़ोन नंबर",
    profileAccountType: "खाता प्रकार",
    profileCountry: "देश",
    profileState: "राज्य",
    profileCity: "शहर",
    profileAddress: "पता",
    profileCompanyName: "स्कूल / कंपनी का नाम",
    profileSave: "प्रोफ़ाइल सहेजें",
    profileSaving: "सहेजा जा रहा है...",
    profileSaved: "प्रोफ़ाइल सफलतापूर्वक सहेजी गई!",

    // Settings
    settingsTitle: "सेटिंग्स",
    settingsSubtitle: "अपनी थीम और भाषा प्राथमिकताएं चुनें",
    settingsTheme: "दिखावट थीम",
    settingsThemeLight: "लाइट",
    settingsThemeDark: "डार्क",
    settingsLanguage: "भाषा",
    settingsLangEnglish: "English (अंग्रेज़ी)",
    settingsLangHindi: "हिन्दी",
    settingsSave: "सेटिंग्स सहेजें",
    settingsSaved: "सेटिंग्स अपडेट हो गईं!",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["en"];

export function t(lang: Language | string | undefined, key: TranslationKey): string {
  const resolved: Language = lang === "hi" ? "hi" : "en";
  return translations[resolved][key] ?? translations.en[key];
}
