import { stationMapRoute } from '~/pages/station/station-map/station-map.route'
import { stationDetailRoute } from '~/pages/station/station-detail/station-detail.route'
import { stationPriceReportRoute } from '~/pages/station/station-price-report/station-price-report.route'
import { stationRateRoute } from '~/pages/station/station-rate/station-rate.route'

/** Mapa e as rotas-modal do posto (abrem por cima do mapa). */
export const stationRoute = [stationMapRoute, stationDetailRoute, stationPriceReportRoute, stationRateRoute]
