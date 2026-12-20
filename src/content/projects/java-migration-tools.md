---
title: "Javaシステムの移行を|調査から変換まで|ツール化する"
summary: "JDKのバージョンアップとJakarta EEへの移行に必要な影響調査、テスト設計、画面の変換を、Claude Codeのプラグインにしました。件数の照合はプログラムが行い、AIの判定には根拠の引用を求めます。"
order: 2
publishedDate: 2026-08-01
category: "移行"
role: "ツールの設計・開発 / 検証の仕組み / 手順書"
period: "2026年"
before: "人手とExcelの|影響調査"
after: "根拠が残り|くり返せる移行の手順"
diagram:
  form: "rings"
  caption: "ツールの実行と3段階の確認"
  alt: "ツールが調査と変換を実行し、その結果をプログラム、レビュー用のAI、担当者の3段階で確かめる図。"
  legend: {}
  steps:
    - { tag: "ツール", label: "調査と変換を|実行する", solid: true }
    - { tag: "プログラム", label: "件数と全件を|照合する", solid: true }
    - { tag: "AI", label: "根拠と妥当性を|レビューする", solid: true }
    - { tag: "担当者", label: "業務への影響を|判断する", solid: true }
tags: ["Java移行", "AI駆動開発", "ツール開発", "テスト設計"]
tech_stacks: ["Java", "Jakarta EE", "Python", "Claude Code", "Amazon Bedrock"]
---

## 案件の概要

JDKのバージョンアップと、Jakarta EE 10への移行に向けた作業をツールにした案件です。対象は長期サポート版の間のバージョンアップで、設計書が古く、古い画面の部品も多く残るシステムでした。影響の調査とテスト設計には、多くの人手がかかっていました。開発はチームで進め、CodeCiaoはツールの設計と開発、検証の仕組み、手順書を担当しました。

## 全体の構成

ツールは、Claude Codeのプラグイン3つとスキル11本でできています。画面の変換は、Struts 1.xのタグをJSTLとELへ置き換えるものです。設計書の復元は、古い設計書をソースから作り直します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">移行の作業を3つのプラグインに分ける</span></figcaption>
  <div class="fg__body">
    <div class="fg-fan">
      <div class="fg-fan__src"><span class="fg-tag">入力</span><b>移行対象のソース</b>JavaのコードとJSP</div>
      <div class="fg-fan__mid"></div>
      <ul class="fg-fan__out"><li><b>非互換の検出とテスト設計</b>調査、分析、検出、テスト設計の4スキル</li><li><b>画面の変換と検証</b>変換器と検証の手順の1スキル</li><li><b>設計書の復元</b>設計書から単体テストまでの6スキル</li></ul>
    </div>
  </div>
</figure>

## 工夫したこと

どのプラグインでも、件数の集計と照合はプログラムが行います。AIの担当はコードの意味を読む判断に限り、業務への影響は最後に担当者が判断します。

### 検出を3層に分けて過剰と見逃しを防ぐ

非互換の一覧のキーワードを並べて検索すると、無関係な行まで大量に当たります。そこで、一覧の「判定方法」に書かれた条件を正規表現にし、検出を3層に分けました。キーワードを並べただけの網羅の層は、判定には使いません。網羅の層にだけ現れる行を読むと、パターンが狭すぎて拾えていない箇所が分かります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">3層の差から見逃しを探す</span></figcaption>
  <div class="fg__body">
    <ul class="fg-layers">
      <li><span class="fg-layers__bar" style="--w:20%"><b>確定</b>該当の条件</span><span>該当として報告する</span></li>
      <li><span class="fg-layers__bar" style="--w:48%"><b>候補</b>条件の論理積</span><span>要確認として報告する</span></li>
      <li class="is-line"><span class="fg-layers__bar" style="--w:100%"><b>網羅</b>キーワードを並べた検索</span><span>判定に使わず、見逃しの確認に使う</span></li>
    </ul>
  </div>
  <p class="fg__note">帯の長さは説明用で、実測の値ではありません。静的に確定できない項目には、確定の層を作りません。</p>
</figure>

### AIの判定を引用と台帳で確かめる

