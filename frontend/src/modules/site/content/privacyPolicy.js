// The Privacy Policy, written for Malaysia's Personal Data Protection Act 2010 (PDPA).
// Shown by views/LegalView.vue. Each section has a heading, paragraphs and (optionally) a list.
// The "Contact us" section is added by the page itself, using CONTACT_EMAIL
// (shared/constants/site.js).

export const PRIVACY_POLICY = {
  title: 'Privacy Policy',
  updated: '2026-12-27',
  related: { route: 'terms', title: 'Terms of Use' },
  intro:
    'JDM Cornerz ("we") respects your privacy. This policy explains what personal data we collect, ' +
    'why, who can see it, and the choices you have, in line with the Personal Data Protection Act ' +
    '2010 (PDPA) of Malaysia. By creating an account or using the site, you agree to this policy.',
  sections: [
    {
      id: 'what-we-collect',
      heading: 'What we collect',
      points: [
        'Account details: your name, email address and password (the password is stored encrypted and we cannot read it).',
        'Your phone number, if you save it in your account settings to fill in forms for you.',
        'Things you post: cars and parts for sale and meets, with their photos, prices, descriptions, and the name and phone number you enter. We remove hidden details from photos, such as where they were taken.',
        'Workshop bookings: the car, what it needs, the date and time, your name and phone number.',
        'Quote requests: the car, what it needs, your state and the photos you add.',
        'Car service appointments (towing, road tax, insurance...): the car and its number plate, the date and time, your name and phone number and, when the service needs them, where the car is and the name of your insurer.',
        'Purchases you tell us about, reviews you write, and reports you send.',
        'Business applications: business name, SSM registration number, phone number and location.',
        'Your garage: your cars, service records, costs, and road tax and insurance dates.',
        'Your Car Passport: the work, mileage and photos a workshop adds when it finishes your booking, and the number plate and chassis number if you add them.',
        'What you save, the meets you say you are going to, your part alerts, the cars you want to buy and your notifications.',
        'Problem reports: when a page breaks, we record the error, the page, your type of browser and, if you are logged in, your account.',
      ],
    },
    {
      id: 'why',
      heading: 'Why we use it',
      points: [
        'To run your account and keep you logged in.',
        'To show your listings to buyers, and send your requests to the workshop or vendor.',
        'To tell you about your bookings, listings, reminders, part alerts and wanted cars.',
        'To verify workshops and dealers before they get a verified badge.',
        'To keep the site safe, for example by reviewing reports of scams or fake listings.',
        'To find and fix problems with the site.',
      ],
      paragraphs: ['We do not sell your personal data, and we do not use it for advertising.'],
    },
    {
      id: 'who-can-see-it',
      heading: 'Who can see it',
      points: [
        'Everyone: the name and phone number on a listing you post, so people can contact you. Do not post a number you want to keep private.',
        'Everyone: the reviews you write, with the name from that booking or purchase, and on your listings your name, rating and the month you joined.',
        'The workshop or service vendor you book: the details you entered for that booking. At a workshop, its workers can see them too.',
        'Workshops on JDM Cornerz: your quote requests, without your name or phone number until you book one.',
        'The seller, when you say you bought something: your name. The organiser of a meet: your name, when you say you are going. Others only see how many people are going.',
        'The workshop you work at: your name, once you join with its invite.',
        'Anyone with your Car Passport link, or who opens a listing you attach it to: the name you gave the car, its service history and mileage. The number plate, chassis number, your name and the photos only if you switch them on, and never your costs.',
        'The buyer you hand a Car Passport to: the car with its history, number plate, chassis number and photos, without your costs, notes and renewals.',
        'Only you: the rest of your garage, saved items, part alerts, wanted cars and notifications.',
        'Our admins: business applications, reports, problem reports, and appointments with vendors that we answer for.',
      ],
    },
    {
      id: 'where-stored',
      heading: 'Where your data is kept',
      paragraphs: [
        'Our database, login system and photo storage are provided by Supabase and hosted in Singapore. ' +
          'Data is sent over an encrypted connection (HTTPS), and access rules in the database make sure ' +
          'each person can only read and change what they are allowed to.',
      ],
    },
    {
      id: 'browser-storage',
      heading: 'Cookies and browser storage',
      paragraphs: [
        'We do not use advertising or tracking cookies. Your browser only stores what the site needs: ' +
          'your login session (so you stay logged in), your choice of light or dark mode, and small ' +
          'notes such as whether you closed the “Get set up” box, the cars you picked to compare and the ' +
          'ownership transfer steps you ticked.',
        'Links to WhatsApp, Google Maps, Google Calendar, official renewal sites, and our car rental ' +
          'and marketplace partners open those services, which have their own privacy policies.',
      ],
    },
    {
      id: 'how-long',
      heading: 'How long we keep it',
      paragraphs: [
        'We keep your data while your account is open. When you delete a listing, its photos are ' +
          'deleted too. Car listings are hidden from others after 60 days unless you renew them. ' +
          'Problem reports are deleted after 90 days.',
        'You can delete your account yourself at any time in Account settings. This deletes your ' +
          'personal data and everything you posted straight away, except where the law requires us ' +
          'to keep something.',
      ],
    },
    {
      id: 'your-rights',
      heading: 'Your rights',
      points: [
        'See the personal data we hold about you.',
        'Correct data that is wrong. You can edit most of it yourself, such as your details and listings.',
        'Withdraw your consent by deleting your account in Account settings.',
        'Ask us questions or make a complaint about how we handle your data.',
      ],
      paragraphs: [
        'For anything you cannot do yourself on the site, contact us using the details below.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to this policy',
      paragraphs: [
        'If we change this policy, we will update the date at the top of this page. For important ' +
          'changes, we will also tell you on the site.',
      ],
    },
  ],
}
