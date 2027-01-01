import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { ReactNode } from "react";

const BASE = "/poppattern-app";

const BOOT_CSS = `
html,body{background:#fff}
html.pp-splash-seen,html.pp-splash-seen body{background:#FFFFFF;color:#0F172A}
html.pp-theme-dark.pp-splash-seen,html.pp-theme-dark.pp-splash-seen body{background:#0F172A;color:#FFFFFF}
#pp-boot-splash{position:fixed;inset:0;z-index:99999;background:#fff;display:flex;align-items:center;justify-content:center}
html.pp-splash-seen #pp-boot-splash{display:none}
#pp-boot-splash img{width:100%;height:100%;object-fit:contain}
#pp-boot-splash .final{display:none}
@media (prefers-reduced-motion:reduce){
  #pp-boot-splash .gif{display:none}
  #pp-boot-splash .final{display:block}
}
`;

const BOOT_JS = `
(function(){
  var SEEN="poppattern-splash-seen";
  var started=Date.now();
  var skipped=false;
  var reduce=false;
  try{reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){}
  var minMs=reduce?800:3000;
  function seen(){
    try{return sessionStorage.getItem(SEEN)==="1";}catch(e){return false;}
  }
  function markSeen(){
    try{sessionStorage.setItem(SEEN,"1");}catch(e){}
  }
  function hide(){
    var el=document.getElementById("pp-boot-splash");
    if(el) el.remove();
    document.documentElement.classList.add("pp-splash-seen");
    applyTheme();
  }
  window.__ppHideBootSplash=hide;
  function applyTheme(){
    var pref="system";
    try{pref=localStorage.getItem("poppattern.appearance")||"system";}catch(e){}
    var dark=false;
    try{
      if(pref==="dark") dark=true;
      else if(pref!=="light" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) dark=true;
    }catch(e){}
    document.documentElement.classList.toggle("pp-theme-dark", dark);
    document.documentElement.classList.toggle("pp-theme-light", !dark);
    document.documentElement.style.colorScheme=dark?"dark":"light";
  }
  applyTheme();
  if(seen()){
    document.documentElement.classList.add("pp-splash-seen");
    applyTheme();
  }
  function finish(){
    if(!window.__ppAppReady) return;
    if(!skipped && Date.now()-started<minMs) return;
    markSeen();
    hide();
  }
  window.__ppMarkAppReady=function(){
    window.__ppAppReady=true;
    finish();
  };
  function arm(){
    var el=document.getElementById("pp-boot-splash");
    if(!el || seen()) return;
    el.addEventListener("click", function(){
      skipped=true;
      finish();
    });
    window.addEventListener("keydown", function(event){
      if(event.key!=="Escape") return;
      skipped=true;
      finish();
    });
    setTimeout(function(){ skipped=true; finish(); }, minMs);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();
`;

export default function Root({ children }: { children: ReactNode }) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>poppattern — Know the place before you make the move.</title>
        <meta
          name="description"
          content="Free community information about U.S. places for Black communities and people relocating. People. Data. A Bigger Picture."
        />
        <meta property="og:title" content="poppattern" />
        <meta property="og:image" content="https://devdrhow.github.io/poppattern-app/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="preload" href={`${BASE}/poppattern-splash.gif`} as="image" />
        <link rel="preload" href={`${BASE}/splash-final.png`} as="image" />
        <style dangerouslySetInnerHTML={{ __html: BOOT_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_JS }} />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        <div id="pp-boot-splash" aria-label="poppattern splash">
          <img className="gif" src={`${BASE}/poppattern-splash.gif`} alt="" />
          <img className="final" src={`${BASE}/splash-final.png`} alt="" />
        </div>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
