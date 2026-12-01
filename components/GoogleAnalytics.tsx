import Script from "next/script";

// GTM container IDs look like "GTM-XXXXXXX". Anything else is ignored so a
// malformed env value can never inject markup into the inline script below.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const VALID_GTM_ID = GTM_ID && /^GTM-[A-Z0-9]{4,12}$/.test(GTM_ID) ? GTM_ID : null;

/**
 * Loads the Google Tag Manager container (which carries the GA4 tag) when
 * NEXT_PUBLIC_GTM_ID is set at build time; renders nothing otherwise (local
 * dev, staging). Client-side route changes are counted by GA4's enhanced
 * measurement ("page changes based on browser history events").
 */
export default function GoogleAnalytics() {
  if (!VALID_GTM_ID) return null;
  return (
    <>
      <Script id="gtm-init" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${VALID_GTM_ID}');`}
      </Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${VALID_GTM_ID}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
    </>
  );
}
