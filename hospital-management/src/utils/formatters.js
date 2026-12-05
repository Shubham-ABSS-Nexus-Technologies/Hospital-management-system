/**
 * Formats a doctor's name without duplicating an existing "Dr." prefix.
 */
export const formatDoctorName = (name, fallback = 'Unknown') => {
  if (!name) return fallback
  return `Dr. ${String(name).replace(/^Dr\.\s*/i, '')}`
}
