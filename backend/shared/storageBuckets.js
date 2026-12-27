// The storage buckets (folders in Supabase Storage) that photos of listings and workshops are kept in.
// Created by migrations in database/migrations/ (car listings, part listings, workshop photos, Car Passport).
export const PHOTO_BUCKETS = {
  cars: 'car-photos',
  parts: 'part-photos',
  workshops: 'workshop-photos',
  passports: 'passport-photos',
}
