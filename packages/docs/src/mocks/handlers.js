import addresses from "./data/addresses"
import adjustments from "./data/adjustments"
import bundles from "./data/bundles"
import customerGroups from "./data/customer_groups"
import customers from "./data/customers"
import eventStores from "./data/event_stores"
import imports from "./data/imports"
import lineItems from "./data/line_items"
import markets from "./data/markets"
import metrics from "./data/metrics"
import orders from "./data/orders"
import relationships from "./data/relationships"
import shippingMethods from "./data/shipping_methods"
import sku_lists from "./data/sku_lists"
import skus from "./data/skus"
import tags from "./data/tags"

/** @type {import('msw').RequestHandler[]} */
export const handlers = [
  ...addresses,
  ...adjustments,
  ...bundles,
  ...customerGroups,
  ...customers,
  ...eventStores,
  ...imports,
  ...lineItems,
  ...markets,
  ...metrics,
  ...orders,
  ...shippingMethods,
  ...skus,
  ...sku_lists,
  ...tags,
  // Last: it matches any order relationship, see the file.
  ...relationships,
]
