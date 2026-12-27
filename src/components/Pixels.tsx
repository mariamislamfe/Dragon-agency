"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Meta + TikTok pixels. The IDs are set in the dashboard and checked on the
 * server; an empty list loads nothing. Scripts load after the page is
 * interactive. PageView fires on every route change, Contact on a contact tap.
 */
type W = Window & {
  fbq?: (...a: unknown[]) => void;
  ttq?: { page: () => void; track: (e: string, p?: object) => void };
};

export function trackContact(channel: string) {
  const w = window as W;
  w.fbq?.("track", "Contact", { content_name: channel });
  w.ttq?.track("Contact", { content_name: channel });
}

export default function Pixels({ meta, tiktok }: { meta: string[]; tiktok: string[] }) {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false; // the init scripts send the first PageView
      return;
    }
    const w = window as W;
    w.fbq?.("track", "PageView");
    w.ttq?.page();
  }, [pathname]);

  return (
    <>
      {meta.length > 0 && (
        <Script id="meta-pixel" strategy="lazyOnload">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
${JSON.stringify(meta)}.forEach(function(id){fbq('init',id)});fbq('track','PageView');`}
        </Script>
      )}
      {tiktok.length > 0 && (
        <Script id="tiktok-pixel" strategy="lazyOnload">
          {`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=r+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
${JSON.stringify(tiktok)}.forEach(function(id){ttq.load(id)});ttq.page();}(window,document,'ttq');`}
        </Script>
      )}
    </>
  );
}
