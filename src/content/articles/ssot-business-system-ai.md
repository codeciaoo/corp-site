---
title: "AI時代の業務システムで実践するSSOTの設計 唯一の定義元を一箇所に持つ"
description: "同じ定義を複数の層に書くと、変更のたびに食い違いが起きます。マイグレーションとOpenAPIとEnumから下流を機械的に作る方法と、あえてまとめない判断の基準を紹介します。"
publishedDate: 2026-12-19T15:30:00+09:00
author: "田原 翼"
role: "CodeCiao株式会社 代表"
category: "設計とSSOT"
readingTime: "約12分"
tags: ["AI駆動開発", "SSOT", "OpenAPI", "アーキテクチャ"]
---

AIエージェントを使うと、画面からバックエンドとデータベースまでをまたぐ変更も、短い時間で実装できます。ただ、書き換えたコード全体が整合しているかどうかは別の話です。

この記事の例は、請求書に入金を消し込む架空の業務で、CodeCiaoの案件とは関係がありません。請求書は件名と請求額と状態を持ち、入金は何回かに分けて消し込みます。

たとえば、請求書の件名の文字数の上限を100字から200字へ変えるとします。上限がデータベースの定義・入力の検証・APIの仕様・画面のフォームに別々に書かれていると、AIエージェントはそれを全部見つけて直す必要があります。

CodeCiaoは、多店舗の事業者向けの業務基幹SaaSを開発しています。その開発では、SSOT（Single Source of Truth）の考え方を取り入れています。

狙いは、<strong>一度決めた定義がほかの層へ機械的に伝わる構造</strong>をつくり、AIが毎回正しく判断することに頼らないことです。この記事では、CodeCiaoが運用している4つの仕組みと、あえて一か所にまとめない判断の基準を説明します。

## 問題はコードの重複ではなく知識の重複

SSOTは、同じ知識や制約について、変更する場所を一つに決める考え方です。ほかの場所は、その定義を参照するか、生成で受け取ります。

コードの重複をなくすDRYの原則と混同されがちですが、SSOTが対象にするのは似たコード片だけではありません。件名の上限を、層ごとに並べてみます。

| 層 | 層ごとに定義した場合 |
|---|---|
| データベース | `VARCHAR(100)` |
| バックエンドの検証 | 最大100字 |
| OpenAPIの仕様 | `maxLength: 100` |
| 画面のフォームの検証 | 最大100字 |
| テーブル定義書 | 100字まで |

言語も形式も違うため、見た目では重複したコードに見えません。それでも、5か所が同じ業務の制約を表しています。

画面だけを200字に変えると、入力はできてもAPIが受け付けません。APIだけを変えると、保存するときにデータベースがエラーを返します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図1</span><span class="fg__ttl">画面の上限だけを変えても入力はAPIで止まる</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">画面のフォーム</span><b>200字まで通す</b>上限を200字に変えた</li>
      <li><span class="fg-tag">API</span><b>100字を超えると拒否</b>上限は100字のまま</li>
      <li class="is-off"><span class="fg-tag">データベース</span><b>届かない</b>VARCHAR(100)のまま</li>
    </ol>
  </div>
  <p class="fg__note">破線は、入力が届かない層です。APIの上限だけを変えた場合は、保存するときにデータベースがエラーを返します。</p>
</figure>

困るのは、`100`という値が5回出てくること自体ではありません。<strong>1つの事実を、5つの独立した判断として維持し続けなければならないこと</strong>です。

## マイグレーションと実際のDBから定義書を作る

多店舗の事業者向けの業務基幹SaaSでは、テーブル定義書のうちDBの構造で決まる部分を、人が手で書いていません。

