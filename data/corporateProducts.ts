export type CorporateProduct = {
  id: string;
  title: string;
  category: '社内システム' | 'webサービス';
  summary: string;
  challenge: string;
  challengeHeading?: string;
  capabilitiesHeading?: string;
  capabilities: string[];
  supportedSocialNetworks?: string[];
  socialNetworkNote?: string;
  availabilityNote?: string;
  primaryCta?: { label: string; href: string };
  introVideo?: { src: string; poster: string; label: string };
  thumbnail?: string;
  thumbnailAlt?: string;
  useThumbnailAsSocialImage?: boolean;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
};

export const corporateProducts: CorporateProduct[] = [
  {
    id: 'fanport',
    title: '同時SNS投稿ツール PORTLINK',
    challengeHeading: 'PORTLINKとは',
    capabilitiesHeading: '特徴',
    category: 'webサービス',
    summary: '作品を、もっと多くの人へ。イラストを1回アップロード。選んだSNSにまとめて投稿。',
    challenge:
      '作品を複数のSNSに届けたいけれど、投稿のたびに同じ画像や文章を何度も入力するのは手間がかかります。PORTLINKは、クリエイターの作品発信をひとつの画面にまとめるサービスです。',
    capabilities: [
      '作品画像と投稿文を用意し、連携済みのSNSから投稿先を選ぶだけ。SNSごとに投稿画面を開き直さず、まとめて投稿できます。',
      '公開したい日時を指定して予約投稿。投稿結果もSNSごとに確認できます。',
      '作品には目に見える透かしを追加でき、対応画像には目に見えない電子透かしも設定できます。',
      '投稿作品を自分のポートフォリオにまとめて、制作実績を紹介できます。',
    ],
    supportedSocialNetworks: ['X', 'Instagram', 'Threads', 'Bluesky', 'Misskey'],
    socialNetworkNote: 'SNSごとのアカウント連携が必要です。Instagramなど、一部SNSではアカウント種別や設定に条件があります。',
    primaryCta: { label: 'PORTLINKを使う', href: 'https://rikuari.com/portlink' },
    introVideo: {
      src: '/products/portlink-intro.mp4',
      poster: '/products/portlink-intro-poster.webp',
      label: 'PORTLINKのSNS同時投稿 紹介動画',
    },
    thumbnail: '/products/portlink-thumbnail.png',
    thumbnailWidth: 1200,
    thumbnailHeight: 630,
  },
  {
    id: 'mega-factory',
    title: 'MEGA製作所',
    category: 'webサービス',
    summary: '画像1枚で完成イメージを。製作所には、仕様のそろった注文を。',
    challenge:
      '発注者は完成品を想像できず、白版やカットパスの作成でつまずく。製作所は受注のたびに、サイズや仕様、入稿データを確認するやり取りが発生する。',
    capabilities: [
      '発注者は画像をアップロードし、ブラウザ上の3Dプレビューで、アクリルグッズの見た目を注文前に確認できます。',
      '画像の輪郭からカットパスを生成し、元画像・白版・カットパスを分けた編集可能なPSDを作成します。製作所側で必要に応じて調整できます。',
      '注文に入力されたサイズや数量などから、商品仕様書と発注書を生成します。製作所は、注文条件と入稿データをそろえた状態で確認できます。',
    ],
    thumbnail: '/products/mega-factory-og.webp',
    thumbnailWidth: 1200,
    thumbnailHeight: 630,
  },
  {
    id: 'noats',
    title: 'Noats（ノーツ）',
    category: 'webサービス',
    summary: 'ひとことから、つながる。フォロワー数やバズにとらわれず、同じ趣味や気持ちの人と出会えるサービス。',
    challengeHeading: 'Noatsとは',
    capabilitiesHeading: '特徴',
    challenge:
      'SNSでは、周囲の反応やフォロワー数が気になり、好きなことを自由に発信しづらいことがあります。Noatsは、投稿した言葉をきっかけに、内容や気持ちの近い人と出会える仕組みを研究・開発したサービスです。',
    capabilities: [
      '投稿した言葉から内容や気持ちの近いポストを探索',
      'フォロー機能や一般的なタイムラインに依存しない仕組み',
      '匿名での投稿も可能',
      '自分の興味に合ったポストをおすすめ',
    ],
    availabilityNote: '現在、無料の先行体験版を公開中。',
    primaryCta: { label: 'Noatsを使う', href: 'https://noats.jp' },
    introVideo: {
      src: '/products/noats-intro.mp4',
      poster: '/products/noats-intro-poster.webp',
      label: 'Noatsの探索体験 紹介動画',
    },
    thumbnail: '/products/noats-ogp.png',
    thumbnailAlt: 'Noatsのロゴと「ひとことから、つながる。」',
    useThumbnailAsSocialImage: true,
    thumbnailWidth: 1200,
    thumbnailHeight: 630,
  },
];
