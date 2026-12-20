---
title: "現場の安全管理に|生成AIを組み込む"
summary: "Excelで書いていた現場の日報と作業票をWebの入力画面にし、危険予知（KY）の記入をAIが確認する試行版を作りました。AIは関連する資料を探し、それを根拠に良い点と改善の提案を返します。"
order: 4
publishedDate: 2026-09-01
category: "生成AI"
role: "設計 / 実装 / インフラ / 検索の仕組み"
period: "2024年から"
before: "Excelの|作業票"
after: "AIが記入を確かめる|Webの作業票"
diagram:
  form: "rule"
  caption: "入力からAIの確認まで"
  alt: "現場で作業票と危険予知を入力し、AIが関連する資料を探して、良い点と改善の提案を返す流れの図。"
  legend: {}
  steps:
    - { tag: "現場", label: "作業票とKYを|入力する", solid: true }
    - { tag: "AI", label: "関連する資料を|探す", solid: true }
    - { tag: "AI", label: "良い点と提案を|返す", solid: true }
tags: ["生成AI", "RAG", "業務システム"]
tech_stacks: ["AWS", "Amazon Bedrock", "RAG", "PostgreSQL", "pgvector", "AWS App Runner", "FastAPI"]
---

## 案件の概要

この案件では、Excelの作業票で書いていた現場の日報と危険予知（KY）を、Webの画面にしました。現場では、タブレットから当日に入力する想定です。入力した内容をもとにAIが関連する資料を探し、記入の良い点と改善の提案を返します。段階は、お客様が検証するための試行版です。入力画面はチームで開発しました。CodeCiaoは、AIレビューのAPIと画面への表示、プロンプトと参照資料の管理、AWSへの配備を担当しました。

## 全体の構成

作業票の画面とAIのAPIは別のサービスに分け、どちらもAWS App Runnerで動かしています。参照する資料は、既存のPostgreSQLにpgvectorを入れ、業務のデータと同じDBに置きました。同居させる前に、合成したデータで検索の速さと既存の業務への影響を測っています。過去の事例の一覧には、以前からある事例検索の仕組みを使っています。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">当日の記入を根拠つきの提案に変える</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">現場</span><b>作業票を入力</b>作業内容とKYの記入</li>
      <li><span class="fg-tag">画面</span><b>入力を整える</b>個人情報は送らない</li>
      <li><span class="fg-tag">AIのAPI</span><b>資料を探す</b>ベクトルで近い上位5件</li>
      <li><span class="fg-tag">Claude</span><b>提案を作る</b>探した資料だけを根拠にする</li>
      <li class="is-on"><span class="fg-tag">画面</span><b>固定の枠に表示</b>良い点と提案を理由つきで</li>
    </ol>
  </div>
  <p class="fg__note">ベクトル化はAmazon Titan Embeddings、提案の生成はAmazon Bedrock上のClaudeです。モデルは環境変数で切り替えられ、本番に出す前に使えるかを検査します。</p>
</figure>

## 工夫したこと

AIの出力は、毎回同じ形で返るとは限りません。この案件では、出力が崩れたときや失敗したときに、利用者が誤った回答を信じない仕組みを先に作りました。

### AIの失敗を正常な回答に見せない

以前は、検索やAIの処理が失敗しても、決まった文を正常な回答として返す経路がありました。利用者には、AIが記入を確かめたように見えてしまいます。そこで、どの段階の失敗でも503を返し、追跡用のIDを付けるようにしました。画面は再実行を案内し、失敗した結果は保存しません。正常な回答はAIが作ったものだけになり、ログとの照合もIDでできます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">失敗は失敗として画面に出す</span></figcaption>
  <div class="fg__body">
    <div class="fg-compare">
      <div><span class="fg-tag">以前</span><b>失敗を決まった文で返す</b><ul><li>AIの回答と見分けられない</li><li>古いプロンプトでも動き続ける</li><li>原因を回答から追えない</li></ul></div>
      <div><span class="fg-tag">いま</span><b>失敗は503で返す</b><ul><li>追跡用のIDでログと照合する</li><li>画面は再実行を案内する</li><li>失敗した結果は保存しない</li></ul></div>
    </div>
  </div>
</figure>

### 出力を固定のJSONにして型で検査する

