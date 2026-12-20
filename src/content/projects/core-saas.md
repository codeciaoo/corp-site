---
title: "多店舗の事業者向け|業務基幹SaaSの|新規開発"
summary: "多店舗の事業者向けに、店頭業務から分析までを1つにまとめる業務基幹SaaSを新規に開発しています。CodeCiaoは、プロジェクトリードと技術統括を担当しています。"
order: 1
publishedDate: 2026-10-01
category: "業務システム"
role: "プロジェクトリード / 技術統括"
period: "2025年から"
before: "改修できない|パッケージ製品"
after: "自社に合わせて|育てられる基幹SaaS"
figures:
  - { value: "19", unit: "領域", label: "業務領域" }
  - { value: "190", unit: "画面", label: "設計書上の画面数", approx: true }
  - { value: "2.8", unit: "万件", label: "自動テスト", approx: true }
diagram:
  form: "frame"
  caption: "1つの基幹システムにまとめる6つの機能"
  alt: "1つの基幹システムに含まれる、店頭業務、バックオフィス、Web受付、外部アプリ連携、管理画面、分析の6つの機能の一覧。"
  legend: {}
  steps:
    - tag: "構成"
      label: "1つの基幹システム"
      items: ["店頭業務", "バックオフィス", "Web受付", "外部アプリ連携", "管理画面", "分析"]
tags: ["新規開発", "SaaS", "AI駆動開発"]
tech_stacks: ["Java", "Spring Boot", "TypeScript", "React", "Swift", "PostgreSQL", "AWS"]
---

## 案件の概要

多店舗の事業者向けに、予約や会計、在庫を含む業務基幹SaaSを新規に開発しています。既存システムからのデータ移行も範囲に含みます。開発チームの中で、CodeCiaoはプロジェクトリードと技術統括を担当しています。定例の進行から設計、実装、テスト計画までを受け持ちます。現在は開発中で、本番環境は構築済み、利用開始前の段階です。

## 全体の構成

画面は店頭の業務画面とWebの予約受付、メッセージアプリ上のミニアプリの3つです。バックエンドはSpring Bootの1つのアプリケーションで、業務の領域ごとにモジュールを分けています。モジュール間で依存してよい相手は、Spring Modulithで宣言しています。他の領域の表を直接読むSQLは、自動チェックで止めます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">3つの画面が1つのAPIと1つのデータベースを共有する</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">画面</span><b>3つの画面</b>店頭、Web予約、ミニアプリ</li>
      <li><span class="fg-tag">入口</span><b>CDNとWAF</b>外からの通信を受ける</li>
      <li><span class="fg-tag">API</span><b>1つのアプリ</b>領域ごとのモジュールに分割</li>
      <li class="is-on"><span class="fg-tag">データ</span><b>PostgreSQL</b>会社ごとに行を分離</li>
      <li><span class="fg-tag">分析</span><b>分析用のDB</b>業務のDBから自動で複製</li>
    </ol>
  </div>
  <p class="fg__note">APIはECSのコンテナで動かし、データベースはAuroraを使います。</p>
</figure>

## 工夫したこと

この案件では、実装の多くをAIエージェントが書きます。そこで、書き手の注意に頼らずに、間違った書き方を構造と自動チェックで止める方針にしました。

### 同じ判断を1か所に集めて迂回を止める

金額の式や日付の求め方が複数の場所にあると、1か所を直しても別の経路に誤りが残ります。そこで判断を1つの部品に集め、ほかの場所で同じ計算を書くとArchUnitや独自の自動チェックが落ちるようにしました。集める前には今の出力をテストで固定し、動きが変わらないことを確かめます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">判断を1か所に置くと直す場所も1か所になる</span></figcaption>
  <div class="fg__body">
    <div class="fg-compare">
      <div><span class="fg-tag">散らばった判断</span><b>各画面とAPIで計算</b><ul><li>直した経路だけが正しくなる</li><li>新しい経路で同じ誤りが出る</li></ul></div>
      <div><span class="fg-tag">1か所の判断</span><b>1つの部品だけが計算</b><ul><li>直すのは1か所</li><li>ほかの場所の計算は自動チェックが拒否</li></ul></div>
    </div>
  </div>
</figure>

### テナントの分離を何段にも重ねる

