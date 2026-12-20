---
title: "施設の計測データを|取り込んで見える化する"
summary: "施設のエネルギーと設備の計測データを取り込み、グラフで見られるようにするシステムを開発しました。CodeCiaoは、開発チームの一員としてデータの取り込みとインフラを担当しました。"
order: 7
draft: true
publishedDate: 2026-12-20
category: "業務システム"
role: "ETLの設計と実装 / インフラ構築 / 配備の流れ / 設計書と引き継ぎ文書"
period: "2023年から2024年"
tags: ["業務システム", "ETL", "データ基盤", "IaC"]
tech_stacks: ["Python", "pandas", "SQLAlchemy", "AWS Lambda", "Amazon S3", "PostgreSQL", "Next.js", "AWS App Runner", "AWS CDK", "GitHub Actions"]
---

## 案件の概要

施設のエネルギーと設備の計測データを集めて、グラフで見られるようにするシステムです。計測データはCSVで届くため、それを取り込んでデータベースに入れる処理（ETL）も合わせて作りました。CodeCiaoは開発チームの一員として、ETLの設計と実装、インフラと配備の流れ、設計書を担当しました。システムは、運用の手順書とともにお客様に引き渡しました。続く2期では、設計書とテスト文書の整備と、コードのレビューを担当しました。

## 全体の構成

計測データのCSVがストレージに置かれると、取り込みの処理が動きます。取り込みの処理は列を変換してデータベースに保存し、画面はそのデータをグラフにして表示します。画面とETLは別のリポジトリに分け、どちらもインフラをAWS CDKでコードにしています。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">ファイルが置かれると取り込みから表示までがつながる</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">計測データ</span><b>CSVを置く</b>ストレージに届く</li>
      <li class="is-on"><span class="fg-tag">取り込み</span><b>列を変換する</b>ファイルごとに処理が動く</li>
      <li><span class="fg-tag">データベース</span><b>記録を保存</b>外から入れない場所に置く</li>
      <li><span class="fg-tag">画面</span><b>グラフで表示</b>ブラウザで見る</li>
    </ol>
  </div>
</figure>

## 工夫したこと

### データ源ごとの違いを対応表に分ける

計測データは、データ源ごとに列の名前と並びが違います。列の名前の多くは、計測の項目を表す符号です。そこで「CSVの列からデータベースの列へ」の対応表を、データ源ごとの辞書に分けました。読み込みから保存までは共通の処理にまとめ、ファイル名で使う処理を選びます。データ源を足すときは、対応表とその処理を足せば済みます。この手順も設計書に書きました。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">共通の処理にデータ源ごとの対応表を渡す</span></figcaption>
  <div class="fg__body">
    <div class="fg-fan">
      <div class="fg-fan__src"><span class="fg-tag">共通</span><b>読み込みと保存</b>ストレージから読み、DBへ書く</div>
      <div class="fg-fan__mid"></div>
      <ul class="fg-fan__out"><li><b>データ源Aの対応表</b>列の符号をDBの列に変える</li><li><b>データ源Bの対応表</b>同じ処理に表だけを替えて渡す</li><li><b>新しいデータ源</b>対応表を足して加える</li></ul>
    </div>
  </div>
</figure>

### 同じファイルを2度処理しても行を増やさない

行を足していくだけの書き込みでは、同じファイルを2回処理すると記録が重なります。取り込みでは、時刻や系統の番号のように記録を1つに決める列をキーにしました。書き込みはINSERTとON CONFLICT DO UPDATEで行い、既にある行は更新し、無い行だけを追加します。処理をやり直しても、データベースの中身は同じになります。表ごとの書き込みは1つのトランザクションで行い、途中で失敗したら取り消します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">キーで書き込めばやり直しても結果は同じ</span></figcaption>
  <div class="fg__body">
    <div class="fg-compare">
      <div><span class="fg-tag">行を足すだけ</span><b>2回目で記録が重なる</b><ul><li>同じ時刻の行が2つになる</li><li>集計に重複が入る</li></ul></div>
      <div><span class="fg-tag">キーで書き込む</span><b>2回目は同じ行を更新する</b><ul><li>無い行だけを追加する</li><li>何度やり直しても同じ中身になる</li><li>失敗したら書き込みを取り消す</li></ul></div>
    </div>
  </div>
</figure>

### データベースを外から入れない場所に置く

計測データを置くデータベースは、インターネットから直接つなげない構成にしました。ネットワークを3層に分け、データベースは外へ出られない層に置いています。画面のサーバーは、VPCコネクタを通ってデータベースにつなぎます。開発者が調査や移行でデータベースに入るときは、踏み台へSession Managerでつなぎ、ポート転送を使います。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">奥の層ほど外とつながる範囲を狭くする</span></figcaption>
  <div class="fg__body">
    <ul class="fg-layers">
      <li><span class="fg-layers__bar" style="--w:100%"><b>公開の層</b>NATと踏み台</span><span>外との出入りをここに集める</span></li>
      <li><span class="fg-layers__bar" style="--w:66%"><b>アプリの層</b>VPCコネクタ</span><span>外へは出られるが、外からは入れない</span></li>
      <li><span class="fg-layers__bar" style="--w:33%"><b>データベースの層</b>計測データを置く</span><span>外へも出られない</span></li>
    </ul>
  </div>
  <p class="fg__note">帯の長さは、外とつながる範囲の広さを表します。説明用で、実測の値ではありません。</p>
</figure>

### お客様が運用を続けられる文書を残す

引き渡した後は、お客様の環境とチームでシステムを動かします。設計書はMkDocsのサイトにまとめ、各部分の設計と構築方法を書きました。運用の手順として、構築の前提条件とデータベースの操作手順も書いています。前提条件には、リポジトリをお客様の組織に移し、配備に使う秘密情報を設定する手順を含めました。開発の進め方として、課題の起票やブランチの運用も残しています。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">1つの設計書のサイトで作り方と動かし方を引き継ぐ</span></figcaption>
  <div class="fg__body">
    <div class="fg-fan">
      <div class="fg-fan__src"><span class="fg-tag">引き継ぎ</span><b>設計書のサイト</b>MkDocsで1か所にまとめる</div>
      <div class="fg-fan__mid"></div>
      <ul class="fg-fan__out"><li><b>設計と構築</b>インフラ、DB、ETL、画面</li><li><b>運用</b>前提条件とDBの操作手順</li><li><b>開発</b>課題の起票とブランチの運用</li></ul>
    </div>
  </div>
</figure>

## 進め方

ETLは段階を分けて、取り込むデータ源を広げました。変更はプルリクエストで取り込み、mainに入るとコンテナを作り、画面を自動で更新します。インフラの変更は、画面とETLのそれぞれでCDKから反映します。最後に設計書と手順書をそろえ、お客様に引き渡しました。

## 成果と現在の状況

- システムを、運用の手順書とともにお客様に引き渡しました
- データ源は、対応表と処理を足して加えられます
- 同じファイルを処理し直しても、記録は重なりません
- 続く2期では、設計書とテスト文書の整備とレビューを担当しました
