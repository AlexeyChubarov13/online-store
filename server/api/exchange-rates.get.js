export default defineCachedEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const result = await $fetch(config.exchangeRatesUrl, { timeout: 10000 })

  if (
    result.result !== 'success' || result.base_code !== 'USD'
    || !Number.isFinite(result.rates?.EUR) || result.rates.EUR <= 0
    || !Number.isFinite(result.rates?.RUB) || result.rates.RUB <= 0
  ) {
    throw createError({ statusCode: 502, statusMessage: 'Exchange rates unavailable' })
  }

  return {
    rates: { USD: 1, EUR: result.rates.EUR, RUB: result.rates.RUB },
    updatedAt: result.time_last_update_unix * 1000,
    expiresAt: result.time_next_update_unix * 1000,
  }
}, { maxAge: 3600, swr: false })
