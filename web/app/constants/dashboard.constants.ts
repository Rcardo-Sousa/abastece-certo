export const DASHBOARD_PERIODS = [
  { value: 30, label: '30 dias' },
  { value: 90, label: '3 meses' },
  { value: 180, label: '6 meses' },
]

export const DASHBOARD_DEFAULT_DAYS = 90

export const DASHBOARD_CITIES: Array<{ value: CityEnum | undefined; label: string }> = [
  { value: undefined, label: 'Cuiabá e VG' },
  { value: CityEnum.CUIABA, label: 'Cuiabá' },
  { value: CityEnum.VARZEA_GRANDE, label: 'Várzea Grande' },
]

/** Semana com menos postos que isso tem amostra pequena demais para indicar tendência. */
export const DASHBOARD_MIN_SAMPLE = 5

export const DASHBOARD_SORT_COLUMNS = [
  { value: DashboardSortEnum.NAME, label: 'Posto' },
  { value: DashboardSortEnum.PRICE, label: 'Preço' },
  { value: DashboardSortEnum.DATE, label: 'Coleta' },
]