変更する場所は、Flywayのマイグレーションだけです。CodeCiaoは、マイグレーションを使い捨てのPostgreSQLへ適用し、そのカタログから定義書を出力します。カタログからは、列・型・キー・制約・索引・行単位のアクセス制御（RLS）を取り出します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図2</span><span class="fg__ttl">定義書はマイグレーションを適用したDBのカタログから作る</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">変更する場所</span><b>マイグレーション</b>FlywayのSQLとJava</li>
      <li><span class="fg-tag">自動</span><b>使い捨てのDBへ適用</b>適用履歴をソースと突き合わせる</li>
      <li class="is-on"><span class="fg-tag">自動</span><b>テーブル定義書</b>構造の部分だけを生成し、論理名と説明は残す</li>
    </ol>
  </div>
  <p class="fg__note">SQLの文字列は解析せず、適用したあとのカタログを読みます。Javaで書いたマイグレーションの結果も、同じように反映できます。</p>
</figure>

SQLの文字列は、正規表現で解析しません。適用したあとのカタログを読むので、何度も変更を重ねた結果も正しく反映できます。Javaで書いたマイグレーションの結果も同じです。

定義書の鮮度は、いくつかの検査で保っています。ソースのマイグレーションと適用履歴を突き合わせ、適用漏れがあれば検査を失敗させます。生成した結果と今の定義書の差分も検査します。さらに、同じPRで定義書を更新する規約と、定期的な検査を組み合わせています。

機械が正確に書ける構造の部分は生成し、論理名や業務の説明のようにDBの構造から分からない情報は人が書きます。生成する範囲をマーカーで囲み、物理名で突き合わせるので、再生成しても人が書いた説明は消えません。

## Javaの実装からTypeScriptのクライアントを作る

同じ業務基幹SaaSでは、社内APIの契約も、Javaの実装から一方向に生成しています。これは定義書の生成とは別の経路です。DBからAPIのDTOまでを、すべて自動で作っているわけではありません。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図3</span><span class="fg__ttl">1つのOpenAPIの仕様から型と制約とエラーの一覧まで作る</span></figcaption>
  <div class="fg__body">
    <div class="fg-fan">
      <div class="fg-fan__src"><span class="fg-tag">仕様</span><b>OpenAPIのJSON</b>Javaの実装から統合テストで書き出す</div>
      <div class="fg-fan__mid"></div>
      <ul class="fg-fan__out"><li><b>TSの型</b>項目の削除を型の検査で見つける</li><li><b>API関数</b>直接のfetchを書かない</li><li><b>入力の制約</b>画面に上限を手で書かない</li><li><b>Query Keyとエラーの一覧</b>同じ仕様から出力する</li></ul>
    </div>
  </div>
  <p class="fg__note">生成にはOpenAPI Generator（typescript-fetch）を使います。各フロントエンドは、生成物を参照します。</p>
</figure>

たとえば、請求書のレスポンスから項目を1つ消したとします。生成された型を使っていれば、多くの不整合は型チェックで見つかります。人やAIがリポジトリ全体を検索していた作業の一部を、コンパイラが受け持ちます。

同じ仕様からは、型とAPI関数のほかに、入力の制約とQuery Keyとエラーの一覧も出力します。生成物の鮮度と完全性は、次の検査で保っています。

- OpenAPIの仕様のハッシュと生成ファイルを照らし合わせ、古いか欠けていれば再生成する。
- デプロイの前に、生成したクライアントを呼ぶ箇所の型を検査する。
- 構文木と型の情報を使う静的検査で、画面のコードにある手書きの制約を見つける。
- 同じ静的検査で、画面の文言に直接書いた「最大N文字」も見つける。

重複した書式の正規表現と、生成した関数を通さない直接のfetchも、同じように検査しています。

一方で、外部サービスとの連携のように、意図して手で書く仕様もあります。手書きの仕様と生成した仕様の差分は基準値と比べ、ずれが増えないように管理しています。

## DBの定義から検証と画面までつなぐ

