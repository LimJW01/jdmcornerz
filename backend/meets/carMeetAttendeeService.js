import { supabase } from '@backend/supabaseClient'

// Who said "I'm going" to which car meet (the car_meet_attendees table). People only see their own;
// the public number on a meet (going_count) is kept by the database.

// The ids of the meets this user said "I'm going" to.
export async function fetchMyCarMeetIds(userId) {
  const { data, error } = await supabase
    .from('car_meet_attendees')
    .select('car_meet_id')
    .eq('user_id', userId)
  if (error) throw error
  return data.map((row) => row.car_meet_id)
}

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
