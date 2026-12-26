import type { HelpTable } from '@/types/help.types';

// The terms are the words the screens show; HelpPage.spec checks them against the label maps.
export const helpTables: HelpTable[] = [
  {
    title: {
      en: 'Order status',
      hi: 'Order ka status',
    },
    rows: [
      {
        term: 'Pending payment',
        en: 'The customer has not finished paying.',
        hi: 'Customer ne abhi payment poora nahi kiya.',
      },
      {
        term: 'Confirmed',
        en: 'Paid.',
        hi: 'Payment ho gaya.',
      },
      {
        term: 'Refund required',
        en: 'Money was received but the full amount must go back. [Refund it](refund-order).',
        hi: 'Paisa aa gaya tha, par poora wapas karna hai. [Refund karein](refund-order).',
      },
      {
        term: 'Refund in progress',
        en: 'The refund is sent. Wait for it.',
        hi: 'Refund bhej diya gaya hai. Wait karein.',
      },
      {
        term: 'Refunded',
        en: 'The money has been returned.',
        hi: 'Paisa wapas ho gaya.',
      },
      {
        term: 'Cancelled',
        en: 'The order is closed.',
        hi: 'Order band ho gaya.',
      },
    ],
  },
  {
    title: {
      en: 'Hire request status',
      hi: 'Hire request ka status',
    },
    rows: [
      {
        term: 'Waiting for admin review',
        en: 'Waiting for you.',
        hi: 'Aapke review ka wait hai.',
      },
      {
        term: 'Rejected by admin',
        en: 'You refused it. The customer has to make a new request.',
        hi: 'Aapne mana kiya. Customer ko nayi request banani padegi.',
      },
      {
        term: 'Waiting for ustaad',
        en: 'Approved. The ustaad has 48 hours to answer.',
        hi: 'Approve ho gayi. Ustaad ke paas jawab dene ke liye 48 ghante hain.',
      },
      {
        term: 'Expired (no reply)',
        en: 'The ustaad did not answer in time.',
        hi: 'Ustaad ne time par jawab nahi diya.',
      },
      {
        term: 'Declined by ustaad',
        en: 'The ustaad said no. The reason is inside.',
        hi: 'Ustaad ne mana kar diya. Reason andar likha hai.',
      },
      {
        term: 'Accepted / In progress / Completed',
        en: 'The job is agreed, started or finished.',
        hi: 'Kaam tay ho gaya, chal raha hai ya poora ho gaya.',
      },
      {
        term: 'Cancelled',
        en: 'It was stopped. The reason is inside.',
        hi: 'Request rok di gayi. Reason andar likha hai.',
      },
    ],
  },
  {
    title: {
      en: 'When something looks wrong',
      hi: 'Kuch galat lage to',
    },
    rows: [
      {
        term: 'Your session expired. Please sign in again.',
        en: 'Sign in again.',
        hi: 'Dobara sign in karein.',
      },
      {
        term: 'The list seems to stop',
        en: 'Approvals, hire requests, ustaads, drivers and delivery screens show 20 at a time. Finish some items and more appear.',
        hi: 'Approvals, hire requests, ustaads, drivers aur delivery screens ek baar mein 20 dikhati hain. Kuch kaam poore karein to aur dikhenge.',
      },
      {
        term: 'Something went wrong. Please try again.',
        en: 'Refresh and try once more. For refunds, check Refund history first.',
        hi: 'Refresh karke ek baar aur try karein. Refund ho to pehle Refund history dekhein.',
      },
    ],
  },
];
