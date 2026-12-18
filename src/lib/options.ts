export const projectCategories = [
  { label: 'Oil & Gas', value: 'oil-gas' },
  { label: 'Power Generation', value: 'power-generation' },
  { label: 'Transmission Pipelines', value: 'transmission-pipelines' },
  { label: 'Refineries', value: 'refineries' },
  { label: 'Mechanical Construction', value: 'mechanical-construction' },
  { label: 'Workshop Fabrication', value: 'workshop-fabrication' },
  { label: 'Steel Structures', value: 'steel-structures' },
  { label: 'Mechanical Equipment Installation', value: 'equipment-installation' },
] as const

export const photoActivities = [
  { label: 'Workshop fabrication', value: 'fabrication' },
  { label: 'Piping installation', value: 'installation' },
  { label: 'Welding', value: 'welding' },
  { label: 'Hydrostatic testing', value: 'hydrotest' },
  { label: 'Steel structures', value: 'steel' },
  { label: 'Equipment installation', value: 'equipment' },
  { label: 'Pipeline construction', value: 'pipeline' },
  { label: 'Team and site', value: 'team' },
  { label: 'Other', value: 'other' },
] as const

export const certificateCategories = [
  { label: 'Professional certifications', value: 'professional' },
  { label: 'Welding & inspection', value: 'welding-inspection' },
  { label: 'HSE', value: 'hse' },
  { label: 'Project management', value: 'project-management' },
  { label: 'Technical training', value: 'technical' },
  { label: 'Software training', value: 'software' },
  { label: 'Other professional development', value: 'other' },
] as const

export const videoCategories = [
  { label: 'Site activities', value: 'site' },
  { label: 'Welding', value: 'welding' },
  { label: 'Hydrostatic testing', value: 'hydrotest' },
  { label: 'Fabrication', value: 'fabrication' },
  { label: 'Technical explainers', value: 'explainer' },
  { label: 'Other', value: 'other' },
] as const

export const countries = [
  { label: 'Saudi Arabia', value: 'saudi-arabia' },
  { label: 'Egypt', value: 'egypt' },
  { label: 'Iraq', value: 'iraq' },
  { label: 'Other', value: 'other' },
] as const

export const profilePlatforms = [
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'GulfTalent', value: 'gulftalent' },
  { label: 'Bayt.com', value: 'bayt' },
  { label: 'Indeed', value: 'indeed' },
  { label: 'Naukrigulf', value: 'naukrigulf' },
  { label: 'Glassdoor', value: 'glassdoor' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'Other', value: 'other' },
] as const

export const labelOf = (list: ReadonlyArray<{ label: string; value: string }>, value?: string | null) =>
  list.find((o) => o.value === value)?.label ?? value ?? ''
