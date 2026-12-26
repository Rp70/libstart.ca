export const REPO = 'https://github.com/Rp70/libstart.ca';

export function reportUrl(subject = '', page = ''): string {
  const params = new URLSearchParams({
    title: subject ? `Wrong information: ${subject}` : 'Wrong information',
    body: `Page: ${page}\n\nWhat is wrong:\n\nCorrect information and the official page that shows it:\n`,
  });
  return `${REPO}/issues/new?${params}`;
}

/** Official pages for places our open data does not cover. */
export const OFFICIAL_PAGES: Record<string, string> = {
  NB: 'https://www.gnb.ca/en/topic/education-training/public-libraries/libraries-by-community.html',
  NT: 'https://gnwt.ca/arts-culture-and-languages/museums-archives-and-libraries/nwt-public-libraries',
  NU: 'https://www.publiclibraries.nu.ca/',
  PE: 'https://www.princeedwardisland.ca/en/topic/libraries-and-archives',
  YT: 'https://yukonlibraries.ca/',
};
