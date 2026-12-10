export type JobTitleOption = {
  id: string
  name: string
}

export const JOB_TITLES: JobTitleOption[] = [
  { id: 'acupuncturist', name: 'Acupuncturist' },
  { id: 'aromatherapist', name: 'Aromatherapist' },
  { id: 'audiologist', name: 'Audiologist' },
  { id: 'barber', name: 'Barber' },
  { id: 'master-barber', name: 'Master Barber' },
  { id: 'beauty-therapist', name: 'Beauty Therapist' },
  { id: 'body-piercer', name: 'Body Piercer' },
  { id: 'booking-coordinator', name: 'Booking Coordinator' },
  { id: 'brow-technician', name: 'Brow Technician' },
  { id: 'certified-professional-aesthetician', name: 'Certified Professional Aesthetician' },
  { id: 'chiropractor', name: 'Chiropractor' },
  { id: 'clinic-administrator', name: 'Clinic Administrator' },
  { id: 'clinic-coordinator', name: 'Clinic Coordinator' },
  { id: 'clinic-manager', name: 'Clinic Manager' },
  { id: 'clinic-systems-administrator', name: 'Clinic Systems Administrator' },
  { id: 'counsellor', name: 'Counsellor' },
  { id: 'cosmetic-nurse', name: 'Cosmetic Nurse' },
  { id: 'cosmetologist', name: 'Cosmetologist' },
  { id: 'dermatologist', name: 'Dermatologist' },
  { id: 'dietitian', name: 'Dietitian' },
  { id: 'esthetician', name: 'Esthetician' },
  { id: 'fitness-trainer', name: 'Fitness Trainer' },
  { id: 'fleet-manager', name: 'Fleet Manager' },
  { id: 'front-desk-coordinator', name: 'Front Desk Coordinator' },
  { id: 'hair-colorist', name: 'Hair Colorist' },
  { id: 'hydrotherapist', name: 'Hydrotherapist' },
  { id: 'iv-infusion-specialist', name: 'IV Infusion Specialist' },
  { id: 'lash-technician', name: 'Lash Technician' },
  { id: 'laser-technician', name: 'Laser Technician' },
  { id: 'life-coach', name: 'Life Coach' },
  { id: 'makeup-artist', name: 'Make Up Artist' },
  { id: 'massage-therapist', name: 'Massage Therapist' },
  { id: 'meditation-instructor', name: 'Meditation Instructor' },
  { id: 'medical-aesthetician', name: 'Medical Aesthetician' },
  { id: 'nail-technician', name: 'Nail Technician' },
  { id: 'nutritionist', name: 'Nutritionist' },
  { id: 'occupational-therapist', name: 'Occupational Therapist' },
  { id: 'office-manager', name: 'Office Manager' },
  { id: 'operations-manager', name: 'Operations Manager' },
  { id: 'optometrist', name: 'Optometrist' },
  { id: 'osteopath', name: 'Osteopath' },
  { id: 'patient-coordinator', name: 'Patient Coordinator' },
  { id: 'pilates-instructor', name: 'Pilates Instructor' },
  { id: 'physiotherapist', name: 'Physiotherapist' },
  { id: 'podiatrist', name: 'Podiatrist' },
  { id: 'practice-administrator', name: 'Practice Administrator' },
  { id: 'practice-manager', name: 'Practice Manager' },
  { id: 'practice-software-administrator', name: 'Practice Software Administrator' },
  { id: 'professional-driver', name: 'Professional Driver' },
  { id: 'psychologist', name: 'Psychologist' },
  { id: 'receptionist', name: 'Receptionist' },
  { id: 'reflexologist', name: 'Reflexologist' },
  { id: 'registered-nurse', name: 'Registered Nurse' },
  { id: 'salon-assistant', name: 'Salon Assistant' },
  { id: 'salon-manager', name: 'Salon Manager' },
  { id: 'scalp-specialist', name: 'Scalp Specialist' },
  { id: 'scheduling-coordinator', name: 'Scheduling Coordinator' },
  { id: 'service-provider', name: 'Service Provider' },
  { id: 'skincare-specialist', name: 'Skincare Specialist' },
  { id: 'spa-manager', name: 'Spa Manager' },
  { id: 'spa-receptionist', name: 'Spa Receptionist' },
  { id: 'speech-therapist', name: 'Speech Therapist' },
  { id: 'stylist', name: 'Hair Stylist' },
  { id: 'tanning-consultant', name: 'Tanning Consultant' },
  { id: 'tattoo-artist', name: 'Tattoo Artist' },
  { id: 'tour-coordinator', name: 'Tour Coordinator' },
  { id: 'tour-guide', name: 'Tour Guide' },
  { id: 'wellness-coach', name: 'Wellness Coach' },
  { id: 'wellness-consultant', name: 'Wellness Consultant' },
  { id: 'yoga-instructor', name: 'Yoga Instructor' },
  { id: 'other', name: 'Other' },
]

