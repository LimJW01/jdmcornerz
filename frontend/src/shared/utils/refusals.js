import { refusalMessage } from '@backend/shared/refusals'
import { translatable, translateSentence } from '@/shared/composables/useLanguage'

// Every "no" the database can give (raise exception in database/migrations/), as a full sentence.
const REFUSALS = [
  translatable('Only the workshop can change the workshop note.'),
  translatable('This booking change is not allowed.'),
  translatable('You can only review a workshop after a completed booking.'),
  translatable('You cannot review your own workshop.'),
  translatable('Only an admin can approve applications.'),
  translatable('This application is not waiting for a decision.'),
  translatable('Only an admin can reject applications.'),
  translatable('You need to be logged in to delete your account.'),
  translatable('This service is no longer available.'),
  translatable('Please choose a time from now on.'),
  translatable('Please say where the car is, so the tow truck can find it.'),
  translatable('Please choose a time at least one hour from now.'),
  translatable('Please name your insurer for an insurance claim.'),
  translatable("Only the vendor can write the vendor's note."),
  translatable('This appointment change is not allowed.'),
  translatable('That time was just taken. Please pick another slot.'),
  translatable('Choose the part or car you bought.'),
  translatable('This listing has no seller to rate.'),
  translatable('You cannot buy your own listing.'),
  translatable('This listing is already sold.'),
  translatable('This purchase has already been answered.'),
  translatable('You can only review a service after a completed appointment.'),
  translatable('You can rate a seller once they confirm your purchase.'),
  translatable('You cannot review yourself.'),
  translatable('A listing can only show photos its owner uploaded.'),
  translatable('That time has already passed. Please pick a later one.'),
  translatable('You can have up to 20 part alerts. Remove one to add another.'),
  translatable('A workshop needs a photo of its shopfront.'),
  translatable('A workshop can only show photos its manager uploaded.'),
  translatable('You need to be logged in to join a workshop.'),
  translatable(
    'This account runs a business, so it cannot join as a worker. Use a personal account.',
  ),
  translatable('You already work at a workshop. Leave it on your dashboard first.'),
  translatable('This invite has expired or was already used. Ask the workshop for a new one.'),
  translatable('You can ask for quotes 5 times a day. Please try again tomorrow.'),
  translatable('The customer has already booked or closed this request.'),
  translatable('This request has expired.'),
  translatable('You cannot quote for your own request.'),
  translatable('You have already booked or closed this quote request.'),
  translatable('The workshop has taken this quote back. Please choose another one.'),
  translatable(
    'The workshop has just changed its price to RM {price}. Please open the quote again.',
  ),
  translatable('You can have up to 20 wanted cars. Remove one to add another.'),
  translatable('Only the workshop can complete this booking.'),
  translatable('Only a confirmed booking can be completed.'),
  translatable('You can only add photos you uploaded.'),
  translatable('There is no Car Passport of yours on this listing.'),
  translatable('Confirm who bought the car first.'),
]

// Why the database refused a request, in the visitor's language, or '' for any other error
// (see backend/shared/refusals.js).
export function refusalText(err) {
  return translateSentence(refusalMessage(err), REFUSALS)
}
