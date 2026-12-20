---
title: "クラウド環境の発行と|管理を自動化する"
summary: "複数のチームが使うAWSのアカウントと利用者の権限を、Terraformでまとめて管理する基盤です。プルリクエストのマージで新しいアカウントの発行が始まり、変更の履歴はGitに残ります。"
order: 5
publishedDate: 2024-11-30
category: "クラウド基盤"
role: "プロジェクト管理 / インフラ設計 / 構築"
period: "2024年（3か月）"
before: "手作業で行う|環境の発行"
after: "プルリクエストで|発行される環境"
diagram:
  form: "branch"
  caption: "依頼からアカウントの発行まで"
  alt: "担当者がプルリクエストで依頼し、マージされると、開発、ステージング、本番に分かれたアカウントが自動で発行される流れの図。"
  legend: {}
  steps:
    - { tag: "人", label: "プルリクエストを|マージする", solid: true }
    - { tag: "自動", label: "アカウントを|発行する", solid: true }
    - { tag: "環境", label: "用途ごとに|分ける", items: ["開発", "ステージング", "本番"], solid: true }
tags: ["クラウド基盤", "IaC", "アクセス管理"]
tech_stacks: ["AWS", "Terraform", "AWS Control Tower", "Account Factory for Terraform", "AWS Organizations", "IAM Identity Center", "GitHub"]
---

## 案件の概要

複数のチームがAWSを使う組織で、アカウントの発行と利用者の権限をまとめて管理する基盤です。基盤はAWS Control TowerとAccount Factory for Terraform（AFT）で動きます。基盤の初期構築は、チームの別の担当者が進めました。CodeCiaoは、業務システムのアカウントの発行と、そのシステムの権限の追加を担当しました。

## 全体の構成

アカウントの発行は、GitHubに依頼のコードを書いて始めます。マージされるとAFTのパイプラインが動き、新しいアカウントに共通の初期構成が作られます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">マージの後は初期構成まで自動で進む</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">担当者</span><b>依頼を書く</b>名前、所属するOU、タグ</li>
      <li class="is-human"><span class="fg-tag">人</span><b>マージする</b>プルリクエストを確認する</li>
      <li><span class="fg-tag">自動</span><b>パイプラインが動く</b>AFTが依頼を順に処理する</li>
      <li class="is-on"><span class="fg-tag">自動</span><b>初期構成を作る</b>VPC、サブネット、フローログ</li>
    </ol>
  </div>
</figure>

Terraformのstateは、管理用のアカウントのS3に暗号化して置き、DynamoDBのロックで同時の適用を防いでいます。

## 工夫したこと

### 用途ごとにアカウントを分ける

1つのアカウントに開発用と本番用が混ざると、操作する環境を取り違えやすくなります。この基盤では、社内向けと社外向けの案件でOUを分けています。CodeCiaoは、業務システムを環境ごとに3つのアカウントに分けて発行しました。利用者は作業するアカウントを選んで入るので、環境を取り違えにくくなります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">1つのシステムを環境ごとのアカウントに分ける</span></figcaption>
  <div class="fg__body">
    <div class="fg-fan">
      <div class="fg-fan__src"><span class="fg-tag">依頼</span><b>業務システム</b>環境ごとに依頼を書く</div>
      <div class="fg-fan__mid"></div>
      <ul class="fg-fan__out"><li><b>開発のアカウント</b>環境のタグ development</li><li><b>ステージングのアカウント</b>環境のタグ staging</li><li><b>本番のアカウント</b>環境のタグ production</li></ul>
    </div>
  </div>
</figure>

### OUの単位で利用者の権限を割り当てる

アカウントが増えるたびに権限を付け直すと、手間がかかり、付け忘れも起きます。この基盤では、利用者をグループに入れ、グループに許可セットを結び付けています。対象のアカウントは、OUの下にあるものをTerraformが読み出して決めます。コードにはアカウントIDを書かず、アカウント名からIDを引きます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">利用者に直接ではなくグループに権限を付ける</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">人</span><b>利用者</b>コードに名前を書く</li>
      <li><span class="fg-tag">まとまり</span><b>グループ</b>システムごとに作る</li>
      <li><span class="fg-tag">権限</span><b>許可セット</b>付けてよい操作の範囲</li>
      <li class="is-on"><span class="fg-tag">対象</span><b>アカウント</b>OUの下から読み出す</li>
    </ol>
  </div>
  <p class="fg__note">OUの下から読み出すグループでは、OUに入ったアカウントが、Terraformを適用し直すと対象に加わります。</p>
</figure>

### ロールを渡す権限を必要なグループにだけ許す

業務システムをデプロイするときは、サービスにIAMロールを渡す権限（iam:PassRole）が要ります。この権限を全員に付けると、どの利用者もロールを渡せるようになります。CodeCiaoは、この権限を付けるかをフラグで選ぶ形にしました。既定は付けず、フラグを立てたグループにだけ加わります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">ロールを渡す権限は既定で付けない</span></figcaption>
  <div class="fg__body">
    <div class="fg-compare">
      <div><span class="fg-tag">既定のグループ</span><b>PowerUserの権限</b><ul><li>IAM以外のリソースを操作できる</li><li>IAMロールは渡せない</li></ul></div>
      <div><span class="fg-tag">フラグを立てたグループ</span><b>ロールも渡せる</b><ul><li>PowerUserの権限は同じ</li><li>IAMロールをサービスに渡せる</li></ul></div>
    </div>
  </div>
</figure>

### 発行と閉鎖の手順をリポジトリに残す

AFTでは、依頼のコードを消してもアカウントは閉鎖されません。発行のときにAFTが作るSSOのユーザーは、利用者を管理するTerraformと二重になります。チームは、発行の後と閉鎖のときに人が行う作業をリポジトリの手順書に書きました。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">アカウントの閉鎖は4つの作業で終わる</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">1</span><b>依頼を消す</b>コードから消して反映する</li>
      <li><span class="fg-tag">2</span><b>記録を消す</b>AFTの管理用のS3から消す</li>
      <li><span class="fg-tag">3</span><b>管理を外す</b>Control Towerで外す</li>
      <li class="is-on"><span class="fg-tag">4</span><b>閉鎖する</b>AWS Organizationsで閉じる</li>
    </ol>
  </div>
  <p class="fg__note">閉鎖したアカウントは、90日後に完全に閉じられます。発行の後は、AFTが作ったSSOのユーザーを消し、管理用のメールアドレスを決まった形に変えます。</p>
</figure>

## 進め方

アカウントと利用者の追加は、GitHubのプルリクエストで依頼します。CodeCiaoも、担当した業務システムのアカウントと権限をこの流れで追加しました。依頼の書き方と発行の後の作業は、リポジトリの手順書にまとまっています。担当期間中は、チームの別の担当者も同じ手順で追加していました。

## 成果と現在の状況

- アカウントの発行を、プルリクエストのマージから始められます
- 開発、ステージング、本番を別のアカウントに分け、操作する環境を取り違えにくくしています
- 利用者と権限の変更はTerraformのコードで行い、変更の履歴がGitに残ります
- ロールを渡す権限は、必要なグループにだけ付けています
- CodeCiaoが担当した業務システムのアカウントには、予算を超えそうなときに通知する設定を入れました
