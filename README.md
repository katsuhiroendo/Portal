# こころの小部屋 ― 色・手相・動物でひらく、3つの診断

3つの診断アプリを選んでひらく、入口のページです。デザインは各アプリと同じ世界観（生成り紙 × くすみパステル × 細い金線）でつくっています。

| アプリ | 内容 | 所要時間 |
| --- | --- | --- |
| [いろこころ](https://katsuhiroendo.github.io/ColorEmotion/) | 塗り絵で心をひらく、色彩診断 | 約3分 |
| [てのひら日和](https://katsuhiroendo.github.io/PalmReading/) | 手のひらで心をひらく、手相鑑定 | 約3分 |
| [森の標本室 ANIMA FLORA](https://katsuhiroendo.github.io/AnimalPersonalityTest/) | 99種の動物でひらく、性格診断 | 約4分 |

## 使い方

ビルド不要です。`index.html` をブラウザで開くだけで動きます。

```bash
python3 -m http.server 8790
```

http://localhost:8790 を開いてください。GitHub Pages でもそのまま公開できます。

## 構成

- `index.html` … ページ本体（各アプリへのカード）
- `css/style.css` … いろこころと同じデザイントークン
- `js/ambient.js` … 背景にただよう光の粒（動きを減らす設定では静止）
- `js/sound.js` … BGM（最初の操作で再生、右上で音あり／音なし、診断へ移るときはフェードアウト）
- `audio/namida.mp3` … BGM「涙の結晶」 BGMer（フリーBGM）。96kbps・ラウドネス -20 LUFS に変換