複数の会社が同じシステムを使うので、1か所の条件漏れで他社のデータが見えてしまいます。会社はURLや送られた値からは取らず、ログインした利用者から取ります。データベースでは行レベルセキュリティを使い、会社が未設定の接続には0行を返します。アプリの条件が漏れても、データベースが最後に止めます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">会社の範囲は入口で決めてデータベースまで引き継ぐ</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">要求</span><b>ログインした利用者</b>会社をここから取る</li>
      <li><span class="fg-tag">認可</span><b>認可の入口</b>店舗の範囲を値で渡す</li>
      <li><span class="fg-tag">SQL</span><b>範囲の条件</b>1つの部品だけが作る</li>
      <li class="is-on"><span class="fg-tag">DB</span><b>行レベルの制御</b>会社が未設定なら0行</li>
    </ol>
  </div>
  <p class="fg__note">範囲の値を認可の部品の外で作る書き方は、自動チェックが拒否します。</p>
</figure>

### API定義書をコードから出して画面の試験と照合する

画面のテストの模擬応答が実際のAPIと違うと、テストは通るのに本番で画面が壊れます。そこでAPI定義書は手で書かず、コードから統合テストでOpenAPIとして書き出します。画面の型と模擬の照合がこの定義書を基準にするので、ずれは型チェックとテストで見つかります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">コードから出した1つの定義書を画面の型と試験の基準にする</span></figcaption>
  <div class="fg__body">
    <div class="fg-fan">
      <div class="fg-fan__src"><span class="fg-tag">定義</span><b>OpenAPIの定義書</b>バックエンドのコードから書き出す</div>
      <div class="fg-fan__mid"></div>
      <ul class="fg-fan__out"><li><b>TypeScriptの型</b>項目の変更を型チェックで見つける</li><li><b>API呼び出しの関数</b>手書きのfetchを使わない</li><li><b>模擬応答の照合</b>定義にない要求でテストを落とす</li></ul>
    </div>
  </div>
</figure>

### 二重送信を業務IDの一意制約で防ぐ

同じ操作が2回届くと、会計や在庫に実損が出ます。そこで画面が操作ごとの要求IDを付け、サーバーはその一意制約と内容のハッシュを業務と同じトランザクションで保存します。判定がデータベースの制約で決まるので、キャッシュの期限に左右されません。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">同じ要求IDで内容が違えば何もしない</span></figcaption>
  <div class="fg__body">
    <div class="fg-matrix">
      <p class="fg-matrix__y">要求ID（上は同じID / 下は新しいID）</p>
      <div class="fg-matrix__cells">
        <div class="is-on"><span class="fg-tag">同じID / 同じ内容</span><b>前の結果を返す</b>副作用は増えない</div>
        <div class="is-off"><span class="fg-tag">同じID / 違う内容</span><b>409で拒否</b>副作用を足さない</div>
        <div><span class="fg-tag">新しいID / 同じ内容</span><b>新しく実行</b>別の操作として扱う</div>
        <div><span class="fg-tag">新しいID / 違う内容</span><b>新しく実行</b>別の操作として扱う</div>
      </div>
      <p class="fg-matrix__x">業務の内容（左は同じ / 右は違う）</p>
    </div>
  </div>
</figure>

## 進め方

業務ルールは設計書に領域ごとにまとめ、API定義書とテーブル定義書はコードと同じ変更で生成し直します。実装はAIエージェントがworktreeごとに並行して進めます。別のAIのレビューは参考意見とし、エンジニアが根拠を確かめて取り込みます。本番への配備は、人が承認したリリース用のPRのマージでだけ始まります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図6</span><span class="fg__ttl">本番へ出す判断は人が持つ</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">AI</span><b>実装する</b>worktreeごとに並行して書く</li>
      <li><span class="fg-tag">AI</span><b>関係するテスト</b>結果をPRに残す</li>
      <li class="is-human"><span class="fg-tag">人</span><b>確認して取り込む</b>レビューの根拠を確かめる</li>
      <li class="is-on"><span class="fg-tag">自動</span><b>開発環境で確認</b>E2Eテストを流す</li>
      <li class="is-human"><span class="fg-tag">人</span><b>本番へ出す</b>リリース用のPRを承認</li>
    </ol>
  </div>
  <p class="fg__note">総合試験は開発環境で行い、お客様の受入試験は本番環境で行います。</p>
</figure>

移行のコードは本番のコードと分けたモジュールに置き、書き込みの後の検査に失敗すると、その回の移行全体を取り消します。

## 成果と現在の状況

- 現在は開発中で、本番環境は構築済み、利用開始前の段階です
- 業務領域は19、設計書上の画面は約190です
- 自動テストは約2.8万件で、単体、APIの統合、画面、E2Eの層に分けています
- 判断の置き場所、モジュールの境界、テナントの分離を、自動チェックで守っています
- 設計書と手順書を整え、お客様のチームへ引き継げる形にしています

設計とテストの考え方は、[技術考察](/engineering)で詳しく説明しています。
