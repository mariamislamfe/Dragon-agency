/**
 * Media buying: one campaign, from the money spent to the orders it brought.
 *
 * SAMPLE NUMBERS. Dragon will send real stats from Ads Manager; until then
 * `sample` stays true and the section says so on the page. When the real
 * numbers arrive: replace the values, fill `period` and `source`, set
 * `sample: false`.
 */
export type AdStage = { label: string; value: number; note?: string };

export const ads = {
  sample: true,
  /** e.g. "حملة رمضان ٢٠٢٦، بن اسطنبول" */
  period: "حملة شهر لمطعم",
  /** e.g. "Ads Manager export" */
  source: "",
  /** Egyptian pounds */
  spend: 100_000,
  stages: [
    { label: "مرة ظهر الإعلان", value: 4_800_000, note: "Impressions" },
    { label: "شخص شاف الإعلان", value: 1_600_000, note: "Reach" },
    { label: "رسالة على الصفحة", value: 9_500, note: "Messages" },
    { label: "أوردر", value: 3_800, note: "Orders" },
  ] satisfies AdStage[],
  /** Sales the campaign brought, in pounds (for ROAS) */
  sales: 460_000,
};

export const costPerMessage = ads.spend / ads.stages[2].value;
export const roas = ads.sales / ads.spend;
