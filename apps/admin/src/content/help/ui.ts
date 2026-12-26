import type { HelpFlowStep, HelpLanguage, HelpUiText } from '@/types/help.types';

export const helpUi: Record<HelpLanguage, HelpUiText> = {
  en: {
    title: 'What do you want to do today?',
    intro:
      'The jobs in this panel, one step at a time. The blue numbers in each picture match the numbered steps.',
    search: 'Search, for example refund or driver',
    menu: 'In the menu',
    care: 'Be careful.',
    open: 'Open this screen',
    back: 'All help',
    enlarge: 'Enlarge picture',
    close: 'Close',
    more: 'More in',
    start: 'Start here',
    startLead:
      'The menu on the left opens every screen. The Dashboard shows how many approvals are waiting. If you forget your password, contact the platform owner.',
    dayTitle: 'Your daily checklist',
    dayWhy: 'Work from top to bottom. Ticks are saved in this browser and clear each day.',
    flowTitle: 'How an order moves',
    flowWhy: 'The orange step is yours. The others happen in the customer, vendor or driver app.',
    lookup: 'Look it up',
    noneTitle: 'Nothing found',
    noneText: 'Try a simpler word, such as order, driver or phone.',
    missing: 'This help page does not exist.',
  },
  hi: {
    title: 'Aaj aapko kya karna hai?',
    intro:
      'Is panel ke kaam, ek-ek step mein. Picture ke blue number aur steps ke number same hain.',
    search: 'Search karein, jaise refund ya driver',
    menu: 'Menu mein',
    care: 'Dhyan se.',
    open: 'Yeh screen kholein',
    back: 'Saari help',
    enlarge: 'Picture badi karein',
    close: 'Band karein',
    more: 'Aur dekhein:',
    start: 'Yahan se shuru karein',
    startLead:
      'Left side ke menu se har screen khulti hai. Dashboard batata hai kitne approvals baaki hain. Password bhool jaayein to platform owner se baat karein.',
    dayTitle: 'Roz ki checklist',
    dayWhy:
      'Upar se neeche karte jaayein. Ticks isi browser mein save hote hain aur har din clear ho jaate hain.',
    flowTitle: 'Order kaise aage badhta hai',
    flowWhy: 'Orange step aapka hai. Baaki customer, vendor ya driver app mein hota hai.',
    lookup: 'Shabdon ka matlab',
    noneTitle: 'Kuch nahi mila',
    noneText: 'Koi aasan shabd likhein, jaise order, driver ya phone.',
    missing: 'Yeh help page nahi mila.',
  },
};

export const orderFlow: HelpFlowStep[] = [
  {
    isAdminStep: false,
    en: {
      title: 'Customer pays',
      text: 'Order becomes Confirmed.',
    },
    hi: {
      title: 'Customer pay karta hai',
      text: 'Order Confirmed ho jaata hai.',
    },
  },
  {
    isAdminStep: false,
    en: {
      title: 'Vendor packs',
      text: 'Order appears in Ready to deliver.',
    },
    hi: {
      title: 'Vendor pack karta hai',
      text: 'Order Ready to deliver mein aata hai.',
    },
  },
  {
    isAdminStep: true,
    en: {
      title: 'You assign a driver',
      text: 'Job appears in In transit, under Assigned.',
    },
    hi: {
      title: 'Aap driver dete hain',
      text: 'Job In transit mein, Assigned ke andar dikhti hai.',
    },
  },
  {
    isAdminStep: false,
    en: {
      title: 'Driver collects',
      text: 'Job moves to Picked up.',
    },
    hi: {
      title: 'Driver maal uthata hai',
      text: 'Job Picked up mein jaati hai.',
    },
  },
  {
    isAdminStep: false,
    en: {
      title: 'Customer gives the code',
      text: 'Job moves to Delivered.',
    },
    hi: {
      title: 'Customer code deta hai',
      text: 'Job Delivered mein jaati hai.',
    },
  },
];

// What to look at each day, in this order. The slugs are help jobs.
export const dailyChecklist: string[] = [
  'review-hire-request',
  'approve-vendor',
  'verify-ustaad',
  'refund-order',
  'assign-driver',
  'failed-delivery',
];
