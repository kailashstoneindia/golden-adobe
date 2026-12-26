import { ROUTES } from '@/constants/routes';
import type { HelpSection } from '@/types/help.types';

export const ordersHelp: HelpSection = {
  id: 'orders',
  title: 'Orders',
  lead: {
    en: 'Find orders, return money and correct mistakes. Take your time here: these actions affect real payments.',
    hi: 'Order dhoondhna, paise wapas karna aur galti theek karna. Yahan aaram se kaam karein, kyunki asli payment par asar padta hai.',
  },
  jobs: [
    {
      slug: 'find-order',
      route: ROUTES.orders,
      menuPath: 'Orders',
      keywords: 'order number customer payment',
      image: 'find-order',
      imageAlt: 'Orders list with status filter and one row marked',
      en: {
        title: 'Find an order',
        why: 'See what was bought, who sold it and whether it was paid.',
        steps: [
          'Use **Status filter** to show orders that need a refund.',
          'Click a row to open the order. It shows the customer, payment, items, shops and delivery attempts.',
        ],
        next: 'For one customer’s orders only, open the customer in **All users** and follow the link to their orders.',
      },
      hi: {
        title: 'Order dhoondhein',
        why: 'Kya khareeda, kisne becha aur payment hua ya nahi.',
        steps: [
          'Jin orders ko refund chahiye unhe dekhne ke liye **Status filter** use karein.',
          'Row par click karke order kholein. Usme customer, payment, items, dukaanein aur delivery ki koshishein dikhti hain.',
        ],
        next: 'Sirf ek customer ke orders dekhne ho to **All users** mein customer kholein aur uske orders ke link par click karein.',
      },
    },
    {
      slug: 'refund-order',
      route: ROUTES.orders,
      menuPath: 'Orders',
      keywords: 'money back return payment razorpay paisa paise wapas',
      image: 'refund-order',
      imageAlt: 'Order popup with refund amount, reason and Refund button',
      en: {
        title: 'Refund an order',
        why: 'Send money back to the customer.',
        steps: [
          'Open the order and scroll to **Refund**.',
          'Check the amount. Lower it for a part refund.',
          'Write the reason.',
          'Click **Refund** once.',
        ],
        care: '**Never click Refund again if you are unsure.** Read the Refund history below the form first. The refund may already be recorded.',
        next: 'If the status is **Refund required**, the amount is locked because the full amount must go back.',
      },
      hi: {
        title: 'Order ka refund karein',
        why: 'Customer ke paise wapas karna.',
        steps: [
          'Order kholein aur **Refund** tak scroll karein.',
          'Amount check karein. Thoda hi wapas karna ho to amount kam karein.',
          'Reason likhein.',
          '**Refund** par sirf ek baar click karein.',
        ],
        care: '**Pakka na ho to Refund dobara na dabayein.** Pehle form ke neeche Refund history padhein. Ho sakta hai refund pehle hi record ho gaya ho.',
        next: 'Status **Refund required** hai to amount lock rehta hai, kyunki poora paisa wapas jaana hai.',
      },
      problems: [
        {
          message: 'Refund recorded but not yet confirmed by Razorpay',
          en: 'Wait. It is retried automatically. Do not submit it again.',
          hi: 'Wait karein. Yeh apne aap dobara try hota hai. Phir se submit na karein.',
        },
        {
          message: 'Could not load refund history',
          en: 'Refunds are switched off until it loads. Refresh the page.',
          hi: 'History load hone tak refund band rehta hai. Page refresh karein.',
        },
      ],
    },
    {
      slug: 'cancel-order',
      route: ROUTES.orders,
      menuPath: 'Orders',
      keywords: 'stop unpaid radd band',
      image: 'cancel-order',
      imageAlt: 'Order popup with Cancel button',
      en: {
        title: 'Cancel an order',
        why: 'For an order that was never paid, or one already refunded.',
        steps: ['Open the order.', 'Click the red **Cancel** button.'],
        care: 'It cancels **straight away**, with no second question.',
        next: 'No Cancel button? The order is paid. [Refund it](refund-order) first.',
      },
      hi: {
        title: 'Order cancel karein',
        why: 'Jis order ka payment hua hi nahi, ya jiska refund ho chuka hai.',
        steps: ['Order kholein.', 'Laal **Cancel** button par click karein.'],
        care: 'Order **turant cancel** ho jaata hai. Dobara nahi poochha jaata.',
        next: 'Cancel button nahi dikh raha? Order ka payment ho chuka hai. Pehle [refund karein](refund-order).',
      },
    },
    {
      slug: 'correct-order-status',
      route: ROUTES.orders,
      menuPath: 'Orders',
      keywords: 'override change status wrong vendor group',
      image: 'correct-order-status',
      imageAlt: 'Override group status form',
      en: {
        title: 'Correct a shop’s order status',
        why: 'Only when the real situation and the screen do not match, for example a vendor who stopped responding.',
        steps: [
          'Open the order and scroll to **Override group status**.',
          'Choose the shop, then the correct status in the box below it.',
          'Write the reason. It is kept as a record.',
          'Click **Override status**.',
        ],
        care: 'Changing the status to anything except **Ready for pickup** or **Shipped** also **cancels the driver’s open job**.',
      },
      hi: {
        title: 'Dukaan ka order status theek karein',
        why: 'Sirf tab, jab asliyat aur screen alag ho, jaise vendor jawab dena band kar de.',
        steps: [
          'Order kholein aur **Override group status** tak scroll karein.',
          'Dukaan chunein, phir neeche wale box mein sahi status chunein.',
          'Reason likhein. Yeh record mein rehta hai.',
          '**Override status** par click karein.',
        ],
        care: '**Ready for pickup** ya **Shipped** ke alawa koi bhi status rakhne se **driver ki chalu job bhi cancel** ho jaati hai.',
      },
      problems: [
        {
          message: 'a driver is assigned but has not picked up',
          en: 'You cannot set Shipped yet. Let the driver collect, or reassign the job.',
          hi: 'Abhi Shipped nahi kar sakte. Driver ko maal uthane dein, ya job kisi aur driver ko dein.',
        },
        {
          message: 'cannot override a group whose parent order is refunded…',
          en: 'The order is closed. Only Cancelled is allowed.',
          hi: 'Order band ho chuka hai. Sirf Cancelled chun sakte hain.',
        },
      ],
    },
  ],
};