export const JOB_TITLE_OTHER_ID = 'other'

export const PRESET_JOB_TITLES: JobTitleOption[] = JOB_TITLES.filter(
  (job) => job.id !== JOB_TITLE_OTHER_ID
)

export function isPresetJobTitleId(value: string | null | undefined): boolean {
  if (!value) {
    return false
  }
  return PRESET_JOB_TITLES.some((job) => job.id === value)
}

export function jobTitleName(id: string): string {
  return JOB_TITLES.find((job) => job.id === id)?.name || id
}

const JOB_TITLE_ALIASES: Record<string, string> = {
  'colorist': 'hair-colorist',
  'assistant': 'salon-assistant',
  'senior barber': 'barber',
  'manicurist': 'nail-technician',
  'licensed massage therapist': 'massage-therapist',
  'registered massage therapist': 'massage-therapist',
  'spa therapist': 'massage-therapist',
  'lash artist': 'lash-technician',
  'makeup artist': 'makeup-artist',
  'aesthetic nurse': 'cosmetic-nurse',
  'apprentice artist': 'tattoo-artist',
  'professional piercer': 'body-piercer',
  'body modification specialist': 'body-piercer',
  'threading specialist': 'brow-technician',
  'brow artist': 'brow-technician',
  'front desk': 'receptionist',
  'front-desk': 'receptionist',
  'clinic admin': 'clinic-administrator',
  'practice admin': 'practice-administrator',
  'software admin': 'practice-software-administrator',
  'systems admin': 'clinic-systems-administrator',
  'system administrator': 'clinic-systems-administrator',
}

function slugify(word: string): string {
  return word
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

export function resolveJobTitleId(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  const trimmed = value.trim()
  const normalized = trimmed.toLowerCase()

  const directIdMatch = JOB_TITLES.find((job) => job.id === normalized)
  if (directIdMatch) {
    return directIdMatch.id
  }

  const nameMatch = JOB_TITLES.find((job) => job.name.toLowerCase() === normalized)
  if (nameMatch) {
    return nameMatch.id
  }

  const aliasId = JOB_TITLE_ALIASES[normalized]
  if (aliasId) {
    return aliasId
  }

  const slugified = slugify(trimmed)
  const slugIdMatch = JOB_TITLES.find(
    (job) => job.id === slugified || slugify(job.name) === slugified
  )
  if (slugIdMatch) {
    return slugIdMatch.id
  }

  return slugified || null
}

export function isCustomJobTitle(value: string | null | undefined): boolean {
  if (!value?.trim()) return false
  const id = resolveJobTitleId(value)
  return !(id && isPresetJobTitleId(id))
}

export function getJobTitleDisplayName(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  const trimmed = value.trim()
  if (!trimmed) {
    return null
  }

  const id = resolveJobTitleId(trimmed)
  if (id === JOB_TITLE_OTHER_ID) {
    return trimmed === JOB_TITLE_OTHER_ID || trimmed.toLowerCase() === 'other' ? null : trimmed
  }

  const match = PRESET_JOB_TITLES.find((job) => job.id === id)
  if (match) {
    return match.name
  }

  return trimmed
}
