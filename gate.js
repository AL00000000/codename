"use strict";
/* 部屋を作る側（親）だけに出すパスワード確認。招待URL・部屋コードで入る人には出さない。
 * 静的サイトなので本当の鍵にはならない（コードを読めば回避できる）。気軽に部屋を立てられないようにする目隠し。
 * 一度通った端末では聞かない。変えるときは HASH を新しい値の SHA-256 にする。
 */
(() => {
  const HASH = "0ffe1abd1a08215353c233d6e009613e95eec4253832a761af28ff37ac5a150c";
  const KEY = "host_gate";
  const digest = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const passed = () => { try { return localStorage.getItem(KEY) === HASH; } catch { return false; } };
  let dlg = null;

  function build() {
    const st = document.createElement("style");
    st.textContent = `.host-gate{border:0;border-radius:12px;padding:22px;width:min(340px,calc(100vw - 32px));background:#fffaf0;color:#221d1a;font:16px/1.6 system-ui,sans-serif}
.host-gate::backdrop{background:rgba(8,10,20,.7)}
.host-gate h2{margin:0 0 4px;font-size:1.1rem;color:inherit}.host-gate p{margin:0 0 12px;font-size:.88rem;color:#5d534b}
.host-gate input{box-sizing:border-box;width:100%;font-size:1.3rem;padding:10px 12px;border:2px solid #8d8177;border-radius:8px;background:#fff;color:#221d1a}
.host-gate .err{min-height:1.6em;margin:4px 0 8px;color:#b3261e}.host-gate div{display:flex;gap:8px;justify-content:flex-end}
.host-gate button{font:inherit;font-weight:700;min-height:44px;padding:0 18px;border:0;border-radius:8px;cursor:pointer;background:#e4dbcf;color:#221d1a}.host-gate button[type=submit]{background:#26355d;color:#fff}`;
    document.head.appendChild(st);
    dlg = document.createElement("dialog");
    dlg.className = "host-gate";
    dlg.innerHTML = `<form><h2>部屋を作る人の確認</h2><p>招待された人は、送られてきたURLを開けばパスワードなしで入れます。</p>
<input type="password" inputmode="numeric" autocomplete="off" aria-label="パスワード"><p class="err" role="alert"></p>
<div><button type="button">やめる</button><button type="submit">開く</button></div></form>`;
    document.body.appendChild(dlg);
  }
  /** 通れば true、やめたら false */
  window.hostGate = () => {
    if (passed()) return Promise.resolve(true);
    if (!dlg) build();
    if (dlg.open) return Promise.resolve(false);
    const input = dlg.querySelector("input"), err = dlg.querySelector(".err");
    input.value = ""; err.textContent = "";
    dlg.showModal(); input.focus();
    return new Promise((done) => {
      // 「閉じた」の合図（close）は遅れて届き、次に開いた分を取り消すことがあるので使わない
      const finish = (ok) => { if (dlg.open) dlg.close(); done(ok); };
      dlg.oncancel = (e) => { e.preventDefault(); finish(false); }; // Esc
      dlg.querySelector("button[type=button]").onclick = () => finish(false);
      dlg.querySelector("form").onsubmit = async (e) => {
        e.preventDefault();
        const v = input.value.normalize("NFKC").trim();
        if (await digest(v) !== HASH) { err.textContent = "パスワードが違います"; input.select(); return; }
        try { localStorage.setItem(KEY, HASH); } catch {}
        finish(true);
      };
    });
  };
})();
