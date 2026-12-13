const publishedServices = ["acupuncture", "chinese-medical-massage-tui-na", "cupping", "moxibustion", "chinese-herbal-medicine", "gua-sha", "qi-gong", "wellness-coaching"] as const
export type PublishedService = (typeof publishedServices)[number]

export function serviceDetailHref(id: string) {
  const path = `/services/${id}/`
  return publishedServices.some((service) => service === id) ? path : `https://newcitywellness.com${path}`
}
