# 飲みの運命（TONIGHT'S FATE）
GitHub Pages向けの静的Webアプリ。HTML/CSS/JavaScriptのみで動作します。

## 機能
- 飲みに行くか迷っている人向け：結果は「飲みに行く」になる演出ルーレット。
- 何を飲むか決まらない人向け：シャンパン・アネホ・ハブ・鏡月を各25%で抽選。画面上の1% / 15% / 15% / 69%は演出表示で、実際の確率ではありません。
- 誰が飲むか決めるヨ：2〜12人。名前入力後、全員同じ確率で抽選。
- 結果をストーリー用の縦長画像として共有、または保存。

## GitHub Pagesへの公開
1. ZIPを解凍。
2. GitHubのPublicリポジトリで Add file → Upload files。
3. `index.html`、`assets`フォルダ、`README.md`をアップロードしてCommit。
4. Settings → PagesでDeploy from a branch、`main`、`/(root)`を選んで保存。
5. 公開URLにアクセス。

## Instagram
一般的なWebページからInstagramストーリーへ直接投稿することはできません。このアプリはストーリー画像を生成し、対応ブラウザでは共有シートを開きます。共有先にInstagramがなければ画像を保存し、Instagramアプリのストーリーズから選択してください。

## 編集箇所
- 文言・画面：`index.html`
- デザイン：`assets/css/style.css`
- 抽選・画像共有：`assets/js/app.js`
