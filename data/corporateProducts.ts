export type CorporateProduct = {
  id: string;
  title: string;
  category: '社内システム' | 'webサービス';
  summary: string;
  challenge: string;
  capabilities: string[];
  supportedSocialNetworks?: string[];
  thumbnail?: string;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
};

export const corporateProducts: CorporateProduct[] = [
  {
    id: 'fanport',
    title: '同時SNS投稿ツール PORTLINK',
    category: 'webサービス',
    summary: '1つの素材で、複数のSNSに。広報の投稿作業をまとめる。',
    challenge:
      '作品を投稿するたびクリエイターはSNSを開き直し入力している。投稿先が増えるほど、予約や投稿結果を追いづらい。',
    capabilities: [
      'ひとつの画面で投稿を準備し、連携したSNSへまとめて投稿・予約できます。SNSごとの認証や文字数、画像の扱いの違いはシステム側で処理します。',
      '予約投稿はSNSごとに処理し、投稿結果を個別に記録します。一時的な失敗に備え、再試行の仕組みも備えています。',
      '制作実績はポートフォリオにまとめて公開でき、画像に透かしを入れた状態で発信できます。',
    ],
    supportedSocialNetworks: ['X', 'Instagram', 'Threads', 'Bluesky', 'Misskey'],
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
];
