// Arabic is typed with many small spelling differences. Search treats these as equal:
// alef forms, taa marbuta and haa, alef maqsura and yaa, Arabic and Latin digits.
// Characters past the end of searchTo (tatweel and vowel marks) are removed.
export const searchFrom = "أإآٱةى٠١٢٣٤٥٦٧٨٩ـ\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652";
export const searchTo = "ااااهي0123456789";

/** Does the same as PostgreSQL's translate(lower(text), searchFrom, searchTo). */
export function normalizeSearch(input: string): string {
  return [...input.toLowerCase()]
    .map((char) => {
      const index = searchFrom.indexOf(char);
      return index === -1 ? char : (searchTo[index] ?? "");
    })
    .join("");
}
