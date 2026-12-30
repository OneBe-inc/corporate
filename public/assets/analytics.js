// GA4 measures page views and foreground engagement automatically.
(() => {
  if (location.hostname !== 'onebe-create.com' || location.protocol !== 'https:') return;
  const measurementId = 'G-21K44SV7K0';
  // Only fixed inbound placements. Never forward raw campaign or customer data.
  const placement = (() => {
    const params = new URL(location.href).searchParams;
    const codes = params.getAll('ob_src');
    if (codes.length !== 1 || ['gclid', 'dclid', 'utm_source', 'utm_medium', 'utm_campaign'].some(key => params.has(key))) return {};
    const known = new Map([
      ['threads_profile', ['threads', 'social']],
      ['instagram_profile', ['instagram', 'social']],
      ['gbp_profile', ['google', 'organic']],
      ['gbp_post', ['google', 'organic']]
    ]);
    const pair = known.get(codes[0]);
    if (!pair) return {};
    return { campaign_source: pair[0], campaign_medium: pair[1], campaign_name: 'onebe_' + codes[0] };
  })();
  const withoutParameters = value => {
    try { const parsed = new URL(value); return parsed.origin + parsed.pathname; }
    catch { return ''; }
  };
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    ...placement,
    page_location: location.origin + location.pathname,
    page_referrer: withoutParameters(document.referrer),
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  document.addEventListener?.('click', event => {
    const anchor=event.target.closest?.('a[href]');
    if(!anchor)return;
    let target;try{target=new URL(anchor.href,location.href);}catch{return;}
    if(target.origin!==location.origin||target.pathname!=='/contact/'||location.pathname==='/contact/')return;
    const serviceMap={'ロゴ制作':'logo','名刺制作':'business_card','チラシ・ポスター制作':'flyer'};
    window.gtag('event','contact_click',{service_type:serviceMap[target.searchParams.get('topic')]||'other',source_path:location.pathname,transport_type:'beacon'});
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.appendChild(script);
})();
