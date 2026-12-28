// @ts-check

import { HttpResponse, http } from "msw"

/** @type {Array<[string, string, number, number]>} resource_type, status, inputs_size, errors_count */
const rows = [
  ["skus", "in_progress", 1250, 0],
  ["prices", "pending", 340, 0],
  ["customers", "completed", 8421, 0],
  ["orders", "completed", 96, 4],
  ["stock_items", "interrupted", 2000, 0],
  ["tags", "completed", 12, 0],
  ["addresses", "completed", 530, 0],
  ["sku_lists", "completed", 3, 1],
]

const mockedImports = rows.map(
  ([resourceType, status, inputsSize, errorsCount], idx) => {
    const createdAt = new Date(
      Date.UTC(2026, 11, 20 - idx, 9, 30),
    ).toISOString()
    return {
      id: `import-${idx}`,
      type: "imports",
      attributes: {
        resource_type: resourceType,
        format: "csv",
        status,
        inputs_size: inputsSize,
        processed_count: status === "pending" ? 0 : inputsSize - errorsCount,
        errors_count: errorsCount,
        errors_log: errorsCount > 0 ? { row_1: ["is invalid"] } : null,
        attachment_url: "https://example.com/import.csv",
        created_at: createdAt,
        updated_at: createdAt,
      },
      meta: { mode: "test", organization_id: "WXlEOFrjnr" },
    }
  },
)

const importList = http.get(
  `https://mock.localhost/api/:version/imports`,
  ({ request }) => {
    const url = new URL(request.url)
    const statuses = url.searchParams.get("filter[q][status_in]")?.split(",")
    const search =
      url.searchParams.get("filter[q][resource_type_cont]")?.toLowerCase() ?? ""
    const data = mockedImports.filter(
      (item) =>
        (statuses == null || statuses.includes(item.attributes.status)) &&
        item.attributes.resource_type.includes(search),
    )
    return HttpResponse.json({
      data,
      meta: { record_count: data.length, page_count: 1 },
    })
  },
)

export default [importList]
