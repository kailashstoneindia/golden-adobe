import { ROUTES } from '@/constants/routes';
import type { HelpSection } from '@/types/help.types';

export const deliveryHelp: HelpSection = {
  id: 'delivery',
  title: 'Delivery',
  lead: {
    en: 'Get packed orders to the customer. Two screens: Ready to deliver, then In transit.',
    hi: 'Pack hue orders customer tak pahunchana. Do screens hain: pehle Ready to deliver, phir In transit.',
  },
  jobs: [
    {
      slug: 'assign-driver',
      route: ROUTES.deliveryQueue,
      menuPath: 'Ready to deliver',
      keywords: 'send out dispatch truck gaadi bhejna',
      image: 'assign-driver',
      imageAlt: 'Assign driver popup with driver list',
      en: {
        title: 'Assign a driver',
        why: 'The vendor has packed the order. The oldest is at the top.',
        steps: [
          'Start with the order that has waited longest.',
          'Click **Assign**.',
          'Choose a driver. Search by name or phone if the list is long.',
          'Click **Assign driver**.',
        ],
        next: 'The job moves to **In transit**, under **Assigned**.',
      },
      hi: {
        title: 'Driver assign karein',
        why: 'Vendor ne order pack kar diya hai. Sabse purana order upar hota hai.',
        steps: [
          'Jo order sabse zyada der se wait kar raha hai, usse shuru karein.',
          '**Assign** par click karein.',
          'Driver chunein. List lambi ho to naam ya phone se search karein.',
          '**Assign driver** par click karein.',
        ],
        next: 'Job **In transit** mein **Assigned** ke andar chali jaati hai.',
      },
      problems: [
        {
          message: 'Already assigned',
          en: 'Someone else did it first. Check In transit.',
          hi: 'Kisi aur ne pehle hi assign kar diya. In transit mein dekhein.',
        },
      ],
    },
    {
      slug: 'change-driver',
      route: ROUTES.deliveryBoard,
      menuPath: 'In transit',
      keywords: 'reassign swap follow track',
      image: 'change-driver',
      imageAlt: 'In transit board on the Assigned tab with Reassign',
      en: {
        title: 'Change the driver',
        why: 'The driver is unavailable and has not collected the goods yet.',
        steps: [
          'Open the **Assigned** tab.',
          'Click **Reassign**, choose another driver and confirm.',
        ],
        care: 'If **Vendor handed over** is shown, phone the driver first. They may already have the goods.',
        next: 'After pickup, Reassign is no longer offered.',
      },
      hi: {
        title: 'Driver badlein',
        why: 'Driver nahi aa sakta aur usne abhi maal nahi uthaya hai.',
        steps: [
          '**Assigned** tab kholein.',
          '**Reassign** dabayein, doosra driver chunein aur confirm karein.',
        ],
        care: '**Vendor handed over** likha ho to pehle driver ko phone karein. Ho sakta hai maal uske paas ho.',
        next: 'Pickup ke baad Reassign nahi milta.',
      },
    },
    {
      slug: 'failed-delivery',
      route: ROUTES.deliveryBoard,
      menuPath: 'In transit',
      keywords: 'retry again customer unavailable damaged refused reattempt dobara nahi mila',
      image: 'failed-delivery',
      imageAlt: 'Failed tab with Re-attempt button',
      en: {
        title: 'Handle a failed delivery',
        why: 'The driver could not deliver. The reason and photo are on the row.',
        steps: [
          'Open the **Failed** tab and read the reason. Click **View photo** if there is one.',
          'Phone the customer and agree a new time.',
          'Click **Re-attempt**, choose a driver and click **Start re-attempt**.',
        ],
        care: '**Phone the driver too.** A re-attempt does not send them a notification.',
        next: 'If the customer no longer wants the goods, [refund the order](refund-order) instead.',
      },
      hi: {
        title: 'Delivery fail ho gayi',
        why: 'Driver deliver nahi kar paya. Reason aur photo row mein hain.',
        steps: [
          '**Failed** tab kholein aur reason padhein. Photo ho to **View photo** dabayein.',
          'Customer ko phone karke naya time tay karein.',
          '**Re-attempt** dabayein, driver chunein aur **Start re-attempt** dabayein.',
        ],
        care: '**Driver ko bhi phone karein.** Re-attempt par use notification nahi jaata.',
        next: 'Customer ko ab maal nahi chahiye to [order ka refund karein](refund-order).',
      },
    },
    {
      slug: 'unlock-delivery',
      route: ROUTES.deliveryBoard,
      menuPath: 'In transit',
      keywords: 'otp code locked wrong tala galat code',
      image: 'unlock-delivery',
      imageAlt: 'Picked up tab with a locked job and Unlock button',
      en: {
        title: 'Unlock a delivery',
        why: 'The wrong delivery code was typed five times, so the job locked.',
        steps: [
          'Open the **Picked up** tab and find **Locked after 5 wrong codes**.',
          'Phone the customer. Confirm the driver is really with them.',
          'Click **Unlock**.',
        ],
        care: 'It unlocks straight away, so phone **before** you click.',
        next: 'A new code is made for the customer. The old code stops working.',
      },
      hi: {
        title: 'Delivery unlock karein',
        why: 'Galat delivery code paanch baar dala gaya, isliye job lock ho gayi.',
        steps: [
          '**Picked up** tab kholein aur **Locked after 5 wrong codes** dhoondhein.',
          'Customer ko phone karein. Pakka karein ki driver sach mein unke paas hai.',
          '**Unlock** par click karein.',
        ],
        care: 'Yeh turant unlock ho jaata hai, isliye click karne se **pehle** phone karein.',
        next: 'Customer ke liye naya code banta hai. Purana code kaam nahi karega.',
      },
    },
    {
      slug: 'add-driver',
      route: ROUTES.drivers,
      menuPath: 'Drivers',
      keywords: 'licence helper truck inactive gaadi truck',
      image: 'add-driver',
      imageAlt: 'Add driver form',
      en: {
        title: 'Add a driver or vehicle',
        why: 'A driver must be here, and Active, before you can assign them.',
        steps: [
          'Click **Add driver**. For a truck, open the **Vehicles** tab and click **Add vehicle**.',
          'Fill in name, phone and licence number. Helper and vehicle are optional.',
          'Click **Create driver**.',
        ],
        next: 'Click the new driver to upload the licence and Aadhaar. To stop using a driver, untick **Active** and save.',
      },
      hi: {
        title: 'Driver ya gaadi jodein',
        why: 'Assign karne se pehle driver yahan hona chahiye, aur Active hona chahiye.',
        steps: [
          '**Add driver** dabayein. Gaadi ke liye **Vehicles** tab kholein aur **Add vehicle** dabayein.',
          'Naam, phone aur licence number bharein. Helper aur vehicle zaroori nahi hain.',
          '**Create driver** par click karein.',
        ],
        next: 'Naye driver par click karke licence aur Aadhaar upload karein. Driver ko band karna ho to **Active** ka tick hatayein aur save karein.',
      },
    },
  ],
};
