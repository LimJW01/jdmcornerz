import { supabase } from '@backend/supabaseClient'
import { SERVICE_VENDOR_COLUMNS, toServiceVendor } from '@backend/carServices/serviceVendorService'

// Appointments with service vendors (the service_appointments table). The database copies the
// price, checks the time, and refuses changes that are not allowed (see the create_car_services
// migration). Admins answer for vendors that have no manager of their own.

// "service_vendors(...)" also fetches the vendor each appointment is with.
const APPOINTMENT_COLUMNS =
  'id, service_vendor_id, user_id, customer_name, contact_phone, car_name, plate_number, ' +
  'appointment_at, location, note, quoted_price, payment_method, insurer, status, vendor_note, ' +
  'created_at, ' +
  `service_vendors(${SERVICE_VENDOR_COLUMNS})`

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toServiceAppointment(row) {
  return {
    id: row.id,
    vendorId: row.service_vendor_id,
    vendor: row.service_vendors ? toServiceVendor(row.service_vendors) : null,
    userId: row.user_id,
    customerName: row.customer_name,
    contactPhone: row.contact_phone,
    carName: row.car_name,
    plateNumber: row.plate_number,
    appointmentAt: row.appointment_at,
    location: row.location,
    note: row.note,
    quotedPrice: row.quoted_price,
    paymentMethod: row.payment_method,
    insurer: row.insurer,
    status: row.status,
    vendorNote: row.vendor_note,
    createdAt: row.created_at,
  }
}

// ---------- Reading ----------

// The appointments the user made, soonest first.
export async function fetchMyServiceAppointments(userId) {
  const { data, error } = await supabase
    .from('service_appointments')
    .select(APPOINTMENT_COLUMNS)
    .eq('user_id', userId)
    .order('appointment_at', { ascending: true })
  if (error) throw error
  return data.map(toServiceAppointment)
}

// The appointments with one vendor, soonest first (only its manager and admins can read them).
export async function fetchVendorAppointments(vendorId) {
  const { data, error } = await supabase
    .from('service_appointments')
    .select(APPOINTMENT_COLUMNS)
    .eq('service_vendor_id', vendorId)
    .order('appointment_at', { ascending: true })
  if (error) throw error
  return data.map(toServiceAppointment)
}

// For the Admin page: the open appointments with vendors that have no manager of their own, which
// admins answer for, soonest first.
export async function fetchUnmanagedAppointments() {
  const { data, error } = await supabase
    .from('service_appointments')
    .select(APPOINTMENT_COLUMNS)
    .in('status', ['pending', 'confirmed'])
    .order('appointment_at', { ascending: true })
  if (error) throw error
  return data.map(toServiceAppointment).filter((appointment) => !appointment.vendor?.managerId)
}

// ---------- Creating and changing ----------

export async function createServiceAppointment(fields) {
  const { error } = await supabase.from('service_appointments').insert({
    service_vendor_id: fields.vendorId,
    customer_name: fields.customerName,
    contact_phone: fields.contactPhone,
    car_name: fields.carName,
    plate_number: fields.plateNumber,
    appointment_at: fields.appointmentAt,
    location: fields.location,
    payment_method: fields.paymentMethod,
    insurer: fields.insurer,
    note: fields.note,
  })
  if (error) throw error
}

async function updateServiceAppointment(id, changes) {
  const { data, error } = await supabase
    .from('service_appointments')
    .update(changes)
    .eq('id', id)
    .select(APPOINTMENT_COLUMNS)
    .single()
  if (error) throw error
  return toServiceAppointment(data)
}

// Vendor (or admin) decisions, with an optional message to the customer.
export const confirmServiceAppointment = (id, note) =>
  updateServiceAppointment(id, { status: 'confirmed', vendor_note: note })

export const declineServiceAppointment = (id, note) =>
  updateServiceAppointment(id, { status: 'declined', vendor_note: note })

export const completeServiceAppointment = (id) =>
  updateServiceAppointment(id, { status: 'completed' })

// Customer: cancel before the appointment.
export const cancelServiceAppointment = (id) =>
  updateServiceAppointment(id, { status: 'cancelled' })
