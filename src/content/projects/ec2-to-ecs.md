---
title: "Webサービスの基盤を|止めずに刷新する"
summary: "Webサービスの基盤を、サービスを止めずにコンテナの基盤へ移行しました。デプロイの時間を30分から5分へ短縮し、運用作業を月に約40時間減らしました。"
order: 3
publishedDate: 2024-04-19
category: "クラウド基盤"
role: "プロジェクト管理 / インフラ設計 / 移行計画 / 実装 / 運用改善"
period: "2024年（3か月）"
before: "手作業で運用する|サーバー"
after: "自動で更新できる|コンテナの基盤"
diagram:
  form: "rule"
  caption: "変更から本番への反映まで"
  alt: "担当者がソースを変更すると、自動チェックと人の承認を経て、サービスを止めずに本番へ反映される流れの図。"
  legend: {}
  steps:
    - { tag: "担当者", label: "ソースを|変更する", solid: true }
    - { tag: "自動", label: "ビルドと|検査", solid: true }
    - { tag: "人", label: "本番への反映を|承認する", solid: true }
    - { tag: "自動", label: "止めずに|反映する", solid: true }
bars:
  caption: "デプロイ所要時間"
  alt: "デプロイ所要時間を比較した図。従来の30分から5分へ短縮しました。"
  unit: "分"
  before: 30
  after: 5
tags: ["移行", "クラウド基盤", "CI/CD", "コンテナ化"]
tech_stacks: ["AWS", "ECS", "Fargate", "AWS CDK", "CodePipeline", "Datadog"]
---

## 案件の概要

EC2のサーバーで動いていたWebサービスの基盤を、ECS Fargateのコンテナへ移した案件です。移行前は、OSの更新とセキュリティパッチの適用を担当者が手作業で進めていました。リリースも担当者が手でファイルをアップロードする方式で、操作の誤りによる停止が心配されていました。CodeCiaoは移行の計画から実装、運用の改善までを担当し、移行は完了しています。

## 全体の構成

インフラはCloudFormationとAWS CDKでコードにし、すべての環境で同じコンテナイメージを使います。ソースを変更すると、CodePipelineがビルドからデプロイまでを進めます。途中でイメージを検査し、本番に反映する前には人の承認が要ります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">本番に出す前に検査と承認を通る</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">担当者</span><b>ソースを変更する</b>手でのアップロードをやめる</li>
      <li><span class="fg-tag">自動</span><b>ビルドとテスト</b>全環境で同じイメージを作る</li>
      <li><span class="fg-tag">自動</span><b>イメージを検査する</b>脆弱性と設定の誤り</li>
      <li class="is-human"><span class="fg-tag">人</span><b>反映を承認する</b>本番の前に必ず通る</li>
      <li class="is-on"><span class="fg-tag">自動</span><b>新旧を入れ替える</b>サービスを止めない</li>
    </ol>
  </div>
</figure>

## 工夫したこと

### サーバーの手作業をコンテナの基盤に置き換える

OSの更新とパッチの適用には毎月時間がかかり、作業は特定の担当者に偏っていました。移行先には、サーバーを自分で管理しないECS Fargateを選びました。構成はAWS CDKのコードで持ち、どの環境も同じ手順で作り直せます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">サーバーの面倒を見る作業を手放す</span></figcaption>
  <div class="fg__body">
    <div class="fg-compare">
      <div><span class="fg-tag">これまで</span><b>EC2のサーバー</b><ul><li>OSの更新とパッチを手作業で当てる</li><li>リリースは手でアップロードする</li><li>運用が特定の担当者に頼る</li></ul></div>
      <div><span class="fg-tag">これから</span><b>ECS Fargateのコンテナ</b><ul><li>サーバーの管理はAWSに任せる</li><li>パイプラインがデプロイを進める</li><li>構成をコードで残す</li></ul></div>
    </div>
  </div>
</figure>

### イメージの脆弱性をリリースの前に見つける

