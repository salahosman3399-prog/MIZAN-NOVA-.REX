
/* MIZAN NOVA - Application Configuration */

export const APP_CONFIG = Object.freeze({
  name: "MIZAN NOVA",
  brand: "REX",
  version: "1.0.0",
  description: "Interactive Accounting Learning Application",

  language: "ar",
  direction: "rtl",
  currency: "SDG",

  storage: {
    databaseName: "MIZAN_NOVA_REX_DB",
    databaseVersion: 1,
    maxSavedProblems: 5
  },

  rooms: {
    home: {
      id: "home",
      title: "الرئيسية"
    },

    accountingCycle: {
      id: "accounting-cycle",
      title: "الدورة المحاسبية",
      color: "gold"
    },

    knowledge: {
      id: "knowledge",
      title: "مركز المعرفة",
      color: "green"
    },

    savedProblems: {
      id: "saved-problems",
      title: "المسائل المحفوظة",
      color: "red"
    },

    applicationGuide: {
      id: "application-guide",
      title: "دليل التطبيق",
      color: "purple"
    },

    special: {
      id: "special-room"
    }
  }
});

export const APP_LIMITS = Object.freeze({
  maxSavedProblems: 5,
  maxCurrentProblems: 1
});
