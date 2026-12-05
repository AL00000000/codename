# コードネーム

ヒント1語と数字で味方のことばを当てる、2チーム対戦のことば連想ゲーム。ブラウザだけで動く（PeerJS で端末どうしを直接つなぐ。サーバー不要）。
直接つながらない回線（VPN・スマホ回線など。PeerJS 既定の TURN は応答しない）では、5秒待って中継に自動で切り替える。中継は2つ同時に呼びかけ、先に返事が来たほうを使う：公開 MQTT ブローカー `wss://broker.emqx.io:8084/mqtt`（トピック `codename-v1/<部屋コード>/…`。8084番は回線によって塞がれる）と、PeerJS の仲介サーバー（443番。CANDIDATE メッセージにデータを載せ、1通約17KBの上限があるので4000字ずつに分割）。

- 公開URL: https://al00000000.github.io/codename/
- 遊び方: 「部屋を作る」→ 招待URLを送る → 各自「赤/青」「出題者/回答者」を選ぶ。1台で遊ぶときは「この端末だけで遊ぶ」。

## ヒントの注意
ヒントを出すとき、めくられていない盤面の語と次のどちらかに当たると注意ダイアログが出る。「はい」で出せる（記録に ⚠ が付く）。

- 2文字以上が連続で同じ（ひらがな/カタカナ、全角/半角、大文字/小文字は同じ扱い）
- 同じ漢字を1つでも含む

## お題
「お題」ボタンから、使うお題の選択と追加ができる。「AIに頼む文をコピー」で、ChatGPT や Claude に単語を大量に作らせる依頼文がコピーされる。返ってきた一覧をそのまま貼れば保存される（端末の localStorage）。オンラインでは部屋を作った人のお題で盤面ができる。

## AI から操作する
ページ上で `window.kotobaSpy` を使う（`kotobaSpy.help()` で一覧）。

```js
kotobaSpy.startLocal();             // 1台モード開始
kotobaSpy.setView('spy');           // 出題者の見え方（色が見える）
kotobaSpy.view();                   // 盤面・手番・残り・記録をJSONで
kotobaSpy.clue('くだもの', 2);       // 重なりがあれば {needConfirm:true, warnings} が返る
kotobaSpy.clue('くだもの', 2, {force:true}); // 注意で「はい」を押したのと同じ
kotobaSpy.setView('op');
kotobaSpy.guess('りんご');           // 語か番号(0-24)
kotobaSpy.endTurn();
kotobaSpy.addDeck('駅名', ['新宿', '渋谷', ...]);
kotobaSpy.newGame();                 // または newGame(['語1', ... 25語以上])
```

カードには `data-word` / `data-index` / `data-state` と読み上げ用の `aria-label` が付いているので、画面を読むタイプの AI でも操作できる。
