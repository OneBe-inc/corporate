// GA4 measures page views and foreground engagement automatically.
(() => {
  if (location.hostname !== 'onebe-create.com' || location.protocol !== 'https:') return;
  const measurementId = 'G-21K44SV7K0';
  // Only fixed inbound placements. Never forward raw campaign or customer data.
  const placement = (() => {
    const params = new URL(location.href).searchParams;
    const codes = params.getAll('ob_src');
    const posts = new Map([
      ['0105_ontsugi', '/works/ontsugi/'], ['0108_card', '/services/business-card/'],
      ['0112_logo', '/contact/'], ['0115_startup', '/services/'],
      ['0119_soyokaze', '/works/soyokaze/'], ['0122_brochure', '/services/'],
      ['0126_print', '/contact/'], ['0129_web', '/contact/']
    ]);
    const content = params.get('utm_content');
    const only = (k, v) => params.getAll(k).length === 1 && params.get(k) === v;
    if (!codes.length && !params.has('gclid') && !params.has('dclid') &&
        only('utm_source', 'google') && only('utm_medium', 'organic') &&
        only('utm_campaign', 'gbp_202701') && only('utm_content', content) &&
        posts.get(content) === location.pathname) {
      return { campaign_source: 'google', campaign_medium: 'organic',
        campaign_name: 'gbp_202701', campaign_content: content };
    }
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
    const serviceMap={'ロゴ制作':'logo','名刺制作':'business_card','チラシ・ポスター制作':'flyer','ブランドの方向性':'brand_direction','ロゴ・印刷物などの制作':'graphic','Webサイト制作':'web','創業パッケージ':'startup','定額Webサービス':'monthly','OneBeレター':'letter','パンフレット・会社案内制作':'brochure','看板・広告デザイン':'sign','店舗・ブランド表現の監修':'direction','デザイン顧問':'advisory','SNS運用':'sns','LINE公式アカウント構築':'line','写真撮影':'photo','動画制作':'video','複数の制作・サービスをまとめて相談':'multiple','まだ決まっていない':'undecided','その他':'other'};
    window.gtag('event','contact_click',{service_type:Object.hasOwn(serviceMap,target.searchParams.get('topic'))?serviceMap[target.searchParams.get('topic')]:'other',source_path:location.pathname,transport_type:'beacon'});
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.appendChild(script);
})();
