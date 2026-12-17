// === SAFE'space — Shared v20 (day + night + touch + feedback modal + ambient audio) ===
(function () {
  const CSS = `
  :root{--sage:#7CA36B;--lavender:#AE93CB;--cream:#F2EBDC;--blush:#DA9C9C;--gold:#C79A58}

  html{
    background:#EFE4D0;
    background-image:
      radial-gradient(ellipse 150% 100% at 12% -12%, rgba(124,163,107,.55) 0%, transparent 52%),
      radial-gradient(ellipse 130% 110% at 102% 108%, rgba(174,147,203,.58) 0%, transparent 55%),
      radial-gradient(ellipse 140% 100% at -12% 108%, rgba(218,156,156,.42) 0%, transparent 55%),
      radial-gradient(ellipse 110% 80% at 50% 48%, rgba(245,238,222,.35) 0%, transparent 68%);
    background-attachment:fixed;min-height:100%;
  }
  body{
    background:transparent;isolation:isolate;padding-bottom:130px;
    opacity:0;animation:ssBodyIn .18s ease-out .02s forwards;will-change:opacity;
    -webkit-tap-highlight-color:transparent;
  }
  @keyframes ssBodyIn{to{opacity:1}}
  body.ss-exit{animation:none!important;opacity:0!important;transition:opacity .10s ease!important;pointer-events:none}

  @keyframes ssLava1{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(4vw,-4vw) scale(1.08)}66%{transform:translate(-2vw,3vw) scale(.96)}}
  @keyframes ssLava2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-5vw,-3vw) scale(1.06)}}
  @keyframes ssLava3{0%,100%{transform:translate(-50%,0) scale(1)}50%{transform:translate(-48%,-8%) scale(1.1)}}
  @keyframes ssBloom{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-12px,12px) scale(1.08)}}
  @keyframes ssTwinkle{0%,100%{transform:rotate(0)}50%{transform:rotate(12deg)}}
  @keyframes ssShineSweep{0%{transform:translateX(-120%) skewX(-20deg)}35%{transform:translateX(220%) skewX(-20deg)}100%{transform:translateX(220%) skewX(-20deg)}}
  @keyframes ssShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}

  .ss-lava{position:fixed;inset:0;z-index:-2;overflow:hidden;pointer-events:none}
  .ss-lava-blob{position:absolute;border-radius:50%;filter:blur(110px);will-change:transform;opacity:.42}
  .ss-lava-1{width:85vw;height:85vw;top:-32%;left:-28%;background:radial-gradient(circle,rgba(124,163,107,.95) 0%,transparent 62%);animation:ssLava1 32s ease-in-out infinite}
  .ss-lava-2{width:75vw;height:75vw;bottom:-27%;right:-24%;background:radial-gradient(circle,rgba(174,147,203,.92) 0%,transparent 62%);animation:ssLava2 38s ease-in-out infinite}
  .ss-lava-3{width:70vw;height:70vw;top:30%;left:50%;background:radial-gradient(circle,rgba(218,156,156,.82) 0%,transparent 62%);animation:ssLava3 42s ease-in-out infinite;opacity:.32}
  .ss-lava-4{width:55vw;height:55vw;top:6%;right:6%;background:radial-gradient(circle,rgba(199,154,88,.72) 0%,transparent 62%);animation:ssLava1 44s ease-in-out infinite reverse;opacity:.24}

  .ss-cursor-lava{position:fixed;top:0;left:0;border-radius:50%;pointer-events:none;z-index:-1;will-change:transform;opacity:0;transition:opacity .6s ease}
  .ss-cursor-lava.on{opacity:1}
  .ss-cursor-lava-1{width:680px;height:680px;filter:blur(90px);background:radial-gradient(circle,rgba(174,147,203,.62) 0%,rgba(174,147,203,.18) 40%,transparent 72%)}
  .ss-cursor-lava-2{width:480px;height:480px;filter:blur(70px);background:radial-gradient(circle,rgba(218,156,156,.55) 0%,rgba(218,156,156,.15) 40%,transparent 72%)}
  .ss-cursor-lava-3{width:320px;height:320px;filter:blur(50px);background:radial-gradient(circle,rgba(124,163,107,.55) 0%,rgba(124,163,107,.18) 35%,transparent 70%)}
  @media(hover:none),(pointer:coarse){.ss-cursor-lava{display:none}}

  #island{
    position:fixed;top:14px;left:50%;
    transform:translateX(-50%);
    border-radius:999px;
    font-size:14px;font-weight:600;
    letter-spacing:-.01em;
    color:#1f2937;
    white-space:nowrap;overflow:hidden;
    z-index:60;pointer-events:none;
    display:flex;align-items:center;justify-content:center;
    width:16px;height:16px;padding:0;
    opacity:0;visibility:hidden;
    max-width:min(88vw,500px);
    background:rgba(255,255,255,.30);
    backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    -webkit-backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    border:1.5px solid rgba(255,255,255,.8);
    box-shadow:
      inset 0 2px 4px rgba(255,255,255,.95),
      inset 0 -3px 8px rgba(124,163,107,.12),
      inset 2px 0 4px rgba(255,255,255,.5),
      inset -2px 0 4px rgba(174,147,203,.1),
      0 12px 34px rgba(124,163,107,.26),
      0 2px 8px rgba(55,65,81,.06);
  }
  #island::before{
    content:'';position:absolute;inset:0;border-radius:inherit;
    background:radial-gradient(ellipse 60% 50% at 50% 6%, rgba(255,255,255,.95) 0%, rgba(255,255,255,.4) 35%, transparent 60%);
    pointer-events:none;
  }
  #island .island-text{display:inline-block;white-space:nowrap;position:relative;z-index:1;opacity:0}

  .ss-topbar{position:sticky;top:12px;z-index:50;padding:0 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;pointer-events:none}
  .ss-topbar > *{pointer-events:auto}
  .ss-topbar-right{display:flex;gap:8px;align-items:center}

  .ss-brand{
    display:flex;align-items:center;gap:9px;
    height:52px;padding:0 16px 0 12px;border-radius:999px;
    font-weight:800;color:#1f2937;letter-spacing:-.01em;text-decoration:none;
    transition:transform .3s cubic-bezier(.34,1.56,.64,1);
    position:relative;
    background:rgba(255,255,255,.22);
    backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    -webkit-backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    border:1.5px solid rgba(255,255,255,.72);
    box-shadow:
      inset 0 3px 6px rgba(255,255,255,.92),
      inset 0 -4px 10px rgba(124,163,107,.14),
      inset 3px 0 6px rgba(255,255,255,.45),
      inset -3px 0 6px rgba(174,147,203,.1),
      0 12px 32px rgba(124,163,107,.24),
      0 4px 12px rgba(55,65,81,.07);
  }
  .ss-brand::before{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse 60% 45% at 50% 6%, rgba(255,255,255,.95) 0%, rgba(255,255,255,.4) 30%, transparent 60%);pointer-events:none}
  .ss-brand::after{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at 18% 22%, rgba(255,255,255,.65) 0%, transparent 18%);pointer-events:none}
  .ss-brand:hover{transform:translateY(-2px) scale(1.04)}
  .ss-brand:active{transform:scale(.96);transition:transform .12s ease}
  .ss-brand-mark{width:30px;height:30px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--sage) 0%,var(--lavender) 55%,var(--blush) 100%);color:#fff;font-size:14px;flex-shrink:0;box-shadow:0 5px 14px rgba(124,163,107,.42),inset 0 0 0 2px rgba(255,255,255,.55);position:relative;z-index:1}
  .ss-brand:hover .ss-brand-mark{animation:ssTwinkle .9s ease-in-out}
  .ss-brand-text{font-size:15px;position:relative;z-index:1}
  @media(max-width:420px){.ss-brand-text{display:none}}

  .ss-theme-btn{
    width:52px;height:52px;padding:0;
    display:inline-flex;align-items:center;justify-content:center;
    border-radius:999px;cursor:pointer;position:relative;
    background:rgba(255,255,255,.22);
    backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    -webkit-backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    border:1.5px solid rgba(255,255,255,.72);
    box-shadow:
      inset 0 3px 6px rgba(255,255,255,.92),
      inset 0 -4px 10px rgba(124,163,107,.14),
      inset 3px 0 6px rgba(255,255,255,.45),
      inset -3px 0 6px rgba(174,147,203,.1),
      0 12px 32px rgba(124,163,107,.24),
      0 4px 12px rgba(55,65,81,.07);
    color:#3f5940;
    transition:transform .3s cubic-bezier(.34,1.56,.64,1);
  }
  .ss-theme-btn::before{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse 60% 45% at 50% 6%, rgba(255,255,255,.95) 0%, rgba(255,255,255,.4) 30%, transparent 60%);pointer-events:none}
  .ss-theme-btn::after{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at 18% 22%, rgba(255,255,255,.65) 0%, transparent 18%);pointer-events:none}
  .ss-theme-btn:hover{transform:translateY(-2px) scale(1.05)}
  .ss-theme-btn:active{transform:scale(.95);transition:transform .12s ease}
  .ss-theme-btn svg{width:20px;height:20px;position:relative;z-index:1;transition:transform .4s ease, opacity .3s ease}
  .ss-theme-btn .icon-sun{display:none}
  .ss-theme-btn .icon-moon{display:block}

  /* Audio toggle button */
  .ss-audio-btn .icon-audio-on{display:none}
  .ss-audio-btn .icon-audio-off{display:block}
  .ss-audio-btn.is-on .icon-audio-on{display:block}
  .ss-audio-btn.is-on .icon-audio-off{display:none}
  .ss-audio-btn.is-on{color:#7CA36B}
  html.theme-night .ss-audio-btn.is-on{color:#8FBC78}

  @media(max-width:380px){
    .ss-theme-btn{width:46px;height:46px}
    .ss-theme-btn svg{width:18px;height:18px}
  }

  .ss-feedback{
    display:inline-flex;align-items:center;gap:7px;
    height:52px;padding:0 20px;border-radius:999px;
    color:#3f5940;font-size:13px;font-weight:700;text-decoration:none;
    font-family:inherit;cursor:pointer;
    transition:transform .3s cubic-bezier(.34,1.56,.64,1),color .25s;
    position:relative;
    background:rgba(255,255,255,.22);
    backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    -webkit-backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    border:1.5px solid rgba(255,255,255,.72);
    box-shadow:
      inset 0 3px 6px rgba(255,255,255,.92),
      inset 0 -4px 10px rgba(124,163,107,.14),
      inset 3px 0 6px rgba(255,255,255,.45),
      inset -3px 0 6px rgba(174,147,203,.1),
      0 12px 32px rgba(124,163,107,.24),
      0 4px 12px rgba(55,65,81,.07);
  }
  .ss-feedback::before{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse 60% 45% at 50% 6%, rgba(255,255,255,.95) 0%, rgba(255,255,255,.4) 30%, transparent 60%);pointer-events:none}
  .ss-feedback::after{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at 18% 22%, rgba(255,255,255,.65) 0%, transparent 18%);pointer-events:none}
  .ss-feedback:hover{transform:translateY(-2px) scale(1.04);color:#2c4530}
  .ss-feedback:active{transform:scale(.96);transition:transform .12s ease}
  .ss-feedback svg{width:15px;height:15px;flex-shrink:0;position:relative;z-index:1}
  .ss-feedback span{position:relative;z-index:1}
  @media(max-width:520px){.ss-feedback span{display:none}.ss-feedback{width:52px;padding:0;justify-content:center}}

  .ss-bottomnav{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:50;width:calc(100% - 32px);max-width:520px}
  .ss-bottomnav-inner{position:relative;height:76px;display:grid;grid-template-columns:repeat(6,1fr);align-items:stretch}
  .ss-bottomnav-inner::before{
    content:'';position:absolute;inset:0;border-radius:999px;
    z-index:0;pointer-events:none;
    background:
      radial-gradient(ellipse 55% 40% at 50% 4%, rgba(255,255,255,.85) 0%, rgba(255,255,255,.25) 30%, transparent 65%),
      rgba(255,255,255,.22);
    backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    -webkit-backdrop-filter:blur(26px) saturate(220%) brightness(1.02);
    border:1.5px solid rgba(255,255,255,.72);
    box-shadow:
      inset 0 3px 6px rgba(255,255,255,.92),
      inset 0 -4px 10px rgba(124,163,107,.14),
      inset 3px 0 6px rgba(255,255,255,.45),
      inset -3px 0 6px rgba(174,147,203,.1),
      0 14px 40px rgba(124,163,107,.28),
      0 4px 12px rgba(55,65,81,.08);
  }
  .ss-bn-pill{
    position:absolute;top:7px;bottom:7px;border-radius:999px;
    z-index:1;pointer-events:none;will-change:left,width,filter;opacity:0;
    transition:left .34s cubic-bezier(.34,1.56,.64,1),width .34s cubic-bezier(.34,1.56,.64,1),filter .18s ease,opacity .2s ease;
    filter:blur(0px);
    background:linear-gradient(180deg,rgba(124,163,107,.72) 0%,rgba(107,143,92,.66) 100%);
    backdrop-filter:blur(18px) saturate(180%);
    -webkit-backdrop-filter:blur(18px) saturate(180%);
    border:1px solid rgba(255,255,255,.6);
    box-shadow:
      inset 0 3px 5px rgba(255,255,255,.65),
      inset 0 -4px 8px rgba(0,0,0,.15),
      inset 2px 0 4px rgba(255,255,255,.3),
      0 8px 22px rgba(124,163,107,.45),
      0 2px 8px rgba(0,0,0,.1);
  }
  .ss-bn-pill::before{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse 65% 45% at 50% 5%, rgba(255,255,255,.8) 0%, rgba(255,255,255,.2) 30%, transparent 55%);pointer-events:none}
  .ss-bn-pill.morphing{filter:blur(1.2px);transition:left .2s cubic-bezier(.4,0,.2,1),width .2s cubic-bezier(.4,0,.2,1),filter .14s ease,opacity .2s ease}

  .ss-bn-item{
    position:relative;z-index:2;
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:3px;padding:10px 4px;
    font-size:10.5px;font-weight:700;color:#6b7280;text-decoration:none;
    transition:color .25s ease, transform .18s ease-out;
    transform-origin:center 85%;will-change:transform;
  }
  .ss-bn-item svg{width:22px;height:22px;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;fill:none;stroke:currentColor;transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
  .ss-bn-item.is-active{color:#fff}
  .ss-bn-item.is-hovered{color:#fff}
  .ss-bn-item.is-active svg{transform:scale(1.08)}
  .ss-bottomnav-inner.nav-hovering .ss-bn-item.is-active:not(.is-hovered){color:#6b7280}
  .ss-bottomnav-inner.nav-hovering .ss-bn-item.is-active:not(.is-hovered) svg{transform:scale(1)}
  @media(max-width:480px){
    .ss-bn-item{font-size:9px;gap:2px;padding:8px 1px}
    .ss-bn-item svg{width:18px;height:18px}
    .ss-bottomnav-inner{height:68px}
  }

  .ss-footer-stripe{height:4px;background:linear-gradient(90deg,var(--sage) 0%,var(--lavender) 40%,var(--blush) 75%,var(--gold) 100%)}
  .ss-footer{position:relative;overflow:hidden;background:linear-gradient(180deg,rgba(245,240,230,.6) 0%,rgba(124,163,107,.16) 100%)}
  .ss-bloom{position:absolute;top:-40px;right:-20px;width:200px;height:200px;border-radius:999px;background:radial-gradient(circle,rgba(174,147,203,.42) 0%,transparent 70%);pointer-events:none;animation:ssBloom 9s ease-in-out infinite}
  .ss-bloom-2{position:absolute;bottom:-30px;left:-30px;width:180px;height:180px;border-radius:999px;background:radial-gradient(circle,rgba(218,156,156,.38) 0%,transparent 70%);pointer-events:none;animation:ssBloom 11s ease-in-out infinite reverse}
  .ss-footer-link{padding:8px 16px;border-radius:999px;font-size:13px;font-weight:700;color:#4b5563;background:rgba(255,255,255,.7);border:1px solid rgba(124,163,107,.3);text-decoration:none;transition:transform .25s,background .25s,box-shadow .25s,color .25s}
  .ss-footer-link:hover{background:#fff;color:#1f2937;transform:translateY(-2px);box-shadow:0 6px 16px rgba(124,163,107,.28)}
  .ss-footer-link:active{transform:scale(.95);transition:transform .1s ease}
  .ss-help-card{position:relative;overflow:hidden;display:block;max-width:340px;margin:2.5rem auto 0;padding:14px 16px;border-radius:22px;background:rgba(255,255,255,.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(218,156,156,.55);box-shadow:0 6px 22px rgba(218,156,156,.3);transition:transform .3s,box-shadow .3s;text-decoration:none}
  .ss-help-card::after{content:'';position:absolute;top:0;left:0;width:50%;height:100%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:ssShineSweep 5s ease-in-out infinite;animation-delay:3s}
  .ss-help-card:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(218,156,156,.45)}
  .ss-help-card:active{transform:translateY(0) scale(.97);transition:transform .1s ease}

  .glass-card,.info-card,.quote-card,.contact-card{transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .35s ease}
  .glass-card:active,.info-card:active,.quote-card:active,.contact-card:active{
    transform:translateY(-1px) scale(.975);box-shadow:0 2px 10px rgba(0,0,0,.1);
    transition:transform .1s ease,box-shadow .1s ease
  }
  button:not(:disabled):active,.btn-pulse:active,.btn-next:not(:disabled):active,
  .btn-call:active,.btn-link:active,.btn-emergency:active,.btn-help:active,.btn-wa:active{
    transform:scale(.95);transition:transform .1s ease
  }
  .btn-pulse:active{animation-play-state:paused}

  .ss-skeleton{
    background:linear-gradient(90deg,rgba(124,163,107,.18) 0%,rgba(174,147,203,.28) 50%,rgba(124,163,107,.18) 100%);
    background-size:200% 100%;animation:ssShimmer 1.4s linear infinite;border-radius:12px
  }

  .ss-modal-backdrop{
    position:fixed;inset:0;
    background:rgba(21,20,32,.55);
    z-index:100;
    display:flex;align-items:center;justify-content:center;
    padding:16px;
    opacity:0;visibility:hidden;
    transition:opacity .25s ease, visibility .25s ease;
  }
  .ss-modal-backdrop.show{opacity:1;visibility:visible}

  .ss-modal{
    position:relative;
    background:rgba(255,255,255,.92);
    backdrop-filter:blur(24px) saturate(220%);
    -webkit-backdrop-filter:blur(24px) saturate(220%);
    border:1.5px solid rgba(255,255,255,.85);
    border-radius:26px;
    box-shadow:
      inset 0 3px 6px rgba(255,255,255,.92),
      0 24px 60px rgba(55,65,81,.35),
      0 8px 20px rgba(55,65,81,.15);
    max-width:460px;
    width:100%;
    max-height:90vh;
    max-height:90dvh;
    display:flex;flex-direction:column;
    transform:scale(.94) translateY(12px);
    transition:transform .3s cubic-bezier(.34,1.56,.64,1);
    color:#1f2937;
    overflow:hidden;
  }
  .ss-modal-backdrop.show .ss-modal{transform:scale(1) translateY(0)}

  .ss-modal-header{
    flex-shrink:0;
    padding:20px 24px 14px;
    display:flex;align-items:center;justify-content:space-between;gap:12px;
    border-bottom:1px solid rgba(124,163,107,.15);
  }
  .ss-modal-title{
    font-size:18px;font-weight:700;color:#1f2937;
    margin:0;letter-spacing:-.01em;
  }
  .ss-modal-close{
    width:32px;height:32px;border-radius:999px;border:none;
    background:rgba(124,163,107,.12);color:#4b5563;
    font-size:20px;font-weight:700;line-height:1;
    cursor:pointer;display:flex;align-items:center;justify-content:center;
    transition:background .2s ease, color .2s ease;
    font-family:inherit;
  }
  .ss-modal-close:hover{background:rgba(124,163,107,.25);color:#1f2937}

  .ss-modal-body{
    flex:1;padding:16px 24px 8px;
    overflow-y:auto;
    -webkit-overflow-scrolling:touch;
  }
  .ss-modal-intro{
    font-size:13px;color:#6b7280;line-height:1.5;
    margin:0 0 16px;
  }
  .ss-modal-label{
    display:block;
    font-size:12px;font-weight:700;color:#4b5563;
    margin-bottom:6px;
    margin-top:14px;
  }
  .ss-modal-label:first-of-type{margin-top:0}

  .ss-modal-pills{
    display:flex;flex-wrap:wrap;gap:6px;
    margin-bottom:4px;
  }
  .ss-modal-pill{
    padding:8px 14px;border-radius:999px;
    background:rgba(255,255,255,.7);
    border:1.5px solid rgba(124,163,107,.25);
    font-family:inherit;font-size:13px;font-weight:600;color:#4b5563;
    cursor:pointer;
    transition:all .25s ease;
  }
  .ss-modal-pill:hover{background:rgba(124,163,107,.12);border-color:rgba(124,163,107,.4)}
  .ss-modal-pill.selected{
    background:linear-gradient(180deg,#8DBA7A 0%,#6B9159 100%);
    color:#fff;
    border-color:rgba(255,255,255,.6);
    box-shadow:0 4px 12px rgba(124,163,107,.35);
  }
  .ss-modal-pill:active{transform:scale(.96)}

  .ss-modal-input,
  .ss-modal-textarea{
    width:100%;
    padding:12px 16px;
    border-radius:14px;
    background:rgba(255,255,255,.75);
    border:1.5px solid rgba(255,255,255,.85);
    font-family:inherit;font-size:14px;color:#1f2937;
    transition:border-color .3s, box-shadow .3s, background .3s;
    box-shadow:inset 0 2px 4px rgba(0,0,0,.04);
  }
  .ss-modal-input::placeholder,
  .ss-modal-textarea::placeholder{color:#9ca3af;font-weight:500}
  .ss-modal-input:focus,
  .ss-modal-textarea:focus{
    outline:none;
    border-color:rgba(124,163,107,.65);
    box-shadow:0 0 0 3px rgba(124,163,107,.15);
    background:rgba(255,255,255,.95);
  }
  .ss-modal-textarea{
    resize:vertical;
    min-height:100px;
    line-height:1.5;
  }

  .ss-modal-footer{
    flex-shrink:0;
    padding:14px 24px 20px;
    display:flex;gap:8px;justify-content:flex-end;
    border-top:1px solid rgba(124,163,107,.15);
  }
  .ss-modal-btn-primary{
    background:linear-gradient(180deg,#8DBA7A 0%,#6B9159 100%);
    color:#fff;
    padding:12px 24px;border-radius:999px;
    border:1.5px solid rgba(255,255,255,.5);
    font-family:inherit;font-weight:700;font-size:14px;
    cursor:pointer;
    box-shadow:
      inset 0 2px 4px rgba(255,255,255,.5),
      0 6px 16px rgba(124,163,107,.35);
    transition:transform .25s ease, opacity .25s ease, box-shadow .25s ease;
  }
  .ss-modal-btn-primary:not(:disabled):hover{
    transform:translateY(-1px);
    box-shadow:
      inset 0 2px 4px rgba(255,255,255,.55),
      0 10px 22px rgba(124,163,107,.45);
  }
  .ss-modal-btn-primary:not(:disabled):active{transform:scale(.97)}
  .ss-modal-btn-primary:disabled{opacity:.4;cursor:not-allowed}

  .ss-modal-btn-secondary{
    background:transparent;
    color:#6b7280;
    padding:12px 24px;border-radius:999px;
    border:1.5px solid rgba(124,163,107,.25);
    font-family:inherit;font-weight:700;font-size:14px;
    cursor:pointer;
    transition:background .25s ease, color .25s ease;
  }
  .ss-modal-btn-secondary:hover{background:rgba(124,163,107,.08);color:#3f5940}

  html.theme-night .ss-modal{
    background:rgba(40,36,55,.92);
    border-color:rgba(255,255,255,.15);
    color:#ece5d5;
  }
  html.theme-night .ss-modal-title{color:#ece5d5}
  html.theme-night .ss-modal-close{background:rgba(255,255,255,.1);color:#c5bfaf}
  html.theme-night .ss-modal-close:hover{background:rgba(255,255,255,.15);color:#fff}
  html.theme-night .ss-modal-intro{color:#a8a29a}
  html.theme-night .ss-modal-label{color:#b8b2a5}
  html.theme-night .ss-modal-header{border-bottom-color:rgba(255,255,255,.1)}
  html.theme-night .ss-modal-footer{border-top-color:rgba(255,255,255,.1)}
  html.theme-night .ss-modal-input,
  html.theme-night .ss-modal-textarea{
    background:rgba(20,18,30,.5);
    border-color:rgba(255,255,255,.15);
    color:#ece5d5;
    box-shadow:inset 0 2px 4px rgba(0,0,0,.25);
  }
  html.theme-night .ss-modal-input::placeholder,
  html.theme-night .ss-modal-textarea::placeholder{color:#6b6558}
  html.theme-night .ss-modal-input:focus,
  html.theme-night .ss-modal-textarea:focus{
    border-color:rgba(143,188,120,.7);
    box-shadow:0 0 0 3px rgba(143,188,120,.2);
    background:rgba(30,28,42,.7);
  }
  html.theme-night .ss-modal-pill{
    background:rgba(255,255,255,.08);
    border-color:rgba(255,255,255,.15);
    color:#c5bfaf;
  }
  html.theme-night .ss-modal-pill:hover{background:rgba(255,255,255,.12)}
  html.theme-night .ss-modal-btn-secondary{color:#c5bfaf;border-color:rgba(255,255,255,.15)}
  html.theme-night .ss-modal-btn-secondary:hover{background:rgba(255,255,255,.08);color:#fff}

  html.theme-night{
    background:#151420;
    background-image:
      radial-gradient(ellipse 150% 100% at 12% -12%, rgba(80,130,70,.55) 0%, transparent 52%),
      radial-gradient(ellipse 130% 110% at 102% 108%, rgba(120,90,170,.6) 0%, transparent 55%),
      radial-gradient(ellipse 140% 100% at -12% 108%, rgba(150,80,100,.35) 0%, transparent 55%),
      radial-gradient(ellipse 110% 80% at 50% 48%, rgba(50,45,65,.35) 0%, transparent 68%);
  }
  html.theme-night body{color:#ece5d5}

  html.theme-night .ss-lava-blob{opacity:.36}
  html.theme-night .ss-lava-1{background:radial-gradient(circle,rgba(100,160,80,.85) 0%,transparent 62%)}
  html.theme-night .ss-lava-2{background:radial-gradient(circle,rgba(150,120,200,.85) 0%,transparent 62%)}
  html.theme-night .ss-lava-3{background:radial-gradient(circle,rgba(200,120,140,.7) 0%,transparent 62%);opacity:.28}
  html.theme-night .ss-lava-4{background:radial-gradient(circle,rgba(180,140,80,.65) 0%,transparent 62%);opacity:.22}

  html.theme-night .ss-cursor-lava-1{background:radial-gradient(circle,rgba(150,120,200,.5) 0%,rgba(150,120,200,.12) 40%,transparent 72%)}
  html.theme-night .ss-cursor-lava-2{background:radial-gradient(circle,rgba(200,120,140,.45) 0%,rgba(200,120,140,.1) 40%,transparent 72%)}
  html.theme-night .ss-cursor-lava-3{background:radial-gradient(circle,rgba(100,160,80,.45) 0%,rgba(100,160,80,.12) 35%,transparent 70%)}

  html.theme-night #island{
    color:#ece5d5;
    background:rgba(40,36,55,.6);
    border-color:rgba(255,255,255,.15);
    box-shadow:
      inset 0 2px 4px rgba(255,255,255,.15),
      inset 0 -3px 8px rgba(0,0,0,.35),
      inset 2px 0 4px rgba(255,255,255,.08),
      inset -2px 0 4px rgba(140,110,190,.12),
      0 12px 34px rgba(0,0,0,.4),
      0 2px 8px rgba(0,0,0,.25);
  }
  html.theme-night #island::before{
    background:radial-gradient(ellipse 60% 50% at 50% 6%, rgba(255,255,255,.3) 0%, rgba(255,255,255,.1) 35%, transparent 60%);
  }

  html.theme-night .ss-brand,
  html.theme-night .ss-feedback,
  html.theme-night .ss-theme-btn{
    background:rgba(40,36,55,.55);
    border-color:rgba(255,255,255,.15);
    color:#ece5d5;
    box-shadow:
      inset 0 3px 6px rgba(255,255,255,.15),
      inset 0 -4px 10px rgba(0,0,0,.35),
      inset 3px 0 6px rgba(255,255,255,.08),
      inset -3px 0 6px rgba(140,110,190,.12),
      0 12px 32px rgba(0,0,0,.4),
      0 4px 12px rgba(0,0,0,.25);
  }
  html.theme-night .ss-brand::before,
  html.theme-night .ss-feedback::before,
  html.theme-night .ss-theme-btn::before{
    background:radial-gradient(ellipse 60% 45% at 50% 6%, rgba(255,255,255,.35) 0%, rgba(255,255,255,.1) 30%, transparent 60%);
  }
  html.theme-night .ss-brand::after,
  html.theme-night .ss-feedback::after,
  html.theme-night .ss-theme-btn::after{
    background:radial-gradient(circle at 18% 22%, rgba(255,255,255,.18) 0%, transparent 18%);
  }
  html.theme-night .ss-feedback{color:#c5bfaf}
  html.theme-night .ss-feedback:hover{color:#fff;background:rgba(143,188,120,.75)}
  html.theme-night .ss-theme-btn{color:#e5bc7c}
  html.theme-night .ss-theme-btn .icon-sun{display:block}
  html.theme-night .ss-theme-btn .icon-moon{display:none}

  html.theme-night .ss-bottomnav-inner::before{
    background:
      radial-gradient(ellipse 55% 40% at 50% 4%, rgba(255,255,255,.25) 0%, rgba(255,255,255,.06) 30%, transparent 65%),
      rgba(40,36,55,.55);
    border-color:rgba(255,255,255,.15);
    box-shadow:
      inset 0 3px 6px rgba(255,255,255,.15),
      inset 0 -4px 10px rgba(0,0,0,.35),
      inset 3px 0 6px rgba(255,255,255,.08),
      inset -3px 0 6px rgba(140,110,190,.12),
      0 14px 40px rgba(0,0,0,.4),
      0 4px 12px rgba(0,0,0,.25);
  }
  html.theme-night .ss-bn-pill{
    background:linear-gradient(180deg,rgba(143,188,120,.82) 0%,rgba(107,143,92,.78) 100%);
    border-color:rgba(255,255,255,.35);
    box-shadow:
      inset 0 3px 5px rgba(255,255,255,.4),
      inset 0 -4px 8px rgba(0,0,0,.3),
      inset 2px 0 4px rgba(255,255,255,.15),
      0 8px 22px rgba(0,0,0,.4),
      0 2px 8px rgba(0,0,0,.25);
  }
  html.theme-night .ss-bn-pill::before{
    background:radial-gradient(ellipse 65% 45% at 50% 5%, rgba(255,255,255,.5) 0%, rgba(255,255,255,.1) 30%, transparent 55%);
  }
  html.theme-night .ss-bn-item{color:#8a8578}
  html.theme-night .ss-bn-item.is-active,
  html.theme-night .ss-bn-item.is-hovered{color:#fff}
  html.theme-night .ss-bottomnav-inner.nav-hovering .ss-bn-item.is-active:not(.is-hovered){color:#8a8578}

  html.theme-night .ss-footer{background:linear-gradient(180deg,rgba(30,28,42,.55) 0%,rgba(60,55,80,.5) 100%)}
  html.theme-night .ss-footer-link{background:rgba(40,36,55,.6);color:#c5bfaf;border-color:rgba(255,255,255,.15)}
  html.theme-night .ss-footer-link:hover{background:rgba(60,55,80,.85);color:#fff}
  html.theme-night .ss-help-card{background:rgba(40,36,55,.75);border-color:rgba(200,120,140,.4)}
  html.theme-night .ss-footer p{color:#a8a29a}

  html.theme-night .text-gray-800{color:#f5f0e0 !important}
  html.theme-night .text-gray-700{color:#d8d2c4 !important}
  html.theme-night .text-gray-600{color:#b8b2a5 !important}
  html.theme-night .text-gray-500{color:#a8a29a !important}
  html.theme-night .text-gray-400{color:#88827a !important}
  html.theme-night .text-gray-300{color:#6b6558 !important}

  html.theme-night .bg-white{background-color:rgba(38,36,50,.85) !important}
  html.theme-night .bg-white\/60{background-color:rgba(38,36,50,.5) !important}
  html.theme-night .bg-white\/70{background-color:rgba(38,36,50,.6) !important}
  html.theme-night .bg-white\/80{background-color:rgba(38,36,50,.7) !important}
  html.theme-night .bg-cream{background-color:transparent !important}

  html.theme-night .bg-sage\/15{background-color:rgba(143,188,120,.15) !important}
  html.theme-night .bg-sage\/20{background-color:rgba(143,188,120,.2) !important}
  html.theme-night .bg-blush\/30{background-color:rgba(200,120,140,.15) !important}
  html.theme-night .bg-lavender\/30{background-color:rgba(150,120,200,.15) !important}
  html.theme-night .bg-lavender\/50{background-color:rgba(150,120,200,.25) !important}

  html.theme-night .border-gray-200{border-color:rgba(255,255,255,.1) !important}
  html.theme-night .border-gray-200\/60{border-color:rgba(255,255,255,.1) !important}
  html.theme-night .border-sage\/30{border-color:rgba(143,188,120,.3) !important}
  html.theme-night .border-blush{border-color:rgba(200,120,140,.35) !important}

  html.theme-night .glass-card,
  html.theme-night .info-card,
  html.theme-night .quote-card,
  html.theme-night .contact-card{
    background:rgba(38,36,50,.8) !important;
    box-shadow:0 4px 20px rgba(0,0,0,.35) !important;
  }

  html.theme-transitioning,
  html.theme-transitioning body,
  html.theme-transitioning .ss-brand,
  html.theme-transitioning .ss-feedback,
  html.theme-transitioning .ss-theme-btn,
  html.theme-transitioning #island,
  html.theme-transitioning .ss-footer,
  html.theme-transitioning .ss-footer-link,
  html.theme-transitioning .ss-help-card,
  html.theme-transitioning .ss-bn-item,
  html.theme-transitioning .glass-card,
  html.theme-transitioning .info-card,
  html.theme-transitioning .quote-card,
  html.theme-transitioning .contact-card,
  html.theme-transitioning .ss-modal{
    transition:background .4s ease, background-color .4s ease, color .4s ease, border-color .4s ease, box-shadow .4s ease !important;
  }
  html.theme-transitioning .ss-bottomnav-inner::before{
    transition:background .4s ease, border-color .4s ease, box-shadow .4s ease !important;
  }
  html.theme-transitioning .ss-bn-pill{
    transition:background .4s ease, border-color .4s ease, box-shadow .4s ease,
               left .34s cubic-bezier(.34,1.56,.64,1), width .34s cubic-bezier(.34,1.56,.64,1),
               filter .18s ease, opacity .2s ease !important;
  }

  a:focus-visible,button:focus-visible{outline:2px solid var(--gold);outline-offset:3px;border-radius:999px}
  @media(prefers-reduced-motion:reduce){
    *{animation:none!important;transition:none!important}
    .ss-lava,.ss-cursor-lava{display:none!important}
    .ss-bn-pill{filter:none!important}
    .ss-bn-item{transition:none!important}
  }

  @media (max-width: 768px) {
    #island,
    .ss-brand,
    .ss-theme-btn,
    .ss-feedback,
    .ss-bottomnav-inner::before,
    .ss-bn-pill,
    .ss-help-card,
    .glass-card,
    .info-card,
    .quote-card,
    .contact-card,
    .ss-modal {
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
    }
  }
  `;

  const styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  const lava = document.createElement('div');
  lava.className = 'ss-lava';
  lava.setAttribute('aria-hidden', 'true');
  lava.innerHTML = '<span class="ss-lava-blob ss-lava-1"></span><span class="ss-lava-blob ss-lava-2"></span><span class="ss-lava-blob ss-lava-3"></span><span class="ss-lava-blob ss-lava-4"></span>';
  document.body.insertAdjacentElement('afterbegin', lava);

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const c1 = document.createElement('div'); c1.className = 'ss-cursor-lava ss-cursor-lava-1';
    const c2 = document.createElement('div'); c2.className = 'ss-cursor-lava ss-cursor-lava-2';
    const c3 = document.createElement('div'); c3.className = 'ss-cursor-lava ss-cursor-lava-3';
    c1.setAttribute('aria-hidden','true'); c2.setAttribute('aria-hidden','true'); c3.setAttribute('aria-hidden','true');
    document.body.appendChild(c1); document.body.appendChild(c2); document.body.appendChild(c3);
    let mx = window.innerWidth/2, my = window.innerHeight/2;
    let x1 = mx, y1 = my, x2 = mx, y2 = my, x3 = mx, y3 = my, shown = false;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; c1.classList.add('on'); c2.classList.add('on'); c3.classList.add('on'); }
    }, { passive: true });
    (function loop() {
      x1 += (mx - x1) * 0.16; y1 += (my - y1) * 0.16;
      x2 += (mx - x2) * 0.09; y2 += (my - y2) * 0.09;
      x3 += (mx - x3) * 0.045; y3 += (my - y3) * 0.045;
      c1.style.transform = `translate3d(${x1}px,${y1}px,0) translate(-50%,-50%)`;
      c2.style.transform = `translate3d(${x2}px,${y2}px,0) translate(-50%,-50%)`;
      c3.style.transform = `translate3d(${x3}px,${y3}px,0) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
  }

  const NAV = `
  <header class="ss-topbar">
    <a href="index.html" class="ss-brand" title="Beranda">
      <span class="ss-brand-mark">✿</span>
      <span class="ss-brand-text">SAFE<span style="color:var(--sage)">'</span>space</span>
    </a>
    <div class="ss-topbar-right">
      <button id="theme-toggle" class="ss-theme-btn" type="button" aria-label="Ganti mode terang/gelap" title="Mode Malam/Siang">
        <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
        <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
        </svg>
      </button>
      <button id="audio-toggle" class="ss-theme-btn ss-audio-btn" type="button" aria-label="Nyalakan melodi" title="Nyalakan/Matikan melodi">
        <svg class="icon-audio-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 5 6 9H2v6h4l5 4V5z"/>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
        </svg>
        <svg class="icon-audio-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 5 6 9H2v6h4l5 4V5z"/>
          <line x1="23" y1="9" x2="17" y2="15"/>
          <line x1="17" y1="9" x2="23" y2="15"/>
        </svg>
      </button>
      <a href="mailto:feedback@safespace.id?subject=Kritik%20%26%20Saran%20SAFE'space" class="ss-feedback" title="Kritik & Saran">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>
        </svg>
        <span>Kritik & Saran</span>
      </a>
    </div>
  </header>

  <nav class="ss-bottomnav" aria-label="Navigasi utama">
    <div class="ss-bottomnav-inner">
      <a href="index.html"     data-nav="index.html"     class="ss-bn-item" aria-label="Beranda">
        <svg viewBox="0 0 24 24"><path d="M3 9.5 12 3l9 6.5V20a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/></svg>
        <span>Beranda</span>
      </a>
      <a href="screening.html" data-nav="screening.html" class="ss-bn-item" aria-label="Screening">
        <svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><path d="m9 14 2 2 4-4"/></svg>
        <span>Screening</span>
      </a>
      <a href="quotes.html"    data-nav="quotes.html"    class="ss-bn-item" aria-label="Quotes">
        <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg>
        <span>Quotes</span>
      </a>
            <a href="grounding.html" data-nav="grounding.html" class="ss-bn-item" aria-label="Tenang">
        <svg viewBox="0 0 24 24"><path d="M12 3c-1 4-4 6-4 10a4 4 0 0 0 8 0c0-4-3-6-4-10z"/><path d="M12 21c-4 0-8-3-8-7 4 0 8 3 8 7z"/><path d="M12 21c4 0 8-3 8-7-4 0-8 3-8 7z"/></svg>
        <span>Tenang</span>
      </a>
      <a href="resources.html" data-nav="resources.html" class="ss-bn-item" aria-label="Bantuan">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/><line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/><line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/></svg>
        <span>Bantuan</span>
      </a>
      <a href="about.html"     data-nav="about.html"     class="ss-bn-item" aria-label="Tentang">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
        <span>Tentang</span>
      </a>
    </div>
  </nav>`;

  const FOOTER = `
  <footer class="ss-footer" style="margin-top:4rem">
    <div class="ss-footer-stripe"></div>
    <div style="position:relative">
      <div class="ss-bloom"></div>
      <div class="ss-bloom-2"></div>
      <div style="position:relative;max-width:640px;margin:0 auto;padding:3.5rem 1.25rem;text-align:center">
        <div style="display:flex;justify-content:center;margin-bottom:1rem">
          <span class="ss-brand-mark" style="width:48px;height:48px;font-size:22px">✿</span>
        </div>
        <h2 style="font-size:1.5rem;font-weight:700;color:#1f2937;letter-spacing:-.01em;line-height:1.35;margin:0">Tenang, kamu tidak sendiri.</h2>
        <p style="font-size:.875rem;color:#4b5563;margin:.5rem auto 0;max-width:22rem;line-height:1.6">Ruang aman untuk Gen Z Muslim Indonesia. Boleh pelan-pelan.</p>
        <nav aria-label="Footer" style="display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:2rem">
          <a href="index.html"     class="ss-footer-link">Beranda</a>
          <a href="grounding.html" class="ss-footer-link">Tenang</a>
          <a href="about.html"     class="ss-footer-link">Tentang</a>
          <a href="resources.html" class="ss-footer-link">Bantuan</a>
        </nav>
        <a href="resources.html" class="ss-help-card">
          <div style="display:flex;align-items:center;gap:.75rem;text-align:left">
            <span style="width:44px;height:44px;flex-shrink:0;border-radius:999px;background:rgba(218,156,156,.55);display:flex;align-items:center;justify-content:center;color:#fff">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </span>
            <div>
              <p style="font-size:.875rem;font-weight:700;color:#1f2937;margin:0">Butuh bantuan sekarang?</p>
              <p style="font-size:.75rem;color:#6b7280;margin:.125rem 0 0">Lihat kontak darurat →</p>
            </div>
          </div>
        </a>
        <div style="margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid rgba(124,163,107,.28)">
          <p style="font-size:.75rem;color:#6b7280;margin:0">© 2026 SAFE'space. Dibuat dengan tenang.</p>
          <p style="font-size:.7rem;color:#9ca3af;margin:.375rem 0 0">Bukan pengganti layanan kesehatan mental profesional.</p>
        </div>
      </div>
    </div>
  </footer>`;

  const FEEDBACK_MODAL = `
  <div id="ss-fb-modal" class="ss-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ss-fb-title">
    <div class="ss-modal">
      <div class="ss-modal-header">
        <h3 id="ss-fb-title" class="ss-modal-title">Kritik & Saran</h3>
        <button class="ss-modal-close" type="button" aria-label="Tutup">×</button>
      </div>
      <div class="ss-modal-body">
        <p class="ss-modal-intro">Bantu SAFE'space jadi lebih baik. Ceritakan pengalaman, saran, atau temuan bug-mu.</p>

        <label class="ss-modal-label">Kategori (opsional)</label>
        <div class="ss-modal-pills">
          <button type="button" class="ss-modal-pill" data-cat="bug">🐛 Bug</button>
          <button type="button" class="ss-modal-pill" data-cat="fitur">✨ Saran Fitur</button>
          <button type="button" class="ss-modal-pill" data-cat="pujian">💚 Pujian</button>
          <button type="button" class="ss-modal-pill" data-cat="lainnya">💬 Lainnya</button>
        </div>

        <label class="ss-modal-label" for="ss-fb-pesan">Pesan *</label>
        <textarea id="ss-fb-pesan" class="ss-modal-textarea" placeholder="Tulis di sini..." maxlength="1000" rows="4"></textarea>

        <label class="ss-modal-label" for="ss-fb-nama">Nama (opsional)</label>
        <input id="ss-fb-nama" class="ss-modal-input" type="text" placeholder="Nama panggilanmu" maxlength="50" autocomplete="off">

        <label class="ss-modal-label" for="ss-fb-kontak">Kontak (opsional)</label>
        <input id="ss-fb-kontak" class="ss-modal-input" type="text" placeholder="WA atau email kalau mau dibalas" maxlength="80" autocomplete="off">
      </div>
      <div class="ss-modal-footer">
        <button type="button" class="ss-modal-btn-secondary">Batal</button>
        <button type="button" class="ss-modal-btn-primary ss-modal-submit" disabled>Kirim</button>
      </div>
    </div>
  </div>`;

  document.body.insertAdjacentHTML('afterbegin', NAV);

  function ensureIsland() {
    let island = document.getElementById('island');
    if (!island) {
      island = document.createElement('div');
      island.id = 'island';
      document.body.appendChild(island);
    }
    let span = island.querySelector('.island-text');
    if (!span) {
      island.textContent = '';
      span = document.createElement('span');
      span.className = 'island-text';
      island.appendChild(span);
    }
    return { island, span };
  }

  function showIsland(text, duration) {
    const { island, span } = ensureIsland();
    const PAD = '12px 26px';
    const EASE = 'cubic-bezier(.16, 1, .3, 1)';

    island.style.transition = 'none';
    span.style.transition = 'none';
    island.style.visibility = 'hidden';
    island.style.opacity = '0';
    island.style.width = 'max-content';
    island.style.height = 'auto';
    island.style.padding = PAD;
    span.textContent = text;
    span.style.opacity = '0';
    void island.offsetWidth;

    const tw = island.offsetWidth;
    const th = island.offsetHeight;

    island.style.width = '16px';
    island.style.height = '16px';
    island.style.padding = '0';
    void island.offsetWidth;

    island.style.visibility = 'visible';
    island.style.transition = `opacity .18s ease, width .42s ${EASE}, height .36s ${EASE}, padding .36s ${EASE}`;
    island.style.opacity = '1';
    island.style.width = tw + 'px';
    island.style.height = th + 'px';
    island.style.padding = PAD;

    setTimeout(() => {
      span.style.transition = 'opacity .28s ease';
      span.style.opacity = '1';
    }, 180);

    setTimeout(() => {
      span.style.transition = 'opacity .18s ease';
      span.style.opacity = '0';
      setTimeout(() => {
        island.style.transition = `opacity .22s ease, width .38s ${EASE}, height .3s ${EASE}, padding .3s ${EASE}`;
        island.style.opacity = '0';
        island.style.width = '16px';
        island.style.height = '16px';
        island.style.padding = '0';
      }, 150);
    }, duration);
  }
  window.ssShowIsland = showIsland;

  function setupThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isNight = document.documentElement.classList.toggle('theme-night');
      try { localStorage.setItem('safespace_theme', isNight ? 'night' : 'day'); } catch (e) {}
      document.documentElement.classList.add('theme-transitioning');
      setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 500);
    });
  }

  function setupPageTransition() {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented) return;
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || /^(https?:|tel:|mailto:)/.test(href) || link.target === '_blank' || link.hasAttribute('download')) return;
      if (!href.endsWith('.html')) return;
      e.preventDefault();
      document.body.classList.add('ss-exit');
      setTimeout(() => { window.location.href = href; }, 100);
    });
  }

  function setupBottomTabs() {
    const container = document.querySelector('.ss-bottomnav-inner');
    if (!container) return;

    const pill = document.createElement('span');
    pill.className = 'ss-bn-pill';
    pill.setAttribute('aria-hidden', 'true');
    container.appendChild(pill);

    const items = Array.from(container.querySelectorAll('.ss-bn-item'));
    let active = container.querySelector('.ss-bn-item.is-active');
    let hovered = null;

    function getPos(el) { return { x: el.offsetLeft, w: el.offsetWidth }; }

    function setPill(el, animate) {
      if (!el) { pill.style.opacity = '0'; return; }
      pill.style.opacity = '1';
      const p = getPos(el);
      pill.style.transition = animate
        ? 'left .34s cubic-bezier(.34,1.56,.64,1),width .34s cubic-bezier(.34,1.56,.64,1),filter .18s ease,opacity .2s ease'
        : 'none';
      pill.style.left = (p.x + 6) + 'px';
      pill.style.width = (p.w - 12) + 'px';
    }

    function applyDockAt(clientX) {
      const cr = container.getBoundingClientRect();
      const innerLeft = cr.left + container.clientLeft;
      const tabW = container.clientWidth / 6;
      const mx = clientX - innerLeft;
      const MAXD = 100;
      let closestIdx = 0, closestDist = Infinity;
      items.forEach((el, i) => {
        const center = tabW * (i + 0.5);
        const dist = Math.abs(mx - center);
        if (dist < closestDist) { closestDist = dist; closestIdx = i; }
        const boost = Math.max(0, 1 - dist / MAXD);
        const scale = 1 + boost * 0.28;
        const lift = -(scale - 1) * 18;
        el.style.transform = `translateY(${lift}px) scale(${scale})`;
      });
      return items[closestIdx];
    }

    function resetDock() {
      items.forEach(el => { el.style.transform = ''; });
      container.classList.remove('nav-hovering');
      items.forEach(i => i.classList.remove('is-hovered'));
      hovered = null;
      setPill(active, true);
    }

    requestAnimationFrame(() => {
      setPill(active, false);
      setTimeout(() => {
        pill.style.transition = 'left .34s cubic-bezier(.34,1.56,.64,1),width .34s cubic-bezier(.34,1.56,.64,1),filter .18s ease,opacity .2s ease';
      }, 80);
    });

    window.addEventListener('resize', () => setPill(hovered || active, false), { passive: true });

    container.addEventListener('mousemove', (e) => {
      const closest = applyDockAt(e.clientX);
      if (closest === active) {
        hovered = null;
        container.classList.remove('nav-hovering');
        items.forEach(i => i.classList.remove('is-hovered'));
        setPill(active, true);
      } else if (closest !== hovered) {
        hovered = closest;
        container.classList.add('nav-hovering');
        items.forEach(i => i.classList.remove('is-hovered'));
        closest.classList.add('is-hovered');
        setPill(closest, true);
      }
    });

    container.addEventListener('mouseleave', resetDock);

    container.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches[0]) return;
      const closest = applyDockAt(e.touches[0].clientX);
      if (closest && closest !== active) {
        container.classList.add('nav-hovering');
        items.forEach(i => i.classList.remove('is-hovered'));
        closest.classList.add('is-hovered');
        setPill(closest, true);
      }
    }, { passive: true });

    container.addEventListener('touchmove', (e) => {
      if (!e.touches || !e.touches[0]) return;
      const closest = applyDockAt(e.touches[0].clientX);
      if (!closest) return;
      if (closest === active) {
        container.classList.remove('nav-hovering');
        items.forEach(i => i.classList.remove('is-hovered'));
        setPill(active, true);
      } else {
        container.classList.add('nav-hovering');
        items.forEach(i => i.classList.remove('is-hovered'));
        closest.classList.add('is-hovered');
        setPill(closest, true);
      }
    }, { passive: true });

    container.addEventListener('touchend', () => {
      setTimeout(() => {
        if (hovered === null) {
          items.forEach(el => { el.style.transform = ''; });
          container.classList.remove('nav-hovering');
          items.forEach(i => i.classList.remove('is-hovered'));
          setPill(active, true);
        }
      }, 80);
    }, { passive: true });

    container.addEventListener('touchcancel', resetDock, { passive: true });

    items.forEach(item => {
      item.addEventListener('click', (e) => {
        if (item === active && !hovered) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const island = document.getElementById('island');
        if (island && island.style.opacity === '1') {
          island.style.transition = 'opacity .15s ease, width .18s ease, height .18s ease, padding .18s ease';
          island.style.opacity = '0';
          island.style.width = '16px';
          island.style.height = '16px';
          island.style.padding = '0';
        }
        const to = getPos(item);
        const currentLeft = parseFloat(pill.style.left) || 0;
        const alreadyThere = Math.abs(currentLeft - (to.x + 6)) < 8;
        if (alreadyThere) {
          if (active) active.classList.remove('is-active');
          item.classList.add('is-active');
          active = item;
          setTimeout(() => {
            document.body.classList.add('ss-exit');
            setTimeout(() => { window.location.href = item.getAttribute('href'); }, 100);
          }, 120);
        } else {
          const from = active ? getPos(active) : { x: 0, w: 0 };
          pill.classList.add('morphing');
          const stretchX = Math.min(from.x, to.x);
          const stretchW = Math.abs((to.x + to.w) - from.x);
          pill.style.transition = 'left .2s cubic-bezier(.4,0,.2,1),width .2s cubic-bezier(.4,0,.2,1),filter .14s ease,opacity .2s ease';
          pill.style.left = (stretchX + 6) + 'px';
          pill.style.width = (stretchW - 12) + 'px';
          setTimeout(() => {
            pill.classList.remove('morphing');
            container.classList.remove('nav-hovering');
            items.forEach(i => { i.classList.remove('is-hovered'); i.style.transform = ''; });
            hovered = null;
            if (active) active.classList.remove('is-active');
            item.classList.add('is-active');
            active = item;
            setPill(item, true);
            setTimeout(() => {
              document.body.classList.add('ss-exit');
              setTimeout(() => { window.location.href = item.getAttribute('href'); }, 100);
            }, 280);
          }, 180);
        }
      });
    });
  }

  const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxtQjX3vr6VWI7vAh_qHnPuPMEIkzd4HnTM26_hxQd4wrQDb9R3It8iOmLZfYCPIbLz/exec';

  function setupFeedbackModal() {
    document.body.insertAdjacentHTML('beforeend', FEEDBACK_MODAL);

    const backdrop = document.getElementById('ss-fb-modal');
    const closeBtn = backdrop.querySelector('.ss-modal-close');
    const cancelBtn = backdrop.querySelector('.ss-modal-btn-secondary');
    const submitBtn = backdrop.querySelector('.ss-modal-submit');
    const textarea = backdrop.querySelector('#ss-fb-pesan');
    const namaInput = backdrop.querySelector('#ss-fb-nama');
    const kontakInput = backdrop.querySelector('#ss-fb-kontak');
    const pills = backdrop.querySelectorAll('.ss-modal-pill');

    let selectedKategori = '';

    const triggerBtn = document.querySelector('.ss-feedback');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
      });
    }

    function openModal() {
      backdrop.classList.add('show');
      document.body.style.overflow = 'hidden';
      setTimeout(() => textarea.focus(), 280);
    }

    function closeModal() {
      backdrop.classList.remove('show');
      document.body.style.overflow = '';
    }

    function resetForm() {
      textarea.value = '';
      namaInput.value = '';
      kontakInput.value = '';
      selectedKategori = '';
      pills.forEach(p => p.classList.remove('selected'));
      submitBtn.disabled = true;
      submitBtn.textContent = 'Kirim';
    }

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('show')) closeModal();
    });

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('selected'));
        pill.classList.add('selected');
        selectedKategori = pill.dataset.cat;
      });
    });

    textarea.addEventListener('input', () => {
      submitBtn.disabled = !textarea.value.trim();
    });

    submitBtn.addEventListener('click', async () => {
      const pesan = textarea.value.trim();
      if (!pesan) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Mengirim...';

      const formData = new URLSearchParams();
      formData.append('type', 'kritik');
      formData.append('kategori', selectedKategori || '');
      formData.append('pesan', pesan);
      formData.append('nama', namaInput.value.trim() || '');
      formData.append('kontak', kontakInput.value.trim() || '');

      try {
        await Promise.race([
          fetch(WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors',
            redirect: 'follow',
            body: formData,
          }),
          new Promise(resolve => setTimeout(resolve, 2000))
        ]);

        closeModal();
        resetForm();

        setTimeout(() => {
          if (typeof window.ssShowIsland === 'function') {
            window.ssShowIsland('Terima kasih! Masukanmu sangat berarti. 🌿', 2800);
          }
        }, 300);

      } catch (err) {
        console.error('Feedback error:', err);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Kirim';
      }
    });
  }

  // ===== Ambient Audio =====
  function setupAmbientAudio() {
    const btn = document.getElementById('audio-toggle');
    if (!btn) return;

    const STORAGE_KEY = 'safespace_audio';
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { btn.style.display = 'none'; return; }

    let ctx = null;
    let masterGain = null;
    let playing = false;
    let melodyTimer = null;

    function initAudio() {
      if (ctx) return;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(ctx.destination);

      [261.63, 329.63, 392.00].forEach(freq => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.value = 0.08;
        osc.connect(gain).connect(masterGain);
        osc.start();
      });
    }

    const melodyNotes = [523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25];
    let melodyStep = 0;

    function playNote(freq, dur) {
      if (!ctx) return;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.3);
      gain.gain.linearRampToValueAtTime(0.10, now + dur - 0.6);
      gain.gain.linearRampToValueAtTime(0, now + dur);
      osc.connect(gain).connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.1);
    }

    function scheduleNext() {
      if (!playing) return;
      const freq = melodyNotes[melodyStep % melodyNotes.length];
      playNote(freq, 3);
      melodyStep++;
      melodyTimer = setTimeout(scheduleNext, 3000);
    }

    function start() {
      if (playing) return;
      if (!ctx) initAudio();
      if (ctx.state === 'suspended') ctx.resume();
      playing = true;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1);
      melodyTimer = setTimeout(scheduleNext, 500);
      btn.classList.add('is-on');
      btn.setAttribute('aria-label', 'Matikan melodi');
      try { localStorage.setItem(STORAGE_KEY, 'on'); } catch (e) {}
    }

    function stop() {
      if (!playing) return;
      playing = false;
      if (melodyTimer) { clearTimeout(melodyTimer); melodyTimer = null; }
      if (ctx) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
        setTimeout(() => { if (ctx && ctx.state === 'running') ctx.suspend(); }, 700);
      }
      btn.classList.remove('is-on');
      btn.setAttribute('aria-label', 'Nyalakan melodi');
      try { localStorage.setItem(STORAGE_KEY, 'off'); } catch (e) {}
    }

    btn.addEventListener('click', () => {
      if (playing) stop(); else start();
    });

    try {
      if (localStorage.getItem(STORAGE_KEY) === 'on') {
        const autoStart = (e) => {
          if (e.target === btn || btn.contains(e.target)) return;
          document.removeEventListener('click', autoStart);
          document.removeEventListener('touchstart', autoStart);
          start();
        };
        document.addEventListener('click', autoStart);
        document.addEventListener('touchstart', autoStart);
      }
    } catch (e) {}
  }

  function setup() {
    document.body.insertAdjacentHTML('beforeend', FOOTER);
    setupThemeToggle();
    setupPageTransition();

    const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('[data-nav]').forEach(el => {
      if (el.dataset.nav === current) el.classList.add('is-active');
    });

    setupBottomTabs();
    setupFeedbackModal();
    setupAmbientAudio();

    let islandText = '';
    const existingIsland = document.getElementById('island');
    if (existingIsland) islandText = existingIsland.dataset.islandText || '';

    if (!islandText) {
      const map = {
        'index.html': 'Selamat datang di ruang amanmu.',
        'screening.html': 'Kamu memilih untuk hadir. Itu sudah berani.',
        'quotes.html': 'Kata-kata ini untukmu, bukan untuk menghakimi.',
        'grounding.html': 'Tarik napas, kamu aman.',
        'resources.html': 'Memilih minta tolong itu berani.',
        'about.html': 'Terima kasih sudah mengenal kami.'
      };
      islandText = map[current] || 'Selamat datang.';
    }

    setTimeout(() => showIsland(islandText, 2800), 600);
  }

  if (document.body) setup();
  else document.addEventListener('DOMContentLoaded', setup);
})();