CodeCiaoがTypeScriptで開発しているシステムでは、前の2つの仕組みの間をもう一段つないでいます。この構成では、PostgreSQLのマイグレーションを起点に、DBの行の型とZodの項目定義までを生成します。APIのDTOは、生成された項目定義を参照します。

この構成でも、すべてを自動化しているわけではありません。どの項目を公開するか、どんな業務の規則を足すかは、人がDTOとControllerで決めます。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図4</span><span class="fg__ttl">公開する項目と業務の規則は人がDTOとControllerで決める</span></figcaption>
  <div class="fg__body">
    <ol class="fg-flow">
      <li><span class="fg-tag">変更</span><b>SQLの定義</b>列と型と制約を書く</li>
      <li><span class="fg-tag">自動</span><b>適用済みのDB</b>定義書、行の型、項目定義</li>
      <li class="is-human"><span class="fg-tag">人</span><b>APIの実装</b>項目を選び、規則を足す</li>
      <li><span class="fg-tag">自動</span><b>APIの仕様</b>OpenAPIで書き出す</li>
      <li class="is-on"><span class="fg-tag">自動</span><b>クライアント</b>型、呼び出しの関数、入力の検証</li>
    </ol>
  </div>
  <p class="fg__note">DBの情報はtblsとカタログの取得で取り出し、DTOとControllerはNestJSで書きます。TSのクライアントは@hey-api/openapi-tsで作ります。</p>
</figure>

説明用に簡単にしたコードで、流れを見ます。件名の列は、マイグレーションで次のように定義します。

```sql
subject VARCHAR(100) NOT NULL
```

適用済みのDBのカタログから、Kyselyの行の型とZodの項目定義を生成します。

```ts
// コンパイル時の型の検査に使う
interface InvoicesTable {
  subject: string;
}

// 実行時の検証とOpenAPIの出力に使う
const invoiceFields = {
  subject: z.string().max(100),
} as const;
```

DTOは`100`を書き直さず、生成された項目定義を参照します。

```ts
const createInvoiceRequest = z.strictObject({
  subject: invoiceFields.subject.min(1),
});
```

DBの行の型とZodの項目定義は、役割が違います。TypeScriptの型は、実行時に文字列の長さや値の範囲を検査できません。Kyselyの行の型はSQLを組み立てるときの安全を受け持ちます。Zodの項目定義は、実行時の検証とOpenAPIの生成の元になります。

1つの列だけにかかる`CHECK`制約も、読める形に限って項目定義へ反映します。生成の処理は、解釈できない式を読み飛ばさずに止まります。複数の列にまたがる制約はDBとドメイン層が受け持ち、項目定義には入れません。

```sql
status VARCHAR(16) NOT NULL
  CHECK (status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID', 'VOID'))
```

```ts
type InvoiceStatus = z.infer<typeof invoiceFields.status>;
const OPEN_STATUSES = [
  'UNPAID',
  'PARTIALLY_PAID',
] as const satisfies readonly InvoiceStatus[];
```

DBが4種類の状態を許していても、あるAPIは残高のある2種類だけを返すことがあります。その差はバグではなく、公開する範囲の判断です。共通にできる部分だけを参照し、APIごとの絞り込みはコードに明示します。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図5</span><span class="fg__ttl">APIが状態を絞るのは公開する範囲の判断</span></figcaption>
  <div class="fg__body">
    <ul class="fg-layers">
      <li><span class="fg-layers__bar" style="--w:100%"><b>DBと項目定義</b>4種類の状態</span><span>CHECK制約を項目定義へ反映する</span></li>
      <li><span class="fg-layers__bar" style="--w:50%"><b>あるAPIの応答</b>2種類の状態</span><span>残高のあるUNPAIDとPARTIALLY_PAIDに絞る</span></li>
    </ul>
  </div>
  <p class="fg__note">帯の長さは状態の数を表します。2つの差は、共通の型を参照したうえでAPIごとのコードに明示します。</p>
