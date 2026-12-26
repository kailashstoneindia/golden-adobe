import { ROUTES } from '@/constants/routes';
import type { HelpSection } from '@/types/help.types';

export const vendorsHelp: HelpSection = {
  id: 'vendors',
  title: 'Vendors',
  lead: {
    en: 'The shops that sell on the platform.',
    hi: 'Woh dukaanein jo platform par bechti hain.',
  },
  jobs: [
    {
      slug: 'vendor-city-categories',
      route: ROUTES.vendors,
      menuPath: 'Vendors',
      keywords: 'shop location export',
      image: 'vendor-city-categories',
      imageAlt: 'Vendor popup with Save city and Save categories buttons',
      en: {
        title: 'Set a vendor’s city and categories',
        why: 'The city decides where the shop appears in search. Categories decide which products are in its catalog file.',
        steps: [
          'Click the shop, then scroll to **City override**.',
          'Choose the city and click **Save city**.',
          'Tick the categories the shop sells and click **Save categories**.',
        ],
        care: 'Saving categories **replaces the whole list**. Leave the old ones ticked if the shop still sells them.',
        next: 'To go back to the city from the shop’s address, choose **Clear city pin**.',
      },
      hi: {
        title: 'Vendor ki city aur categories set karein',
        why: 'City se tay hota hai ki dukaan search mein kahan dikhegi. Categories se tay hota hai ki uski catalog file mein kaunse products aayenge.',
        steps: [
          'Dukaan par click karein, phir **City override** tak scroll karein.',
          'City chunein aur **Save city** dabayein.',
          'Dukaan jo categories bechti hai unhe tick karein aur **Save categories** dabayein.',
        ],
        care: 'Save categories se **poori list badal jaati hai**. Jo purani categories dukaan abhi bhi bechti hai, unhe tick rehne dein.',
        next: 'Dukaan ke address wali city wapas laani ho to **Clear city pin** chunein.',
      },
    },
    {
      slug: 'pause-listing',
      route: ROUTES.vendors,
      menuPath: 'Vendors',
      keywords: 'listing price stock reactivate stop selling rokna daam',
      image: 'pause-listing',
      imageAlt: 'Vendor listings table with a Pause button',
      en: {
        title: 'Pause a vendor’s product',
        why: 'Stop one shop from selling one product, for example when the price is wrong.',
        steps: [
          'Click the shop.',
          'Scroll to **Listings** and find the product.',
          'Click **Pause**.',
        ],
        next: 'To sell it again, click **Reactivate** in the same place.',
      },
      hi: {
        title: 'Vendor ka product rokein',
        why: 'Ek dukaan ka ek product bikna band karne ke liye, jaise price galat ho.',
        steps: [
          'Dukaan par click karein.',
          '**Listings** tak scroll karein aur product dhoondhein.',
          '**Pause** par click karein.',
        ],
        next: 'Dobara bechna ho to wahin **Reactivate** dabayein.',
      },
    },
    {
      slug: 'edit-vendor',
      route: ROUTES.vendors,
      menuPath: 'Vendors',
      keywords: 'gst upi bank account payout address',
      en: {
        title: 'Correct a vendor’s details',
        why: 'Shop name, address, GSTIN, UPI ID, minimum order or bank details.',
        steps: [
          'Click the shop.',
          'Under **Edit vendor**, click **Edit profile**, make the change and click **Save profile**.',
          'For the bank account, click **Edit bank details**.',
        ],
        care: 'Confirm bank and UPI changes by phoning the owner on the number already saved, not a new one.',
      },
      hi: {
        title: 'Vendor ki details theek karein',
        why: 'Dukaan ka naam, address, GSTIN, UPI ID, minimum order ya bank details.',
        steps: [
          'Dukaan par click karein.',
          '**Edit vendor** mein **Edit profile** dabayein, badlaav karein aur **Save profile** dabayein.',
          'Bank account ke liye **Edit bank details** dabayein.',
        ],
        care: 'Bank ya UPI badalne se pehle owner ko phone karke pakka karein. Pehle se save number par karein, naye number par nahi.',
      },
    },
  ],
};
