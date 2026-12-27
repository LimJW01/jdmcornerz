import { translatable } from '@/shared/composables/useLanguage'

// The Terms of Use: the rules everyone agrees to when using JDM Cornerz.
// Shown by views/LegalView.vue, in the same format as privacyPolicy.js.

export const TERMS_OF_USE = {
  title: translatable('Terms of Use'),
  updated: '2026-12-27',
  related: { route: 'privacy', title: translatable('Privacy Policy') },
  intro: translatable(
    'These terms are the rules for using JDM Cornerz. By creating an account or using the site, you agree to them. If you do not agree, please do not use the site.',
  ),
  sections: [
    {
      id: 'what-we-are',
      heading: translatable('What JDM Cornerz is'),
      paragraphs: [
        translatable(
          'JDM Cornerz is a meeting place: it helps car owners find workshops, car services, parts, cars to buy, car rental companies and meets, and contact each other. We are not a party to any sale, repair, rental, service or meet. Deals are made, and paid, directly between the people involved.',
        ),
      ],
    },
    {
      id: 'your-account',
      heading: translatable('Your account'),
      points: [
        translatable(
          'You must be at least 18 years old, or have a parent or guardian’s permission.',
        ),
        translatable(
          'Give true information, and keep your password secret. You are responsible for what happens on your account.',
        ),
        translatable('One person, one account. Do not pretend to be someone else.'),
      ],
    },
    {
      id: 'listings',
      heading: translatable('Posting listings and meets'),
      points: [
        translatable(
          'Only list cars and parts you own or are allowed to sell, and describe them honestly, including any damage.',
        ),
        translatable(
          'Only post meets that are really happening, and update or remove them when plans change.',
        ),
        translatable('Use your own photos, and show the real price.'),
        translatable('Do not post stolen goods, illegal items, or anything unrelated to cars.'),
        translatable(
          'We may remove a listing that breaks these rules, or that is reported as a scam, without notice.',
        ),
      ],
    },
    {
      id: 'rentals',
      heading: translatable('Car rentals and partner websites'),
      paragraphs: [
        translatable(
          'Rentals and some cars for sale are offered by partner companies on their own websites. You book, pay and get insurance with them, under their terms. We do not rent out cars, and we are not a party to that agreement.',
        ),
      ],
    },
    {
      id: 'meets',
      heading: translatable('Meets and drives'),
      paragraphs: [
        translatable(
          'Meets are organised by members, not by us. Everyone who joins is responsible for their own driving. Follow the law and the organiser’s rules. Street racing is not allowed.',
        ),
      ],
    },
    {
      id: 'businesses',
      heading: translatable('Workshops, dealers and car services'),
      points: [
        translatable(
          'Business accounts must give a real SSM registration number. We check it before approving.',
        ),
        translatable(
          'Answer booking requests in good time, and only confirm a booking you can honour.',
        ),
        translatable(
          'A verified badge means we checked your registration. It is not a guarantee of your work.',
        ),
      ],
    },
    {
      id: 'reviews',
      heading: translatable('Reviews'),
      paragraphs: [
        translatable(
          'You can review a workshop or car service after a completed booking, and a seller after they confirm your purchase. Reviews must be honest and about your own experience. Do not post insults, personal details or fake reviews.',
        ),
      ],
    },
    {
      id: 'stay-safe',
      heading: translatable('Staying safe when buying'),
      points: [
        translatable('Inspect a car or part in person before paying.'),
        translatable(
          'Never pay a deposit before seeing the item, and be careful of prices that look too good to be true.',
        ),
        translatable(
          'Check the car’s documents (registration card, auction sheet if imported) before buying.',
        ),
        translatable('Report anything suspicious with the “Report this…” button on its page.'),
      ],
    },
    {
      id: 'not-allowed',
      heading: translatable('What is not allowed'),
      points: [
        translatable('Scams, spam, or misleading listings.'),
        translatable(
          'Harassing other users, or using their phone numbers for anything other than the listing or booking.',
        ),
        translatable('Trying to break, overload or get around the security of the site.'),
      ],
      paragraphs: [translatable('We may suspend or close accounts that break these rules.')],
    },
    {
      id: 'liability',
      heading: translatable('Our responsibility'),
      paragraphs: [
        translatable(
          'We work hard to keep the site useful and safe, but we provide it "as is". We are not responsible for the condition of cars or parts, the quality of a workshop’s or vendor’s work, what happens during a rental or at a meet, or any loss from a deal between users, as far as Malaysian law allows.',
        ),
      ],
    },
    {
      id: 'changes',
      heading: translatable('Changes to these terms'),
      paragraphs: [
        translatable(
          'We may update these terms. The date at the top shows the latest version. If you keep using the site after a change, you accept the new terms. These terms follow the laws of Malaysia.',
        ),
      ],
    },
  ],
}
