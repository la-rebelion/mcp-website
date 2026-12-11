export const marketing = {
  prefix: "mcp",
  ga4Id: "G-JJJXXEZWK9",
  gtmId: "GTM-W2QSRMJN",
  redditPixelId: "a2_k4q90xjzypmb",
  hubspotPortalId: "21339207",
  consentVersion: 1,
};

export const consentStorageKey = `${marketing.prefix}-consent`;

export function marketingHeadTags(isDevelopment: boolean) {
  const tags: {
    tagName: string;
    attributes: Record<string, string>;
    innerHTML?: string;
  }[] = [
    {
      tagName: "script",
      attributes: {},
      innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});try{var c=JSON.parse(localStorage.getItem('${consentStorageKey}'));if(c&&c.version===${marketing.consentVersion}&&typeof c.analytics==='boolean'&&typeof c.marketing==='boolean'&&typeof c.timestamp==='string'){var m=c.marketing&&navigator.globalPrivacyControl!==true?'granted':'denied';gtag('consent','update',{analytics_storage:c.analytics?'granted':'denied',ad_storage:m,ad_user_data:m,ad_personalization:m})}}catch(e){console.warn('Unable to read cookie preferences',e)}`,
    },
  ];

  if (!isDevelopment) {
    tags.push(
      {
        tagName: "script",
        attributes: {
          async: "true",
          src: `https://www.googletagmanager.com/gtag/js?id=${marketing.ga4Id}`,
        },
      },
      {
        tagName: "script",
        attributes: {},
        innerHTML: `gtag('js',new Date());gtag('config','${marketing.ga4Id}');`,
      },
      {
        tagName: "script",
        attributes: {},
        innerHTML: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${marketing.gtmId}');`,
      },
    );
  }
  tags.push({
    tagName: "script",
    attributes: {
      async: "true",
      defer: "true",
      type: "text/javascript",
      id: "hs-script-loader",
      src: `https://js.hs-scripts.com/${marketing.hubspotPortalId}.js`,
    },
  });
  return tags;
}
