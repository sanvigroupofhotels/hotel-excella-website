import { redirect } from "next/navigation"

const PMS_ORDER_FOOD_BASE = "https://guest.hotelexcella.in/order-food"

type SearchParamsInput = Record<string, string | string[] | undefined>

export default async function OrderFoodRedirectPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParamsInput> | SearchParamsInput
}) {
  const resolved = (await searchParams) ?? {}
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(resolved)) {
    if (Array.isArray(value)) {
      for (const v of value) {
        if (typeof v === "string" && v.trim()) params.append(key, v)
      }
    } else if (typeof value === "string" && value.trim()) {
      params.set(key, value)
    }
  }

  if (!params.get("property")) {
    params.set("property", "hotel-excella")
  }

  redirect(`${PMS_ORDER_FOOD_BASE}?${params.toString()}`)
}
