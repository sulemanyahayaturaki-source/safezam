import type { LanguageCode } from '../types/database';

export interface Translations {
  brand: string;
  tagline: string;
  sdgLabel: string;
  nav: {
    home: string;
    learn: string;
    risks: string;
    prevention: string;
    support: string;
    resources: string;
    signIn: string;
    account: string;
    admin: string;
    onboarding: string;
  };
  home: {
    welcomeGuest: string;
    welcomeUser: string;
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    quickAccessTitle: string;
    quickAccessSubtitle: string;
    featuredTitle: string;
    featuredSubtitle: string;
    viewAllArticles: string;
    tipsTitle: string;
    tipsSubtitle: string;
    viewAllTips: string;
    dataTitle: string;
    dataBody: string;
    supportTitle: string;
    supportBody: string;
    supportCta: string;
    zamfaraTitle: string;
    zamfaraBody: string;
    zamfaraCta: string;
  };
  onboarding: {
    skip: string;
    next: string;
    back: string;
    getStarted: string;
    stepOf: string;
    slides: Array<{
      title: string;
      description: string;
      highlight: string;
    }>;
  };
  common: {
    searchPlaceholder: string;
    all: string;
    readArticle: string;
    minRead: string;
    save: string;
    saved: string;
    demoLabel: string;
    verifiedLabel: string;
    contactPending: string;
    addressPending: string;
    loading: string;
    retry: string;
    languageLabel: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    submit: string;
    backToHome: string;
  };
  footer: {
    mission: string;
    explore: string;
    supportHeading: string;
    accountHeading: string;
    disclaimer: string;
    copyright: string;
  };
}