AIが検出を「対象外」とするときは、読んだ行の逐語の引用を必須にしました。引用が今のソースの申告した行に実在するかは、スクリプトが照合します。照合できない除外は集計に入らず、要確認のまま残ります。AIが起こした正規表現と判定は台帳に記録し、入力が同じ項目は次の回に台帳から戻します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">引用が実在する除外だけを残す</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">AI</span><b>対象外と判定する</b>読んだ行を逐語で引用する</li>
      <li><span class="fg-tag">スクリプト</span><b>引用を照合する</b>申告した行に実在するか</li>
      <li class="is-on"><span class="fg-tag">集計</span><b>除外を反映する</b>照合できたものだけ</li>
      <li class="is-on"><span class="fg-tag">台帳</span><b>判定を記録する</b>次の回に同じ答えを戻す</li>
    </ol>
  </div>
  <p class="fg__note">照合できない除外は、要確認として結果に残ります。</p>
</figure>

### テスト設計で全件を読んだ記録を残す

検出の結果を一度にAIへ渡すと、後半を読み飛ばしても気付けません。そこで1行1箇所の台帳を決まった分け方で小分けにし、各行にハッシュを付けました。AIは行ごとに判定と根拠を書き、受け取ったハッシュも返します。スクリプトが全行の記録を照合し、欠けがあればExcelを作らずに止まります。件数はAIに数えさせず、スクリプトが再計算した値だけを載せます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">件数はスクリプトが受け持ち判断はAIが受け持つ</span></figcaption>
  <div class="fg__body">
    <div class="fg-compare">
      <div><span class="fg-tag">スクリプト</span><b>事実をそろえて検証する</b><ul><li>小分けとハッシュの計算</li><li>件数の再計算</li><li>全件の照合とExcelの描画</li></ul></div>
      <div><span class="fg-tag">AI</span><b>意味を読んで判断する</b><ul><li>コードと呼び出し経路を読む</li><li>テストの層を選ぶ</li><li>判断の根拠を書く</li></ul></div>
    </div>
  </div>
  <p class="fg__note">ソースだけでは決められない検出は、理由を付けて未確定として残します。</p>
</figure>

### 画面の変換を新旧2台のサーバーで確かめる

変換をAIに任せると、同じ入力でも結果が揃うとは限りません。変換はJavaで書いた変換器が行い、AIは手順の実行と結果の判定だけを担当します。変換器はビルドのたびに結果を決まった値と照合し、違えば止まります。変換の後は静的検証と画像の比較に加え、変換前と変換後のサーバーに同じ入力を与えて画面を比べます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">変換の正しさを段階を分けて確かめる</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">変換器</span><b>変換する</b>ビルド結果を決まった値と照合</li>
      <li><span class="fg-tag">静的検証</span><b>構文と式を見る</b>変換した全ファイルが対象</li>
      <li><span class="fg-tag">画像</span><b>画素を比べる</b>タグの組み合わせごとに描画</li>
      <li class="is-on"><span class="fg-tag">新旧2台</span><b>画面を比べる</b>同じ入力で表示を突き合わせる</li>
      <li class="is-human"><span class="fg-tag">担当者</span><b>差分を確認する</b>一覧から個別に見る</li>
    </ol>
  </div>
  <p class="fg__note">画像の比較はブラウザがあるとき、新旧2台の比較は指定したときに行います。</p>
</figure>

## 進め方

見積もりの範囲は、チームの会議でPMと決めました。画面の変換は、最も多く使われているタグから全量を数えて評価しました。非互換の調査の結果は、人が作った一覧と突き合わせて手順を直しました。レビューの指摘は、不具合と説明不足、前提の違いと技術的な限界に分けて対応しました。設計書の復元では、公式の設計書との一致率と復元の精度を、別の指標として測ります。引き継ぎ用に、スキルごとの手順書と全体の設計資料を作りました。

## 成果と現在の状況

- 調査からテスト設計までを、同じ手順でくり返せるプラグインとしてチームに配布しました
- 検出と判定の根拠が、引用と台帳としてファイルに残ります
- ツールが判断できない箇所は、要確認や未確定として理由付きで示します
- リリースノートの調査を除く工程は、外部と接続しない環境でも動かせます
- 専用線とAWS PrivateLink経由でAmazon Bedrockにつなぐ構成の手順書を作りました
