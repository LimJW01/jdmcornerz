// The Privacy Policy, written for Malaysia's Personal Data Protection Act 2010 (PDPA).
// Shown by views/LegalView.vue. Each section has a heading, paragraphs and (optionally) a list.
// The "Contact us" section is added by the page itself, using CONTACT_EMAIL
// (shared/constants/site.js).

export const PRIVACY_POLICY = {
  title: 'Privacy Policy',
  updated: '2026-10-29',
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
        'Things you post: car and part listings, their photos, prices and descriptions, and the seller name and phone number you enter.',
        'Bookings: the car, problem description, preferred date, your name and phone number.',
        'Reviews you write, and reports you send about listings.',
        'Business applications: business name, SSM registration number, phone number and location.',
        'Your garage: the cars and notes you save.',
      ],
    },
    {
      id: 'why',
      heading: 'Why we use it',
      points: [
        'To run your account and keep you logged in.',
        'To show your listings to buyers, and send your booking requests to workshops.',
        'To verify workshops and dealers before they get a verified badge.',
        'To keep the site safe, for example by reviewing reports of scams or fake listings.',
      ],
      paragraphs: ['We do not sell your personal data, and we do not use it for advertising.'],
    },
    {
      id: 'who-can-see-it',
      heading: 'Who can see it',
      points: [
        'Everyone: the seller name and phone number on a listing you post, so buyers can contact you. Do not post a number you want to keep private.',
        'The workshop you book: your name, phone number, car and problem description for that booking.',
        'Everyone: reviews you write appear with the name from your booking.',
        'Only you: your garage, your bookings and your applications.',
        'Our admins: business applications and listing reports, to approve businesses and remove scams.',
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
        'We do not use advertising or tracking cookies. Your browser stores two things for us: your ' +
          'login session (so you stay logged in) and your choice of light or dark mode.',
      ],
    },
    {
      id: 'how-long',
      heading: 'How long we keep it',
      paragraphs: [
        'We keep your data while your account is open. When you delete a listing, its photos are ' +
          'deleted too. Car listings are hidden from others after 60 days unless you renew them. ' +
          'If you ask us to close your account, we delete your personal data, except where the law ' +
          'requires us to keep it.',
      ],
    },
    {
      id: 'your-rights',
      heading: 'Your rights',
      points: [
        'See the personal data we hold about you.',
        'Correct data that is wrong. You can edit most of it yourself, such as your listings.',
        'Withdraw your consent and ask us to delete your account and data.',
        'Ask us questions or make a complaint about how we handle your data.',
      ],
      paragraphs: ['To use any of these rights, contact us using the details below.'],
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