export const translations: Record<LanguageCode, Translations> = {
  en: {
    brand: 'SafeZam',
    tagline: 'Drug Abuse Prevention and Awareness in Zamfara State',
    sdgLabel: 'Aligned with UN SDG 3 · Good Health and Well-being',
    nav: {
      home: 'Home',
      learn: 'Learn',
      risks: 'Risks',
      prevention: 'Prevention',
      support: 'Support',
      resources: 'Resources',
      signIn: 'Sign in',
      account: 'Account',
      admin: 'Admin',
      onboarding: 'Welcome Guide',
    },
    home: {
      welcomeGuest: 'Peace and good health',
      welcomeUser: 'Welcome back',
      kicker: 'Zamfara State, Nigeria · UN SDG 3',
      heroTitle: 'Building a healthier, drug-free future across Zamfara State.',
      heroSubtitle:
        'SafeZam equips young people, students, families, and educators with accurate drug abuse education, practical prevention strategies, and reliable pathways to care.',
      primaryCta: 'Explore education',
      secondaryCta: 'Find help & support',
      quickAccessTitle: 'Quick access',
      quickAccessSubtitle: 'Navigate directly to core prevention guides and community resources.',
      featuredTitle: 'Featured reading',
      featuredSubtitle: 'Evidence-informed, non-judgmental articles written for young people and families.',
      viewAllArticles: 'Browse all articles',
      tipsTitle: 'Practical prevention habits',
      tipsSubtitle: 'Everyday steps that strengthen resilience at home, in school, and among peers.',
      viewAllTips: 'View all prevention tips',
      dataTitle: 'Committed to verified data',
      dataBody:
        'SafeZam does not publish unverified local statistics. Official prevalence metrics from national public health surveys—such as the UNODC and National Bureau of Statistics reports—or validated Zamfara State Ministry of Health publications are only shown after administrative verification.',
      supportTitle: 'Need confidential guidance or help for someone you love?',
      supportBody:
        'Recovery and support start with a calm, respectful conversation. Explore step-by-step guidance for seeking licensed healthcare, talking to family members, and recognizing urgent emergencies.',
      supportCta: 'Open help & support',
      zamfaraTitle: 'Explore Zamfara State resources',
      zamfaraBody:
        'Browse health facilities, counseling centres, and community awareness programmes across all 14 Local Government Areas in Zamfara State.',
      zamfaraCta: 'Open resource directory',
    },
    onboarding: {
      skip: 'Skip',
      next: 'Continue',
      back: 'Back',
      getStarted: 'Get started',
      stepOf: 'of',
      slides: [
        {
          title: 'Welcome to SafeZam',
          description:
            'A calm, trustworthy public health platform dedicated to drug abuse prevention, education, and community support in Zamfara State, Nigeria.',
          highlight: 'Public educational guides are always open — no account required.',
        },
        {
          title: 'Learn, Prevent and Stay Healthy',
          description:
            'Read clear, respectful information on commonly misused substances, health risks, early warning signs, and practical habits for resisting peer pressure.',
          highlight: 'Designed for young people, students, parents, and educators.',
        },
        {
          title: 'Together for a Drug-Free Zamfara',
          description:
            'Discover how to support loved ones without stigma, connect with health guidance across 14 LGAs, and contribute to UN SDG 3 for good health and well-being.',
          highlight: 'Save articles and manage your reading list with an optional account.',
        },
      ],
    },
    common: {
      searchPlaceholder: 'Search topics, articles, or resources...',
      all: 'All',
      readArticle: 'Read article',
      minRead: 'min read',
      save: 'Save',
      saved: 'Saved',
      demoLabel: 'Demonstration data — pending verification',
      verifiedLabel: 'Verified record',
      contactPending: 'Contact number pending official verification',
      addressPending: 'Verified street address pending publication',
      loading: 'Loading content...',
      retry: 'Try again',
      languageLabel: 'Language',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Add new',
      submit: 'Submit',
      backToHome: 'Back to Home',
    },
    footer: {
      mission:
        'Educating young people, families, educators, and communities across Zamfara State on drug abuse prevention and pathways to compassionate care.',
      explore: 'Education',
      supportHeading: 'Community & Care',
      accountHeading: 'Platform',
      disclaimer:
        'Educational resource only. SafeZam does not provide medical diagnosis or emergency dispatch. Entries labeled demonstration data are placeholders until verified by authorized administrators.',
      copyright: 'SafeZam · Zamfara State, Nigeria · Aligned with UN SDG 3',
    },
  },
  ha: {
    brand: 'SafeZam',
    tagline: 'Wayar da Kai da Rigakafin Shan Miyagun Kwayoyi a Jihar Zamfara',
    sdgLabel: 'Daidai da UN SDG 3 · Lafiya Mai Kyau da Jin Dadi',
    nav: {
      home: 'Farko',
      learn: 'Koyo',
      risks: 'Hadura',
      prevention: 'Rigakafi',
      support: 'Tallafi',
      resources: 'Wurare',
      signIn: 'Shiga',
      account: 'Asusu',
      admin: 'Gudanarwa',
      onboarding: 'Jagoran Maraba',
    },
    home: {
      welcomeGuest: 'Barka da zuwa da fatan lafiya',
      welcomeUser: 'Barka da dawowa',
      kicker: 'Jihar Zamfara, Najeriya · UN SDG 3',
      heroTitle: 'Gina kyakkyawar makoma mai lafiya ba tare da miyagun kwayoyi ba a Zamfara.',
      heroSubtitle:
        'SafeZam yana taimaka wa matasa, dalibai, iyalai, da malamai da sahihin ilimi kan rigakafin shan miyagun kwayoyi da hanyoyin samun kulawa ta kwararru.',
      primaryCta: 'Fara koyo',
      secondaryCta: 'Nemi tallafi',
      quickAccessTitle: 'Hanyoyi masu sauri',
      quickAccessSubtitle: 'Shiga kai tsaye zuwa muhimman sassan ilimi da tallafin al’umma.',
      featuredTitle: 'Zababbun makaloli',
      featuredSubtitle: 'Cikakkun bayanai masu girmamawa da aka rubuta wa matasa da iyaye.',
      viewAllArticles: 'Duba dukkan makaloli',
      tipsTitle: 'Dabarun rigakafi na yau da kullum',
      tipsSubtitle: 'Matakai masu sauki don karfafa juriya a gida, makaranta, da cikin abokai.',
      viewAllTips: 'Duba dukkan shawarwari',
      dataTitle: 'Alkawarin amfani da sahihan alkaluma',
      dataBody:
        'SafeZam ba ya wallafa alkaluma marasa tabbas. Ana sanya sahihan bayanai daga binciken lafiya na kasa ko na Ma’aikatar Lafiya ta Jihar Zamfara ne kawai bayan an tabbatar da su.',
      supportTitle: 'Kuna bukatar shawara ko taimako ga wanda kuke kauna?',
      supportBody:
        'Samun sauki yana farawa ne da tattaunawa cikin nutsuwa da girmamawa. Koyi yadda ake neman taimakon likitoci da tallafa wa iyali.',
      supportCta: 'Bude sashen tallafi',
      zamfaraTitle: 'Bincika cibiyoyin Jihar Zamfara',
      zamfaraBody:
        'Duba asibitoci, wuraren ba da shawara, da shirye-shiryen wayar da kai a dukkan Kananan Hukumomi 14 na Jihar Zamfara.',
      zamfaraCta: 'Bude jerin cibiyoyi',
    },
    onboarding: {
      skip: 'Tsallake',
      next: 'Ci gaba',
      back: 'Baya',
      getStarted: 'Fara amfani',
      stepOf: 'cikin',
      slides: [
        {
          title: 'Barka da zuwa SafeZam',
          description:
            'Amintaccen dandalin wayar da kai don rigakafin shan miyagun kwayoyi da tallafin al’umma a Jihar Zamfara, Najeriya.',
          highlight: 'Dukkan darussan ilimi a bude suke ba tare da bukatar bude asusu ba.',
        },
        {
          title: 'Koyo, Rigakafi da Kiwon Lafiya',
          description:
            'Karanta bayyanannun bayanai kan miyagun kwayoyi, haduransu ga lafiya, alamomin gargadi, da dabarun guje wa matsin lamba na abokai.',
          highlight: 'An tsara don matasa, dalibai, iyaye, da malamai.',
        },
        {
          title: 'Tare don Zamfara Ba Tare da Miyagun Kwayoyi Ba',
          description:
            'Koyi yadda ake tallafa wa ’yan uwa ba tare da tsangwama ba da kuma bincika wuraren lafiya a Kananan Hukumomi 14.',
          highlight: 'Ajiye makalolin da kake so ta hanyar bude asusu idan kana bukata.',
        },
      ],
    },
    common: {
      searchPlaceholder: 'Nemi makala, batu, ko cibiya...',
      all: 'Duka',
      readArticle: 'Karanta',
      minRead: 'minti',
      save: 'Ajiye',
      saved: 'An ajiye',
      demoLabel: 'Bayanan gwaji — suna jiran tabbatarwa',
      verifiedLabel: 'An tabbatar',
      contactPending: 'Lambar waya tana jiran tabbatarwa',
      addressPending: 'Adireshi yana jiran tabbatarwa',
      loading: 'Ana lodawa...',
      retry: 'Sake gwadawa',
      languageLabel: 'Harshe',
      cancel: 'Soke',
      delete: 'Goge',
      edit: 'Gyara',
      create: 'Kara sabo',
      submit: 'Aika',
      backToHome: 'Koma Farko',
    },
    footer: {
      mission:
        'Wayar da kan matasa, iyalai, malamai, da al’ummar Jihar Zamfara kan rigakafin shan miyagun kwayoyi da hanyoyin samun kulawa.',
      explore: 'Ilimi',
      supportHeading: 'Al’umma da Tallafi',
      accountHeading: 'Dandali',
      disclaimer:
        'Domin ilimantarwa ne kawai. SafeZam ba ya maye gurbin likita ko kiran gaggawa. Bayanan da aka rubuta na gwaji ne har sai hukumomi sun tabbatar da su.',
      copyright: 'SafeZam · Jihar Zamfara, Najeriya · UN SDG 3',
    },
  },
};
