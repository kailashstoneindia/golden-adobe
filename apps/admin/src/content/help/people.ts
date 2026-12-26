import { ROUTES } from '@/constants/routes';
import type { HelpSection } from '@/types/help.types';

export const peopleHelp: HelpSection = {
  id: 'people',
  title: 'People',
  lead: {
    en: 'Customers, vendors, ustaads, drivers and admins are all listed under All users.',
    hi: 'Customers, vendors, ustaads, drivers aur admins, sab All users mein hain.',
  },
  jobs: [
    {
      slug: 'manage-user',
      route: ROUTES.users,
      menuPath: 'All users',
      keywords:
        'customer phone email deactivate reactivate lost phone account grahak khoya chori number',
      image: 'manage-user',
      imageAlt: 'User popup with Edit details, Sign out everywhere and Deactivate account',
      en: {
        title: 'Fix details, sign out or block a user',
        why: 'For a wrong phone number, a lost phone or a misused account.',
        steps: [
          'Find the person and click their row. There is no search box, so use **Next** and **Previous**.',
          'Wrong name, email or phone: **Edit details**, then **Save changes**.',
          'Lost or stolen phone: **Sign out everywhere**.',
          'Misused account: **Deactivate account**.',
        ],
        care: 'The phone number is how a person logs in. It must be a +91 number that nobody else uses.',
        next: 'A deactivated person cannot log in until you click **Reactivate account**. You cannot deactivate yourself.',
      },
      hi: {
        title: 'Details theek karein, sign out ya block karein',
        why: 'Galat phone number, khoya hua phone ya account ka galat istemal.',
        steps: [
          'Vyakti ko dhoondh kar row par click karein. Search box nahi hai, isliye **Next** aur **Previous** use karein.',
          'Naam, email ya phone galat hai: **Edit details**, phir **Save changes**.',
          'Phone kho gaya ya chori hua: **Sign out everywhere**.',
          'Account ka galat istemal: **Deactivate account**.',
        ],
        care: 'Isi phone number se log login karte hain. Yeh +91 number hona chahiye jo kisi aur ka na ho.',
        next: 'Deactivate hone ke baad woh login nahi kar sakte, jab tak aap **Reactivate account** na dabayein. Aap khud ko deactivate nahi kar sakte.',
      },
    },
    {
      slug: 'edit-ustaad',
      route: ROUTES.artisans,
      menuPath: 'Approvals › Ustaads',
      keywords: 'artisan bank account ifsc team member',
      en: {
        title: 'Edit an ustaad’s profile, bank or team',
        why: 'Correct trade, experience, pincode, bank details or team members.',
        steps: [
          'Click the ustaad.',
          'Under **Edit ustaad**, click **Edit profile**, make the change and click **Save profile**. For the account, click **Edit bank details**.',
          'For a helper, use the actions beside their name in the **Team** table.',
        ],
        care: 'Check bank details twice, by phone, before saving. Payments go to this account.',
      },
      hi: {
        title: 'Ustaad ki profile, bank ya team badlein',
        why: 'Trade, experience, pincode, bank details ya team members theek karne ke liye.',
        steps: [
          'Ustaad par click karein.',
          '**Edit ustaad** mein **Edit profile** dabayein, badlaav karein aur **Save profile** dabayein. Bank account ke liye **Edit bank details** dabayein.',
          'Helper ke liye **Team** table mein uske naam ke saath wale buttons use karein.',
        ],
        care: 'Save karne se pehle bank details phone par do baar check karein. Payment isi account mein jaata hai.',
      },
    },
  ],
};