リリースのたびに人が脆弱性を確かめると、確認が抜ける回が出ます。この案件では、ECRとAqua Securityで、コンテナイメージの脆弱性と設定の誤りをパイプラインの中で検査します。毎回の変更が、同じ検査を通ってから本番へ進みます。検出したときの確かめ方と対策の手順も文書にまとめました。

### 新旧を並べて動かしてから切り替える

手作業のリリースでは、更新の途中でサービスが止まるおそれがありました。CodeCiaoは、ALBとRoute 53を使ったブルーグリーンデプロイを入れました。通常の更新では、新しいタスクが正常だと確かめてから古いタスクを止めます。大きな更新では、新旧を並べて動かし、安定を確かめてから切り替えます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">正常を確かめるまで古い環境を残す</span></figcaption>
  <div class="fg__body">
    <ol class="fg-states">
      <li><b>旧が稼働</b><i>新を起動する</i></li>
      <li><b>新旧が並行</b><i>正常を確かめて切り替える</i></li>
      <li class="is-on"><b>新が稼働</b></li>
    </ol>
  </div>
  <p class="fg__note">切り替えた後に問題が起きた場合は、すぐに元の環境へ戻せます。</p>
</figure>

### 監視とアラートで担当者への依存を減らす

運用は特定の担当者に頼っていて、その担当者がいないと対応が難しい状態でした。CloudWatchとDatadogでメトリクスを監視し、異常をアラートで知らせる体制を整えました。アクセスが集中したときは、オートスケーリングで処理能力が増えます。

## 進め方

移行は、小さく試してから3つの段階で進めました。最初に小さな検証環境で、動作とデプロイの方式、ヘルスチェックの設定を確かめました。次に社内向けの環境で並行して動かし、設定を調整してから本番を切り替えました。移行で変わる点と利用者に知らせる内容は文書にまとめ、お客様の関係部門と周知の計画を立てました。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">本番の前に2つの環境で確かめる</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">1</span><b>検証環境</b>動作、デプロイ、ヘルスチェック</li>
      <li><span class="fg-tag">2</span><b>社内向けの環境</b>並行して動かし設定を調整</li>
      <li class="is-on"><span class="fg-tag">3</span><b>本番を切り替える</b>すぐ戻せる形で入れ替える</li>
    </ol>
  </div>
</figure>

## 同じ種類の移行で勧める進め方

ここからは、この案件の記録ではなく、同じ種類の移行でCodeCiaoが勧める進め方です。切り替えは、ロードバランサーで新しい環境へ流す割合を少しずつ増やす方式を基本にします。切り戻す条件は、エラーの割合とヘルスチェックの結果で先に決めておきます。セッションやアップロードされたファイルのように、サーバーの中に残る状態は、移行の前に外の保管場所へ移します。古い環境は、新しい環境の安定を確かめるまで残します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">戻す条件を先に決めてから少しずつ切り替える</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">準備</span><b>状態を外へ移す</b>セッションとファイル</li>
      <li><span class="fg-tag">切り替え</span><b>一部だけ流す</b>新しい環境へ少しずつ</li>
      <li><span class="fg-tag">監視</span><b>条件を見張る</b>エラーの割合とヘルスチェック</li>
      <li class="is-human"><span class="fg-tag">人</span><b>進めるか戻すか</b>条件に当たれば戻す</li>
      <li class="is-on"><span class="fg-tag">完了</span><b>古い環境を止める</b>安定を確かめてから</li>
    </ol>
  </div>
  <p class="fg__note">一般的な進め方の模式図です。この案件の記録ではありません。</p>
</figure>

## 成果と現在の状況

- デプロイの時間を30分から5分へ短縮しました
- OSの更新などの運用作業を月に約40時間減らしました
- 新旧を入れ替える形のため、サービスを止めずに更新できます
- アクセスが集中したときは、処理能力が自動で増えます
- 移行は完了しています
