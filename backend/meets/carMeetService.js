import { supabase } from '@backend/supabaseClient'

// Car meets & events, and who is going to them.

// "car_meet_attendees(count)" also fetches how many people are going to each meet.
export const CAR_MEET_COLUMNS =
  'id, user_id, organiser_name, meet_type, title, starts_at, venue, area, state, description, ' +
  'car_meet_attendees(count)'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
export function toCarMeet(row) {
  return {
    id: row.id,
    userId: row.user_id,
    organiserName: row.organiser_name,
    meetType: row.meet_type,
    title: row.title,
    startsAt: row.starts_at,
    venue: row.venue,
    area: row.area,
    state: row.state,
    description: row.description,
    goingCount: row.car_meet_attendees[0]?.count ?? 0,
  }
}

// The fields an organiser can type in (the same list is used for creating and editing).
function toEditableColumns(fields) {
  return {
    organiser_name: fields.organiserName,
    meet_type: fields.meetType,
    title: fields.title,
    starts_at: fields.startsAt,
    venue: fields.venue,
    area: fields.area,
    state: fields.state,
    description: fields.description,
  }
}

// ---------- Reading ----------

// Midnight in the visitor's own time zone: a meet stays listed until the end of its day.
export function startOfToday() {
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  return midnight.toISOString()
}

// Meets from today onwards, soonest first.
export async function fetchUpcomingCarMeets() {
  const { data, error } = await supabase
    .from('car_meets')
    .select(CAR_MEET_COLUMNS)
    .gte('starts_at', startOfToday())
    .order('starts_at')
  if (error) throw error
  return data.map(toCarMeet)
}

export async function fetchCarMeetById(id) {
  const { data, error } = await supabase
    .from('car_meets')
    .select(CAR_MEET_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? toCarMeet(data) : null
}

// The ids of the meets this user said "I'm going" to.
export async function fetchMyCarMeetIds(userId) {
  const { data, error } = await supabase
    .from('car_meet_attendees')
    .select('car_meet_id')
    .eq('user_id', userId)
  if (error) throw error
  return data.map((row) => row.car_meet_id)
}

// ---------- Creating, changing, removing ----------

export async function createCarMeet(fields) {
  const { data, error } = await supabase
    .from('car_meets')
    .insert(toEditableColumns(fields))
    .select('id')
    .single()
  if (error) throw error
  return data.id
}

export async function updateCarMeet(id, fields) {
  const { error } = await supabase.from('car_meets').update(toEditableColumns(fields)).eq('id', id)
  if (error) throw error
}

export async function deleteCarMeet(id) {
  const { error } = await supabase.from('car_meets').delete().eq('id', id)
  if (error) throw error
}

// ---------- Going / not going ----------

export async function joinCarMeet(carMeetId) {
  const { error } = await supabase.from('car_meet_attendees').insert({ car_meet_id: carMeetId })
  if (error) throw error
}

export async function leaveCarMeet(carMeetId, userId) {
  const { error } = await supabase
    .from('car_meet_attendees')
    .delete()
    .eq('car_meet_id', carMeetId)
    .eq('user_id', userId)
  if (error) throw error
}
