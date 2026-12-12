export const AREA_ENUM = ['DAPU', 'PENGHU', 'HUSHAN'] as const

export const AREA_MAP: Record<(typeof AREA_ENUM)[number], string> = {
  DAPU: '达埔',
  PENGHU: '蓬壶',
  HUSHAN: '岵山',
}

export const AREA_OPTIONS = AREA_ENUM.map((value) => ({
  label: AREA_MAP[value],
  value,
}))

export const AREA_COLOR_MAP: Record<(typeof AREA_ENUM)[number], string> = {
  DAPU: 'orange',
  PENGHU: 'cyan',
  HUSHAN: 'green',
}
