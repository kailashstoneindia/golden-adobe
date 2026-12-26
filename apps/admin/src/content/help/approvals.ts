import { ROUTES } from '@/constants/routes';
import type { HelpSection } from '@/types/help.types';

export const approvalsHelp: HelpSection = {
  id: 'approvals',
  title: 'Approvals',
  lead: {
    en: 'Nobody can sell or take work until you approve them. Customer hire requests also wait here for you.',
    hi: 'Jab tak aap approve nahi karte, koi bech nahi sakta aur kaam nahi le sakta. Customer ki hire requests bhi yahin aati hain.',
  },
  jobs: [
    {
      slug: 'approve-vendor',
      route: ROUTES.approvalsVendors,
      menuPath: 'Approvals › Vendors',
      keywords: 'shop seller new dukaan dukan naya',
      image: 'approve-vendor',
      imageAlt: 'Vendor review popup with Approve and Reject buttons',
      en: {
        title: 'Approve or reject a vendor',
        why: 'A new shop has signed up and is waiting.',
        steps: [
          'Click the vendor’s card.',
          'Check the name, phone and shop details. Phone them if something looks wrong.',
          'All good: click **Approve**.',
          'Not good: click **Reject**, write the reason and click **Confirm reject**.',
        ],
        next: '**Approved** vendors can start selling. A **rejected** vendor can be approved later: open the shop on the **Vendors** page and click Approve.',
      },
      hi: {
        title: 'Vendor ko approve ya reject karein',
        why: 'Nayi dukaan ne sign up kiya hai aur wait kar rahi hai.',
        steps: [
          'Vendor ke card par click karein.',
          'Naam, phone aur dukaan ki details check karein. Kuch galat lage to phone karein.',
          'Sab theek hai: **Approve** par click karein.',
          'Theek nahi hai: **Reject** par click karein, reason likhein aur **Confirm reject** dabayein.',
        ],
        next: '**Approve** hone ke baad vendor bech sakta hai. **Reject** hue vendor ko baad mein bhi approve kar sakte hain: **Vendors** page par dukaan kholein aur Approve dabayein.',
      },
    },
    {
      slug: 'verify-ustaad',
      route: ROUTES.artisanVerification,
      menuPath: 'Approvals › Ustaad verification',
      keywords: 'artisan worker document aadhaar id approve kaarigar karigar mistri',
      image: 'verify-ustaad',
      imageAlt: 'Ustaad verification popup with document link and Verify and approve button',
      en: {
        title: 'Verify an ustaad',
        why: 'Only verified ustaads are shown to customers.',
        steps: [
          'Click the ustaad’s card.',
          'Click **View document** and check it matches the person.',
          'Click **Verify and approve**.',
          'If it does not match, click **Reject**.',
        ],
        care: 'The rejection reason here is optional and is **not shown to the ustaad**. Phone them to explain.',
        next: 'Verifying also approves the account, so there is no second step.',
      },
      hi: {
        title: 'Ustaad ko verify karein',
        why: 'Customers ko sirf verified ustaad dikhte hain.',
        steps: [
          'Ustaad ke card par click karein.',
          '**View document** kholein aur dekhein ki document usi vyakti ka hai.',
          '**Verify and approve** par click karein.',
          'Match nahi karta to **Reject** par click karein.',
        ],
        care: 'Yahan reason likhna zaroori nahi hai, aur woh **ustaad ko nahi dikhta**. Phone karke batayein.',
        next: 'Verify karne se account bhi approve ho jaata hai. Alag se kuch nahi karna.',
      },
    },
    {
      slug: 'missing-document',
      route: ROUTES.artisanVerification,
      menuPath: 'Approvals › Ustaad verification',
      keywords: 'artisan call pending upload kaagaz',
      image: 'missing-document',
      imageAlt: 'Waiting for a document list with phone numbers',
      en: {
        title: 'Follow up on a missing document',
        why: 'These ustaads signed up but cannot be verified yet.',
        steps: [
          'Scroll down to **Waiting for a document**.',
          'Phone the person and ask them to finish their profile and upload the document in the app.',
        ],
        next: 'Once they upload it, they move to the cards at the top and you can verify them.',
      },
      hi: {
        title: 'Document baaki hai to follow up karein',
        why: 'In ustaads ne sign up kiya hai, par abhi verify nahi ho sakte.',
        steps: [
          'Neeche **Waiting for a document** tak scroll karein.',
          'Phone karke bolein ki app mein profile poori karein aur document upload karein.',
        ],
        next: 'Upload hote hi woh upar cards mein aa jaayenge aur aap verify kar sakenge.',
      },
    },
    {
      slug: 'review-hire-request',
      route: ROUTES.artisanHireRequests,
      menuPath: 'Approvals › Hire requests',
      keywords: 'booking artisan customer kaarigar karigar mistri',
      image: 'review-hire-request',
      imageAlt: 'Hire request popup with rejection reason and Approve button',
      en: {
        title: 'Review a hire request',
        why: 'A customer wants to hire an ustaad. The ustaad hears nothing until you approve.',
        steps: [
          'Click the request.',
          'Check the address, the notes and how many active jobs the ustaad has.',
          'Click **Approve**.',
          'To refuse, type a reason first. Then **Reject** becomes clickable.',
        ],
        care: '**Rejecting is final.** The customer has to make a new request.',
        next: 'The ustaad is notified and has **48 hours** to accept or decline.',
      },
      hi: {
        title: 'Hire request dekhein',
        why: 'Customer ustaad ko bulana chahta hai. Aapke approve karne tak ustaad ko kuch pata nahi chalta.',
        steps: [
          'Request par click karein.',
          'Address, notes aur ustaad ke paas kitne active jobs hain, yeh dekhein.',
          '**Approve** par click karein.',
          'Mana karna hai to pehle reason likhein. Tabhi **Reject** button chalega.',
        ],
        care: '**Reject final hota hai.** Customer ko nayi request banani padegi.',
        next: 'Ustaad ko notification jaata hai. Haan ya na bolne ke liye uske paas **48 ghante** hain.',
      },
    },
    {
      slug: 'track-hire-request',
      route: ROUTES.artisanHireRequestsAll,
      menuPath: 'Approvals › All hire requests',
      keywords: 'booking status stop',
      image: 'track-hire-request',
      imageAlt: 'Hire request popup with cancel reason and Cancel request button',
      en: {
        title: 'Track or cancel a hire request',
        why: 'See where any request has reached.',
        steps: [
          'Find the request and read its **Status**.',
          'Click it to see the dates and who reviewed it.',
          'To cancel, type a reason.',
          'Click **Cancel request**.',
        ],
        next: 'Cancel is offered only while the request is waiting, accepted or in progress.',
      },
      hi: {
        title: 'Hire request track ya cancel karein',
        why: 'Dekhein ki request kahan tak pahunchi.',
        steps: [
          'Request dhoondhein aur uska **Status** padhein.',
          'Click karke dates aur kisne review kiya, yeh dekhein.',
          'Cancel karna hai to reason likhein.',
          '**Cancel request** par click karein.',
        ],
        next: 'Cancel tabhi milta hai jab request waiting, accepted ya in progress ho.',
      },
    },
  ],
};