</figure>

CIでは、OpenAPIの仕様を生成し直し、今の仕様との差分をチェックしています。フロントエンドは`@hey-api/openapi-ts`を使い、開発とビルドの前に型と関数を生成します。生成したファイルはコミットしません。

さらに、E2EテストではAJVを使い、実際のレスポンスをOpenAPIの仕様と照らし合わせます。全部のテストを流したときには、契約にある操作や型のうち、一度も確かめていないものも見つかります。

この構成は上流の制約までつないでいますが、いつも向いているとは限りません。既存のDBがある構成や複数のアプリがある構成では、定義書とクライアントの生成を先に別々に整える方が、導入しやすいこともあります。

## Enumの述語からSQLの条件を作る

型や文字数のほかに、業務上の分類や意味も一か所に寄せられます。

例題で、残高が残っている請求書を検索する処理を考えます。Javaの判定とSQLの両方に条件を直接書くと、状態が増えたときに食い違います。

```sql
WHERE status IN ('UNPAID', 'PARTIALLY_PAID')
```

そこでCodeCiaoは、状態の意味をJavaのEnumのメソッドに集め、その述語からSQLの`IN`句を生成しています。次は説明用の疑似コードです。

```java
enum InvoiceStatus {
    UNPAID, PARTIALLY_PAID, PAID, VOID;

    boolean isOpen() {
        return this == UNPAID || this == PARTIALLY_PAID;
    }
}

final class InvoiceStatusSql {
    private static final String OPEN_SET =
        EnumSql.inList(InvoiceStatus.class, InvoiceStatus::isOpen);

    static String open(String alias) {
        return alias + ".status IN " + OPEN_SET;
    }
}
```

`inList`は、Enumの定数を述語で絞り込み、引用符つきの一覧を作ります。該当する定数が0件なら、この関数は例外を投げて壊れたSQLを作らせません。

全額を消し込んでPAIDになった請求書は、この条件から外れます。消込を取り消して残高が戻ると、状態はPARTIALLY_PAIDかUNPAIDになり、再び検索の対象に入ります。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図6</span><span class="fg__ttl">残高のある2つの状態だけが検索の対象になる</span></figcaption>
  <div class="fg__body">
    <ol class="fg-states">
      <li class="is-on"><b>UNPAID</b><i>一部を消し込む</i></li>
      <li class="is-on"><b>PARTIALLY_PAID</b><i>残りを消し込む</i></li>
      <li><b>PAID</b></li>
    </ol>
  </div>
  <p class="fg__note">塗りの2つが、isOpenで検索の対象になる状態です。PAIDとVOIDは対象から外れ、消込を取り消すとPAIDはPARTIALLY_PAIDかUNPAIDに戻ります。</p>
</figure>

「残高のある請求書とは何か」という業務の知識は、<strong>Enumに一度だけ書き、JavaとSQLで共有します</strong>。CodeCiaoは、ほかの状態の判定にも同じ方式を使っています。

ただし、この方式では次の前提を必ず守ります。

- Enumの名前とDBに保存する値が一致していること。
- 文字列の連結は固定のEnumの定数だけに限り、利用者の入力はバインドすること。
- 過去のマイグレーションを、今のEnumに依存させないこと。

あわせて、CodeCiaoは静的検査も運用しています。この検査は、SQLとJavaと画面のコードで、状態の文字列を直接比べている箇所を見つけます。共通の部品を通さずに`inList`を呼んでいる箇所も対象です。ただし構文のパターンから外れた書き方は拾えないため、レビューの補助として使っています。

## 5つの要素を組み合わせる

1つのツールを入れただけでは、整合性は保てません。CodeCiaoは、次の5つを組み合わせています。

