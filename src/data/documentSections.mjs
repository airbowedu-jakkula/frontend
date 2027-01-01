export const indiaUrl = "https://in.usembassy.gov/visas/";
export const reminder = "For in-person appointments in India, prepare one set per applicant. Check your appointment letter for additional requirements, especially for children or interview waiver submissions.";
export function sections(item) {
  return [
    ["1. Biometrics at the Visa Application Centre (VAC)", [
      "Current valid passport in original.",
      "Printed appointment confirmation showing the VAC date and location.",
      "Printed DS-160 confirmation page with the barcode used to book the appointment.",
      "If you corrected your DS-160 after booking, bring both the original and corrected confirmation pages."
    ]],
    ["2. Consular interview", [
      "Bring your passport and DS-160 confirmation again, plus the printed interview appointment confirmation.",
      "Visa application fee receipt if payment was required before the interview.",
      ...item.interview
    ]],
    ["Supporting documents if relevant or requested", item.support]
  ];
}
