// data/ の複数のファイルで使う型

/** 未決のものの仮置き。公開前に data/ を「〔」で検索し、残っていないことを確かめる（要件定義書 9.2）。このファイルは型とコメントに「〔」を含むので、検索から除く */
export type Placeholder = `〔${string}〕`;

/** 外部リンク。https:// で始まるものだけを許す */
export type HttpsUrl = `https://${string}`;