| 要素 | 役割 | 見逃しやすい点 |
|---|---|---|
| 唯一の定義元 | 変える場所を1つに決める | 正しい定義が複数あると破綻する |
| 一方向の生成 | 下流へ機械的に伝える | 手で直した部分は再生成で消える |
| 鮮度の検査 | 差分やハッシュで古さを見つける | 実行されない検査は忘れられる |
| 直書きの検出 | 迂回した定義を静的検査で拾う | パターンの外は拾えない |
| 契約テスト | 実際の応答と仕様の一致を確かめる | 業務の正しさまでは確かめられない |

重い検査を毎回流すと、開発が止まりやすくなります。そのためCodeCiaoは、変更の範囲と実行の頻度の釣り合いを見て、各検査をPRのとき・デプロイの前・定期実行のどこに置くかを決めています。

## SSOTは何でもDBに集めることではない

ここまで読むと、すべての制約をDBに置くべきだと思えるかもしれません。ただ、CodeCiaoは何でも一か所に集める設計を目指しているわけではありません。

| 情報の種類 | 変更する場所 |
|---|---|
| DBの物理構造・永続化の制約 | SQLのマイグレーション |
| APIが公開する形・必須の項目 | Controller・DTO |
| 業務上の判定・状態の遷移 | ドメインモデル |
| 論理名・業務の背景や目的 | 設計書・仕様の決定 |
| 画面に固有の表示や操作の制約 | フロントエンド |

二重管理をなくすことと、責務の違う情報を1つのモデルに混ぜることは、別の話です。

たとえば、DBがNULLを許していても、登録のAPIでは必須の項目になることがあります。消込額の合計が請求額を超えないという規則や、複数の取引にまたがる整合性は、1つの列の`CHECK`では表せません。

生成が保証するのは定義元との一致までで、業務の正しさは保証しません。定義元を間違えれば、その誤りも下流へ広がります。CodeCiaoは、定義元のレビューと、生成物とは独立した業務のテストを並行して行います。

<figure class="fg">
  <figcaption class="fg__cap"><span class="fg__no">図7</span><span class="fg__ttl">生成が保証するのは定義元との一致で業務の正しさではない</span></figcaption>
  <div class="fg__body">
    <div class="fg-compare">
      <div><span class="fg-tag">生成で得られる</span><b>定義元との一致</b><ul><li>下流の層が同じ定義を受け取る</li><li>食い違いは型と差分の検査で見つかる</li><li>定義元の誤りも下流へ広がる</li></ul></div>
      <div><span class="fg-tag">別に確かめる</span><b>業務の正しさ</b><ul><li>定義元そのものをレビューする</li><li>生成物とは独立した業務のテストを書く</li></ul></div>
    </div>
  </div>
</figure>

## AIエージェントを使う開発で価値が高まる理由

複数のAIエージェントが並行して作業すると、定義の写しが多いほど、確認の負担が増えます。APIを変えた結果と画面の変更を、人が毎回すべて照らし合わせることになります。

唯一の定義元と生成の向きが決まっていれば、「関連する箇所を全部探して直して」と何度も頼まずに済みます。変更はその定義元から始め、不整合はコンパイラと差分チェックが見つけます。人とAIが覚えておくことが減り、確認の手間も減らしやすくなります。

AIエージェントの作業を検査で確かめる仕組みは、[品質ゲートの設計の記事](/engineering/ai-agent-quality-gate)で説明しています。

手戻りや修正漏れがどれだけ減るかは、CodeCiaoで今後も計測して確かめていきます。

## おわりに

実装が速くなるほど、一度下した正しい判断を書き写さずに済む構造が役に立ちます。CodeCiaoは、情報の種類ごとに定義を置く場所を決め、そこから下流へ機械的に伝える構造をつくっています。

CodeCiaoは、複雑な業務システムの開発と、AIを使った開発体制づくりを支援しています。ITコンサルティング会社とSIerとの協業も受け付けています。

- [サービスを見る](/services)
- [協業のご案内を見る](/partners)
- [技術考察の一覧へ](/engineering)
