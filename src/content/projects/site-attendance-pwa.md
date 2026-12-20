---
title: "電波のない現場でも|入退場を記録する"
summary: "施工の現場で働く作業員が、スマートフォンから入場と退場を記録するWebアプリです。電波が届かない場所でも記録でき、管理者は記録から勤怠表を作れます。"
order: 6
draft: true
publishedDate: 2026-12-20
category: "業務システム"
role: "画面と認証の実装 / インフラ構築 / 本番の運用保守"
period: "2024年から"
tags: ["業務システム", "PWA", "オフライン対応", "IaC"]
tech_stacks: ["TypeScript", "Remix", "PWA", "Prisma", "PostgreSQL", "AWS App Runner", "AWS CDK", "GitHub Actions"]
---

## 案件の概要

施工の現場で働く作業員が、スマートフォンから現場ごとの入場と退場を記録するWebアプリです。管理者は記録から勤怠表を作り、CSVで書き出します。現場には電波が届かない場所があるため、接続が切れても記録できることが条件でした。CodeCiaoは開発チームの一員として、画面と認証の実装、インフラ構築と運用保守を担当しました。アプリは2024年から本番環境で使われています。

## 全体の構成

アプリはPWAとして作り、作業員はスマートフォンのホーム画面から開きます。サーバーはコンテナで動かし、データベースは外から直接入れないネットワークに置いています。インフラはAWS CDKでコードにし、開発とデモと本番の環境を同じ定義から作ります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">入退場の記録から勤怠表までを1つのアプリで扱う</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">作業員</span><b>入退場を記録</b>スマートフォンのPWAから</li>
      <li><span class="fg-tag">サーバー</span><b>会社を見分ける</b>アクセス先のサブドメインで</li>
      <li class="is-on"><span class="fg-tag">データベース</span><b>記録を保存</b>外から直接入れない場所に置く</li>
      <li><span class="fg-tag">管理者</span><b>勤怠表を作る</b>CSVで書き出す</li>
    </ol>
  </div>
</figure>

## 工夫したこと

### 接続状態と入退場状態の組で動きを決める

入退場の状態は、オンラインではサーバーが持ち、オフラインでは端末が持ちます。切り替わるときに、どちらの状態を引き継ぐかを決める必要がありました。CodeCiaoは、接続状態と入退場状態の組ごとに、次の状態と処理を遷移表にまとめました。切り替わるときは、直前の接続状態での最新の状態を引き継ぎます。「入場中は別の現場に入場できない」という決まりは、どちらの接続状態でも同じです。表は仕様としてREADMEに残し、実装はチームで行いました。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">入場中は接続状態にかかわらず別の現場に入れない</span></figcaption>
  <div class="fg__body">
    <ol class="fg-states">
      <li><b>現場未選択</b><i>入場する</i></li>
      <li class="is-on"><b>入場中</b><i>退場する</i></li>
      <li><b>退場中</b></li>
    </ol>
  </div>
  <p class="fg__note">退場中からは、別の現場にも入場できます。オフラインから戻ったときは、同期が終わるまで操作を止めます。</p>
</figure>

### 端末の保存とサーバーへの同期を分ける

オフラインのあいだも、作業員は現場の一覧を見て記録する必要があります。サーバーから受け取ったデータは、サービスワーカーのキャッシュに置きます。オフラインで行った入退場とコメントは、端末のローカルストレージに貯めます。接続が戻ると、同期の画面から貯めた操作をまとめてサーバーへ送ります。オフラインで選べる現場は、オンラインのときに開いたことのある現場だけです。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">読むデータと書く操作で置き場所を分ける</span></figcaption>
  <div class="fg__body">
    <div class="fg-matrix">
      <p class="fg-matrix__y">接続状態</p>
      <div class="fg-matrix__cells">
        <div><span class="fg-tag">オンライン / サーバーのデータ</span><b>サーバーから読む</b>最新の現場と記録を表示する</div>
        <div><span class="fg-tag">オンライン / 端末での操作</span><b>その場で送る</b>入退場をサーバーに記録する</div>
        <div class="is-on"><span class="fg-tag">オフライン / サーバーのデータ</span><b>キャッシュから読む</b>開いたことのある現場だけを出す</div>
        <div class="is-on"><span class="fg-tag">オフライン / 端末での操作</span><b>端末に貯める</b>接続が戻ったらまとめて送る</div>
      </div>
      <p class="fg-matrix__x">データの種類（左はサーバーのデータ / 右は端末での操作）</p>
    </div>
  </div>
</figure>

### 会社ごとにデータと決まりを分ける

アプリは複数の会社で使えるように作り、勤怠の決まりは会社ごとに違います。会社ごとにサブドメインを割り当て、ログインのときにアクセス先から会社を判別します。管理画面の操作も会社単位に制限しました。出勤時刻の丸めは会社ごとの設定にし、丸めて遅らせた分を残業時間から差し引きます。日をまたぐ勤務は「翌」を付けて表示します。勤怠の計算は、チームで実装した部分です。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">サブドメインから会社を決め、データと決まりを分ける</span></figcaption>
  <div class="fg__body">
    <div class="fg-fan">
      <div class="fg-fan__src"><span class="fg-tag">入口</span><b>サブドメイン</b>アクセス先で会社を判別する</div>
      <div class="fg-fan__mid"></div>
      <ul class="fg-fan__out"><li><b>利用者と現場</b>会社ごとに分けて持つ</li><li><b>管理画面の権限</b>自社のデータだけを操作する</li><li><b>勤怠の決まり</b>出勤時刻の丸めを設定で持つ</li></ul>
    </div>
  </div>
</figure>

### 本番データの変更を手順書とドライランで進める

運用中には、退職者の利用停止のように、本番のデータを直接直す作業があります。作業の前に計画書を書き、対象と戻し方を決めます。対象の現状をSELECTで確かめてから、トランザクションの中で更新してROLLBACKし、更新件数を見ます。件数が想定と合うときだけ本番で実行し、対象の会社の利用者の件数を前後で比べて記録します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">件数を確かめてから本番のデータを変える</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">1</span><b>計画書を書く</b>対象と戻し方を決める</li>
      <li><span class="fg-tag">2</span><b>現状を確かめる</b>SELECTで対象を見る</li>
      <li><span class="fg-tag">3</span><b>ドライラン</b>ROLLBACKで更新件数を見る</li>
      <li class="is-human"><span class="fg-tag">4</span><b>本番で実行</b>件数が合うときだけCOMMIT</li>
      <li class="is-on"><span class="fg-tag">5</span><b>前後を比べる</b>件数の変化を記録する</li>
    </ol>
  </div>
</figure>

## 進め方

2024年の春に開発を始め、夏に本番の環境と配備の流れを作りました。環境は3つに分け、ブランチごとに配備します。開発の途中で、オフラインの仕様を遷移表に整理し、READMEに残しました。公開の後は、利用者の管理や画面の修正などの運用保守を担当しました。

## 成果と現在の状況

- 2024年から本番環境で使われています
- 電波が届かない場所でも、入退場を記録できます
- 会社ごとに、勤怠の決まりを設定できます
- 本番データの変更は、計画書とドライランを通して行いました