画面への出し方として、HTMLをAIに作らせる案も検討しました。この案では、表示の品質が安定しません。そこで画面の枠を先に固定し、AIには良い点1件と提案3件のJSONだけを返させます。受け取った値は型で検査し、提案が3件でなければ不合格にします。形式の誤りと一時的なエラーは、同じ入力で3回まで再試行します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">検査を通った値だけを画面に出す</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">Claude</span><b>回答を返す</b>前後に説明文が付くことがある</li>
      <li><span class="fg-tag">AIのAPI</span><b>JSONを取り出す</b>最初のJSONだけを読む</li>
      <li><span class="fg-tag">AIのAPI</span><b>型で検査する</b>良い点1件と提案3件</li>
      <li class="is-on"><span class="fg-tag">画面</span><b>固定の枠に表示</b>文字列として描画する</li>
    </ol>
  </div>
  <p class="fg__note">検査に通らないときは再試行し、それでも通らなければ図2の503になります。AIが返した文字列は、HTMLとして扱いません。</p>
</figure>

### 編集できるプロンプトに約束事を持たせる

プロンプトは、管理者が画面から編集できる要件でした。編集の内容によっては出力の形が崩れ、画面に表示できなくなります。そこで、出力の形を機械で読める約束事として、プロンプトの本文に書き込みました。有効にするときに約束事と出力例を検査し、合わない版は拒否します。プロンプトはDBで版ごとに管理し、前の版に戻すこともできます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">約束事に合う版だけを有効にする</span></figcaption>
  <div class="fg__body">
    <ol class="fg-states">
      <li><b>下書き</b><i>約束事を検査</i></li>
      <li class="is-on"><b>有効</b><i>次の版を有効に</i></li>
      <li><b>過去の版</b></li>
    </ol>
  </div>
  <p class="fg__note">検査に合わない下書きは、有効にできません。過去の版は、もう一度有効にして戻せます。</p>
</figure>

### 資料の入れ替えを1回の切り替えにする

参照する資料は、管理者が追加や更新をできる要件でした。取り込みが途中で失敗すると、半端な資料で検索が動くおそれがあります。外から受け取るファイルなので、悪意のあるファイルにも備える必要がありました。そこで、ファイルを隔離用の保管場所に置き、ウイルス検査を通ったものだけを取り込みます。取り込んだ資料は準備中の版として作り、公開への切り替えは1回のトランザクションで行います。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">検査を通った資料だけを公開に切り替える</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li class="is-human"><span class="fg-tag">管理者</span><b>ファイルを置く</b>隔離用の保管場所へ</li>
      <li><span class="fg-tag">自動</span><b>ウイルス検査</b>通ったものだけ進む</li>
      <li><span class="fg-tag">自動</span><b>分割と埋め込み</b>800字ごとに分けて準備中へ</li>
      <li class="is-on"><span class="fg-tag">管理者</span><b>公開に切り替える</b>1回のトランザクション</li>
    </ol>
  </div>
  <p class="fg__note">切り替えに失敗したときは、それまで公開していた版が残ります。版ごとに公開を止めることもできます。</p>
</figure>

## 進め方

始めに、お客様のExcelの作業票と画面の案を受け取り、項目を読み解いて設計しました。試行版をお客様に触っていただき、確認票で受けた指摘を順に直しました。誤った指摘は、同じ入力を繰り返し流して型を再現し、プロンプトと検査を直しました。応答の失敗は推測で直さず、開発環境で実測して、推論が出力の上限を使い切ることを原因と特定しました。確認の結果は、確かめたこととまだ確かめていないことに分けて報告しています。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図6</span><span class="fg__ttl">指摘を受けて直し実測で確かめる</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">設計</span><b>作業票を読み解く</b>項目と画面の案から</li>
      <li><span class="fg-tag">開発</span><b>試行版を出す</b>お客様が触れる状態</li>
      <li class="is-human"><span class="fg-tag">お客様</span><b>確認票で指摘</b>気づいた点を返す</li>
      <li class="is-on"><span class="fg-tag">開発</span><b>再現して直す</b>実測で原因を確かめる</li>
    </ol>
  </div>
  <p class="fg__note">主な修正は、開発環境でAPIとDBと画面を通して確かめ、記録を残しました。</p>
</figure>

## 成果と現在の状況

- 危険予知の記入に対して、AIが良い点と改善の提案を返す試行版を作りました
- AIの失敗は再実行の案内として表示し、正常な回答として保存しない仕組みにしました
- プロンプトと参照する資料を、管理者が版で管理して戻せるようにしました
- 開発環境の複数の帳票で、帳票ごとに異なる提案が返ることを確かめました
- 段階は試行版で、本番展開に向けてDBの移行の予行と切り戻しを含む手順を用意しました
