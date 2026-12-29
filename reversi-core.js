// ★自動生成ファイル（build-reversi-core.py）：本編ソースから抜き出した食材・特殊カレー判定。直接編集しない。
(function(g){
'use strict';
const ALL_ICON_LIST = ["myimageicon/mayimage01.png","myimageicon/mayimage02.png","myimageicon/mayimage03.png","myimageicon/mayimage04.png","myimageicon/mayimage05.png","myimageicon/mayimage06.png"];
function migrateIconPath(filename) {
    if(!filename) return filename;
    if(filename.indexOf('/') !== -1) return filename; // 既に新形式（フォルダ付き）ならそのまま
    if(/^mayimage0[1-9]\.png$/.test(filename)) return 'myimageicon/' + filename;
    return filename;
}
const masterIngredients = {
    "牛肉": { hp: 120, atk: 40, def: 30, spd: 10, emoji: "🥩", icon: "foods_icon/item_04.svg", shop: 0, desc: "ジューシーで旨味あふれる高級なお肉。HPが大きく上昇する万能なメイン食材！" },
    "牛タン": { hp: 100, atk: 40, def: 55, spd: 15, emoji: "👅", icon: "foods_icon/item_05.svg", shop: 1, desc: "コリコリとした歯ごたえが自慢。肉の中でも抜群のDEFを誇る硬さが武器。" },
    "牛すじ": { hp: 150, atk: 20, def: 50, spd: 5, emoji: "🍢", icon: "foods_icon/item_06.svg", shop: 0, desc: "煮込むことでプルプルになる部位。圧倒的なDEFを誇る、耐久カレーの必須具材。" },
    "チキン": { hp: 90, atk: 45, def: 20, spd: 30, emoji: "🍗", icon: "foods_icon/item_07.svg", shop: 0, desc: "ヘルシーな鶏肉。SPDとATKが優秀。" },
    "唐揚げ": { hp: 80, atk: 60, def: 15, spd: 20, emoji: "💥", icon: "foods_icon/item_42.svg", shop: 0, desc: "カラッと揚がったお肉。最大のATK上昇量を誇る攻撃的具材！" },
    "トンカツ": { hp: 110, atk: 55, def: 35, spd: 10, emoji: "🐷", icon: "foods_icon/item_08.svg", shop: 0, desc: "サクサクの豚カツ。高い攻撃力と防御力を合わせ持つ。" },
    "ウインナー": { hp: 85, atk: 40, def: 25, spd: 25, emoji: "🌭", icon: "foods_icon/item_11.svg", shop: 0, desc: "パリッと弾けるジューシーなソーセージ。攻守のバランスが良い。" },
    "ナス": { hp: 55, atk: 15, def: 30, spd: 15, emoji: "🍆", icon: "foods_icon/item_09.svg", shop: 0, desc: "油とスパイスをよく吸う野菜。組み合わせ次第では『毒カレー』に変貌することも…？" },
    "トマト": { hp: 60, atk: 20, def: 15, spd: 20, emoji: "🍅", icon: "foods_icon/item_41.svg", shop: 0, desc: "爽やかな酸味を加える。程よいスピード感を生み出す。" },
    "レンコン": { hp: 45, atk: 20, def: 40, spd: 10, emoji: "🕸️", icon: "foods_icon/item_02.svg", shop: 0, desc: "シャキシャキした食感。DEFを補強してくれる。" },
    "ジャガイモ": { hp: 50, atk: 5, def: 20, spd: 2, emoji: "🥔", icon: "foods_icon/item_10.svg", shop: 0, desc: "ドロっとしたコクとHPを与えるが、重いのでSPDが落ちる。" },
    "ピーマン": { hp: 55, atk: 20, def: 25, spd: 20, emoji: "🫑", icon: "foods_icon/item_14.svg", shop: 0, desc: "ほろ苦い緑のピーマン。キレのあるスピードと平均的な守備力。" },
    "レーズン": { hp: 15, atk: 20, def: 5, spd: 25, emoji: "🍇", icon: "foods_icon/item_12.svg", shop: 0, desc: "甘酸っぱい隠し味。高いスピードをもたらすが耐久は低い。" },
    "玉ねぎ": { hp: 60, atk: 20, def: 20, spd: 20, emoji: "🧅", icon: "foods_icon/item_13.svg", shop: 0, desc: "すべてのステータスを等しく成長させる。" },
    "にんじん": { hp: 55, atk: 8, def: 18, spd: 8, emoji: "🥕", icon: "foods_icon/item_18.svg", shop: 0, desc: "カレーにまろやかな耐久力をもたらす。" },
    "サバ": { hp: 70, atk: 35, def: 15, spd: 55, emoji: "🐟", icon: "foods_icon/item_33.svg", shop: 0, desc: "群れで素早く泳ぐ回遊魚。抜群のSPDを誇る食材。" },
    "オクラ": { hp: 65, atk: 25, def: 35, spd: 25, emoji: "🫛", icon: "foods_icon/item_01.svg", shop: 0, desc: "刻むことで粘り気が出る野菜。DEFを高める盾となる。" },
    "大根": { hp: 70, atk: 10, def: 35, spd: 5, emoji: "🫚", icon: "foods_icon/item_17.svg", shop: 0, desc: "味が染み込む和の食材。HPの底上げと防衛能力。" },
    "マッシュルーム": { hp: 55, atk: 30, def: 15, spd: 25, emoji: "🍄", icon: "foods_icon/item_22.svg", shop: 0, desc: "帝国を脅かす幻のキノコ。攻撃と素早さが伸びる。" },
    "ひよこ豆": { hp: 75, atk: 20, def: 30, spd: 15, emoji: "🫘", icon: "foods_icon/item_21.svg", shop: 0, desc: "地味ながらカレーに安定した硬さを提供する。" },
    "金箔": { hp: 100, atk: 50, def: 50, spd: 50, emoji: "✨", icon: "foods_icon/item_39.svg", shop: -2, desc: "マハラジャに勝利した者のみが手にできる伝説の超アイテム。" },
    "チーズ": { hp: 70, atk: 20, def: 30, spd: 10, emoji: "🧀", icon: "foods_icon/item_23.svg", shop: 0, desc: "濃厚なコクがカレーに深みをもたらす。HPとDEFを底上げする安定食材。" },
    "イカ": { hp: 45, atk: 40, def: 10, spd: 55, emoji: "🦑", icon: "foods_icon/item_19.svg", shop: 0, desc: "軟体で俊敏な動き。SPDに優れた海の食材。" },
    "小エビ": { hp: 35, atk: 30, def: 10, spd: 60, emoji: "🦐", icon: "foods_icon/item_20.svg", shop: 0, desc: "小ぶりで軽く、跳ねるように素早い。海鮮の中でも最速の食材。" },
    "ホタテ": { hp: 100, atk: 35, def: 55, spd: 20, emoji: "🫧", icon: "foods_icon/item_36.svg", shop: 1, desc: "甘みと旨味が抜群の貝柱。殻に守られた高いHPとDEFが自慢の中級食材。" },
    "ツナ": { hp: 60, atk: 30, def: 15, spd: 55, emoji: "🐠", icon: "foods_icon/item_24.svg", shop: 0, desc: "缶詰でもしっかりコクが出る万能食材。回遊魚らしい優れたSPDを持つ。" },
    // ===== レア食材（QRスキャン低確率入手） =====
    "フルーツトマト":     { hp: 80, atk: 26, def: 20, spd: 8,  emoji: "🍅", icon: "foods_icon/item_54.svg", shop: -3, desc: "完熟トマトの上位品種。旨みが凝縮されたプレミアム食材。" },
    "メークイン":         { hp: 70, atk: 15, def: 35, spd: 3,  emoji: "🥔", icon: "foods_icon/item_55.svg", shop: -3, desc: "滑らかな食感の高品質じゃがいも。煮崩れしにくく濃厚な味わい。" },
    "金時にんじん":       { hp: 75, atk: 10, def: 25, spd: 40, emoji: "🥕", icon: "foods_icon/item_56.svg", shop: -3, desc: "京野菜の一つ、金時にんじん（京人参）。鮮やかな赤みと甘みが特徴の希少品種。素早さを大幅に高める。" },
    "聖護院大根":         { hp: 95, atk: 13, def: 48, spd: 25, emoji: "🫚", icon: "foods_icon/item_57.svg", shop: -3, desc: "京都が誇る丸大根の最高品種。驚異の防御力と高いHPを誇る。" },
    "シャインマスカット": { hp: 45, atk: 50, def: 7,  spd: 38, emoji: "🍇", icon: "foods_icon/item_58.svg", shop: -3, desc: "種なし皮ごと食べられる幻のぶどう。攻撃力と速度が大幅に跳ね上がる。" },
    "新玉ねぎ":           { hp: 80, atk: 32, def: 32, spd: 32, emoji: "🧅", icon: "foods_icon/item_59.svg", shop: -3, desc: "みずみずしい春限定の玉ねぎ。全ステータスが均衡よく大幅アップ。" },
    "クルマエビ":         { hp: 48, atk: 40, def: 40, spd: 80, emoji: "🦐", icon: "foods_icon/item_60.svg", shop: -3, desc: "高級エビの代名詞。弾丸のような速度と堅固な守りを兼ね備える。" },
    "本マグロ":           { hp: 90, atk: 45, def: 20, spd: 65, emoji: "🐠", icon: "foods_icon/item_61.svg", shop: -3, desc: "クロマグロの最高峰。圧倒的な攻撃力とHPを兼ね備える最高級食材。" },
    "賀茂なす":           { hp: 80, atk: 20, def: 50, spd: 10, emoji: "🍆", icon: "foods_icon/item_62.svg", shop: -3, desc: "京野菜の代表格、丸々とした賀茂なす。とろける食感と上品な甘みでHPと防御力を大幅に高める。" },
    "烏骨鶏の卵":         { hp: 100, atk: 25, def: 25, spd: 20, emoji: "🥚", icon: "foods_icon/item_63.svg", shop: -3, desc: "烏骨鶏が産む幻の卵。濃厚なコクと栄養価でHPと攻撃力を大きく高める。" },
    "ポルチーニ":         { hp: 65, atk: 55, def: 20, spd: 35, emoji: "🍄", icon: "foods_icon/item_64.svg", shop: -3, desc: "森の宝石と称される香り高いキノコの王様。攻撃力と素早さを爆発的に高める。" },
    "島バナナ":           { hp: 60, atk: 20, def: 35, spd: 55, emoji: "🍌", icon: "foods_icon/item_65.svg", shop: -3, desc: "南国育ちの濃厚な甘さを持つ小ぶりなバナナ。俊敏な身のこなしと粘り強い守りを与える。" },
    "白花豆":             { hp: 105, atk: 20, def: 45, spd: 10, emoji: "🫘", icon: "foods_icon/item_66.svg", shop: -3, desc: "大粒でホクホクとした極上の高級豆。圧倒的なHPと防御力を誇る。" },
    "ゴルゴンゾーラ":     { hp: 95, atk: 30, def: 50, spd: 15, emoji: "🧀", icon: "foods_icon/item_72.svg", shop: -3, desc: "青カビが織りなす芳醇な香りと濃厚な旨みを持つ最高級チーズ。HPとDEFをさらに大幅に高める。" },
    "高徳りんご":         { hp: 70, atk: 25, def: 25, spd: 55, emoji: "🍎", icon: "foods_icon/item_73.svg", shop: -3, desc: "贈答品にも選ばれる極上の高級りんご。蜜たっぷりの甘さと爽快な歯ごたえで、素早さを大幅に高める。" },
    "赤パプリカ":         { hp: 60, atk: 45, def: 25, spd: 45, emoji: "🔴", icon: "foods_icon/item_15.svg", shop: -3, desc: "完熟の赤いパプリカ。攻撃力と素早さを誇る、ピーマンの上位品種。" },
    "黄パプリカ":         { hp: 90, atk: 20, def: 50, spd: 15, emoji: "🟡", icon: "foods_icon/item_16.svg", shop: -3, desc: "完熟の黄色いパプリカ。抜群のHPと防御力を誇る、ピーマンの上位品種。" },
    "竜田揚げ":           { hp: 85, atk: 72, def: 18, spd: 30, emoji: "🍗", icon: "foods_icon/item_84.svg", shop: -3, desc: "醤油の香ばしさが際立つ、唐揚げの上位互換。さらに高い攻撃力を誇る。" },
    "加賀れんこん":       { hp: 65, atk: 25, def: 60, spd: 15, emoji: "🕸️", icon: "foods_icon/item_85.svg", shop: -3, desc: "加賀の伝統野菜。もっちりとした食感の極上れんこんで、DEFを大きく高める。" },
    "クレソン":           { hp: 50, atk: 65, def: 20, spd: 45, emoji: "🌿", icon: "foods_icon/item_86.svg", shop: -3, desc: "ピリッとした辛みが爽やかな香味野菜。パクチーの上位互換で攻撃力と素早さが高い。" },
    "丸オクラ":           { hp: 90, atk: 35, def: 50, spd: 35, emoji: "🫛", icon: "foods_icon/item_87.svg", shop: -3, desc: "丸みを帯びた大ぶりのオクラ。粘りと旨みが強く、バランスよく全ステータスが高い。" },
    "トロサバ":           { hp: 90, atk: 40, def: 20, spd: 60, emoji: "🐟", icon: "foods_icon/item_88.svg", shop: -3, desc: "脂がたっぷり乗った極上のサバ。高いHPと素早さを兼ね備える。" },
    "アオリイカ":         { hp: 65, atk: 55, def: 15, spd: 75, emoji: "🦑", icon: "foods_icon/item_89.svg", shop: -3, desc: "イカの王様と称される高級イカ。圧倒的な素早さと攻撃力を誇る。" },
    // ===== 秋の味覚イベント「秋の味覚で満腹に！」の旬食材（shop:-5＝イベント食材。ステータスは同系統ノーマル食材の平均。
    // isIngredientAvailable()がfalseを返すので、くじ・QR・報酬などの通常の抽選プールには一切出ない。入手はイベントのQR追加入手のみ） =====
    "ジビエ":   { hp: 106, atk: 43, def: 29, spd: 17, emoji: "🦌", icon: "foods_icon/item_79.svg", shop: -5, desc: "山の恵みをたっぷり蓄えた秋の野趣あふれる肉。秋の味覚イベント限定の旬食材。" },
    "サンマ":   { hp: 52,  atk: 34, def: 12, spd: 56, emoji: "🐟", icon: "foods_icon/item_80.svg", shop: -5, desc: "脂ののった秋の定番の魚。素早さに優れる。秋の味覚イベント限定の旬食材。" },
    "かぼちゃ": { hp: 56,  atk: 21, def: 25, spd: 18, emoji: "🎃", icon: "foods_icon/item_81.svg", shop: -5, desc: "ほくほく甘い秋の野菜。秋の味覚イベント限定の旬食材。" },
    "栗":       { hp: 40,  atk: 17, def: 18, spd: 28, emoji: "🌰", icon: "foods_icon/item_82.svg", shop: -5, desc: "秋の香りのほっくり甘い果実。秋の味覚イベント限定の旬食材。" },
    "銀杏":     { hp: 64,  atk: 27, def: 22, spd: 24, emoji: "🍂", icon: "foods_icon/item_83.svg", shop: -5, desc: "ほろ苦くもちもちの秋の実。秋の味覚イベント限定の旬食材。" },
    "合鴨": { hp: 105, atk: 62, def: 38, spd: 25, emoji: "🦆", icon: "foods_icon/item_40.svg", shop: 1, desc: "上品な脂とコクを持つ鴨肉。あらゆるステータスを高水準で兼ね備える中級肉食材の傑作。" },
    "牡蠣": { hp: 110, atk: 25, def: 70, spd: 15, emoji: "🦪", icon: "foods_icon/item_38.svg", shop: 1, desc: "海のミルクと称される濃厚な旨味。殻のように固く、HPとDEFを強化する守備型食材。" },
    "キャビア": { hp: 50, atk: 90, def: 15, spd: 45, emoji: "🫀", icon: "foods_icon/item_30.svg", shop: 2, desc: "世界三大珍味、最高級の魚卵。凝縮された旨味が圧倒的なATKに変わる、超攻撃型の最高級食材。" },
    "オマール海老": { hp: 95, atk: 55, def: 70, spd: 25, emoji: "🦞", icon: "foods_icon/item_28.svg", shop: 2, desc: "王者の風格を持つ海老の王様。硬い殻に守られたDEFと、王者にふさわしいATKを兼ね備える。" },
    "ズワイガニ": { hp: 110, atk: 30, def: 80, spd: 15, emoji: "🦀", icon: "foods_icon/item_27.svg", shop: 2, desc: "甲殻の王。硬い殻に身を包んだ、圧倒的なDEFを誇る最強の盾食材。" },
    "タマゴ": { hp: 65, atk: 20, def: 15, spd: 15, emoji: "🥚", icon: "foods_icon/item_43.svg", shop: 0, desc: "レンチン玉子撃破で解放された食材。優しい味でバランスの良い具材。" },
    "うずら卵": { hp: 35, atk: 10, def: 10, spd: 40, emoji: "🐣", icon: "foods_icon/item_44.svg", shop: 0, desc: "レンチン玉子撃破で解放された食材。小さくて軽く、すばしっこい一品。" },
    "りんご": { hp: 55, atk: 15, def: 20, spd: 30, emoji: "🍎", icon: "foods_icon/item_45.svg", shop: 0, desc: "カレー天使ぴゃぁ撃破で解放された食材。甘酸っぱい爽やかな具材。" },
    "バナナ": { hp: 50, atk: 15, def: 30, spd: 30, emoji: "🍌", icon: "foods_icon/item_46.svg", shop: 0, desc: "カレー天使ぴゃぁ撃破で解放された食材。優しい甘さでDEFも頼れる一品。" },
    "ハラペーニョ": { hp: 45, atk: 55, def: 15, spd: 25, emoji: "🌶️", icon: "foods_icon/item_47.svg", shop: 0, desc: "悪ガキサタン君撃破で解放された食材。刺激的な辛さで一点突破のATK特化。" },
    "パクチー": { hp: 35, atk: 45, def: 15, spd: 30, emoji: "🌿", icon: "foods_icon/item_48.svg", shop: 0, desc: "悪ガキサタン君撃破で解放された食材。クセが強く好みが分かれる俊敏な香草。" },
    "フォアグラ": { hp: 100, atk: 75, def: 40, spd: 20, emoji: "🍖", icon: "foods_icon/item_49.svg", shop: 2, desc: "世界三大珍味の一つ。濃厚でリッチな味わいが、高いHPとATKに変わる。" },
    "トリュフ": { hp: 65, atk: 80, def: 35, spd: 50, emoji: "🍄‍🟫", icon: "foods_icon/item_50.svg", shop: 2, desc: "世界三大珍味の一つ。少量でも圧倒的な香りを放つ、ATK特化の高級食材。" },
    "ココナッツ": { hp: 90, atk: 35, def: 45, spd: 35, emoji: "🥥", icon: "foods_icon/item_51.svg", shop: 1, desc: "南国育ちのトロピカルな実。バランスの良いステータスを持つ中級食材。" },
    "アスパラガス": { hp: 70, atk: 45, def: 35, spd: 45, emoji: "🥒", icon: "foods_icon/item_52.svg", shop: 1, desc: "すっと伸びるシャキシャキの食感。バットのような形でホームランにも一役買う。" },
    // ===== 咖喱図書館10冊目ボス撃破で解放される新食材 =====
    "ニンニク": { hp: 60, atk: 65, def: 20, spd: 50, emoji: "🧄", icon: "foods_icon/item_67.svg", shop: 1, desc: "パンチのある香りでATKとSPDを高める中級食材。皮が薄い分、守りはやや控えめ。" },
    "パイナップル": { hp: 75, atk: 35, def: 30, spd: 60, emoji: "🍍", icon: "foods_icon/item_68.svg", shop: 1, desc: "南国育ちのみずみずしい甘酸っぱさで抜群のSPDを誇る中級果物。" },
    "タコ": { hp: 80, atk: 30, def: 55, spd: 40, emoji: "🐙", icon: "foods_icon/item_69.svg", shop: 1, desc: "弾力ある身で高いDEFを持ちつつ、8本の足で機敏さも兼ね備える中級海鮮食材。" },
    "ひき肉": { hp: 90, atk: 65, def: 25, spd: 20, emoji: "🥩", icon: "foods_icon/item_70.svg", shop: 1, desc: "旨味が凝縮され火の通りも早い、ATK特化の中級肉食材。" }
};
const masterSpices = {
    "ターメリック":     { mul: "hp",  val: 1.3, name: "黄金の",   emoji: "💛", icon: "foods_icon/item_03.svg", shop: 0, desc: "カレーの黄色を決定づける。HPを1.3倍にする！" },
    "クミン":           { mul: "def", val: 1.4, name: "薫る",     emoji: "🤎", icon: "foods_icon/item_31.svg", shop: 0, desc: "芳香を放ち、全体のDEFを1.4倍に跳ね上げる。" },
    "コリアンダー":     { mul: "hp",  val: 1.2, name: "爽やか緑の", emoji: "💚", icon: "foods_icon/item_25.svg", shop: 0, desc: "爽やかな風味を持ち、HPを1.2倍にする。" },
    "カルダモン":       { mul: "spd", val: 1.5, name: "気高き",   emoji: "🌱", icon: "foods_icon/item_29.svg", shop: 0, desc: "スパイスの女王。SPDを1.5倍にする大人気種。" },
    "シナモン":         { mul: "spd", val: 1.3, name: "甘美な",   emoji: "🪵", icon: "foods_icon/item_26.svg", shop: 0, desc: "甘くエキゾチックな香りの樹皮。SPDを1.3倍にする。" },
    "クローブ":         { mul: "def", val: 1.3, name: "深遠なる", emoji: "📌", icon: "foods_icon/item_32.svg", shop: 0, desc: "しびれるような刺激的な香り。DEFを1.3倍にする！" },
    "ブラックペッパー": { mul: "atk", val: 1.3, name: "刺激の",   emoji: "🖤", icon: "foods_icon/item_35.svg", shop: 0, desc: "シャープな辛味がATKを1.3倍にする。" },
    "チリパウダー":     { mul: "atk", val: 1.3, name: "爆炎の",   emoji: "❤️", icon: "foods_icon/item_34.svg", shop: 0, desc: "燃え盛るような激辛スパイス。ATKを1.3倍に！" },
    "サフラン":         { mul: "atk", val: 1.2, mul2: "spd", val2: 1.3, name: "黄金香る", emoji: "🌼", icon: "foods_icon/item_53.svg", shop: 1, desc: "世界最高額のスパイス。ATKを1.2倍、SPDを1.3倍に引き上げる、珍しい二重効果！" },
    "マンゴーチャツネ": { mul: "hp",  val: 1.5, name: "甘熟の",   emoji: "🥭", icon: "foods_icon/item_37.svg", shop: 2, desc: "甘くトロピカルなインド伝来の秘伝ソース。HPを驚異の1.5倍に引き上げる！" },
    // 咖喱図書館10冊目ボス撃破で解放される新スパイス
    "ガラムマサラ": { mul: "atk", val: 1.2, mul2: "hp", val2: 1.3, name: "芳醇なる", emoji: "🧡", icon: "foods_icon/item_71.svg", shop: 2, desc: "数種のスパイスを合わせた奥深い香り高きミックス。ATKを1.2倍、HPを1.3倍に引き上げる高級スパイス。" },
    // ===== スパイスマミー討伐報酬限定スパイス（分類：特殊。shop:-4＝くじ・QR・各種報酬の抽選プールには一切出ない。
    // isIngredientAvailable()もfalseを返すので、「isIngredientAvailableで絞り込む全ての抽選」からも除外される） =====
    // ステータス倍率(mul/val)は持たず、戦闘中の特殊効果のみ。effectTextは一覧・詳細で倍率表記の代わりに表示する。
    "フェヌグリーク":   { name: "ほろ苦き",   emoji: "🌾", icon: "foods_icon/item_74.svg", shop: -4, skillName: "幻惑耐性", effectText: "幻惑を防ぐ", desc: "スパイスマミーを倒した者だけが手にできる、ほろ苦い香りの種子。" },
    "アジョワン":       { name: "清涼なる",   emoji: "🌿", icon: "foods_icon/item_75.svg", shop: -4, skillName: "毒耐性", effectText: "毒を防ぐ", desc: "スパイスマミーを倒した者だけが手にできる、清涼な香りの種子。" },
    "スターアニス":     { name: "星降る",     emoji: "⭐", icon: "foods_icon/item_76.svg", shop: -4, skillName: "STダウン耐性", effectText: "ステータスダウンを防ぐ", desc: "スパイスマミーを倒した者だけが手にできる、星形の香り高き実。" },
    "ポピーシード":     { name: "つぶつぶの", emoji: "⚫", icon: "foods_icon/item_77.svg", shop: -4, skillName: "特技発生率アップ", effectText: "特定の特技の発生率がアップ", desc: "スパイスマミーを倒した者だけが手にできる、小さな黒い種。" },
    "カイエンペッパー": { name: "燃え立つ",   emoji: "🔥", icon: "foods_icon/item_78.svg", shop: -4, skillName: "Spicy Hit率アップ", effectText: "Spicy Hitの発生率がアップ", desc: "スパイスマミーを倒した者だけが手にできる、燃えるような唐辛子。" }
};
const MAMMY_ONLY_SPICES = ['フェヌグリーク', 'アジョワン', 'スターアニス', 'ポピーシード', 'カイエンペッパー'];
const AUTUMN_FOODS = ['ジビエ', 'サンマ', 'かぼちゃ', '栗', '銀杏'];
const BOSS_UNLOCK_INGREDIENTS = {
    chinUnlocked: ["タマゴ", "うずら卵"],   // レンチン玉子撃破で解放
    angelUnlocked: ["りんご", "バナナ"],     // カレー天使ぴゃぁ撃破で解放
    bratUnlocked: ["ハラペーニョ", "パクチー"] // 悪ガキサタン君撃破で解放
};
const COIN_UNLOCK_INGREDIENTS = {
    midUnlocked: ["ココナッツ", "アスパラガス", "サフラン"], // 中級食材交換で一括解放
    highUnlocked: ["フォアグラ", "トリュフ"] // 高級食材交換で一括解放
};
const LIBRARY_UNLOCK_INGREDIENTS = ["ニンニク", "パイナップル", "タコ", "ひき肉", "ガラムマサラ"];
function getUnlockedBossIngredients() {
    let list = [];
    if(localStorage.getItem('qr_unlock_chin') === '1') list = list.concat(BOSS_UNLOCK_INGREDIENTS.chinUnlocked);
    if(localStorage.getItem('qr_unlock_angel') === '1') list = list.concat(BOSS_UNLOCK_INGREDIENTS.angelUnlocked);
    if(localStorage.getItem('qr_unlock_brat') === '1') list = list.concat(BOSS_UNLOCK_INGREDIENTS.bratUnlocked);
    return list;
}
const SEAFOOD_LIST = ["サンマ","サバ","イカ","小エビ","ホタテ","ツナ","牡蠣","キャビア","オマール海老","ズワイガニ","クルマエビ","本マグロ","タコ","トロサバ","アオリイカ"];
const SEED_LIST = ["かぼちゃ","ピーマン","赤パプリカ","黄パプリカ","オクラ","トマト","ナス","レーズン","レンコン","フルーツトマト","シャインマスカット","賀茂なす","加賀れんこん","丸オクラ"];
const WANPAKU_LIST = ["ジビエ","牛肉","牛タン","牛すじ","チキン","唐揚げ","トンカツ","ウインナー","合鴨","ひき肉","竜田揚げ"];
const RATATOUILLE_LIST = ["ナス","ピーマン","赤パプリカ","黄パプリカ","トマト","マッシュルーム","フルーツトマト","賀茂なす","ポルチーニ"];
const HOMERUN_LIST = ["レンコン","ウインナー","にんじん","大根","アスパラガス","金時にんじん","聖護院大根","加賀れんこん"];
const SHELL_LIST = ["ホタテ","牡蠣"];
const ILLUSION_LIST = ["イカ","タコ","マッシュルーム","アオリイカ","ポルチーニ"];
const ILLUSION_RARE_ALIAS = { "アオリイカ":"イカ", "ポルチーニ":"マッシュルーム" };
function isIngredientAvailable(name) {
    if(AUTUMN_FOODS.indexOf(name) !== -1) return false; // 秋の味覚イベントの旬食材は、イベントのQR追加入手以外の抽選には出さない
    if(MAMMY_ONLY_SPICES.indexOf(name) !== -1) return false; // スパイスマミー討伐限定スパイスは、くじ・QR・報酬などのどの抽選にも出さない
    if(masterIngredients[name] && masterIngredients[name].shop === -3) return true; // レア食材は常に表示
    const allBossIngredients = [...BOSS_UNLOCK_INGREDIENTS.chinUnlocked, ...BOSS_UNLOCK_INGREDIENTS.angelUnlocked, ...BOSS_UNLOCK_INGREDIENTS.bratUnlocked];
    if(allBossIngredients.includes(name)) return getUnlockedBossIngredients().includes(name);
    const allCoinIngredients = [...COIN_UNLOCK_INGREDIENTS.midUnlocked, ...COIN_UNLOCK_INGREDIENTS.highUnlocked];
    if(allCoinIngredients.includes(name)) return getUnlockedCoinIngredients().includes(name);
    if(LIBRARY_UNLOCK_INGREDIENTS.includes(name)) return localStorage.getItem('qr_unlock_library_book10') === '1';
    return true;
}
function getUnlockedCoinIngredients() {
    let list = [];
    if(localStorage.getItem('qr_unlock_coin_mid') === '1') list = list.concat(COIN_UNLOCK_INGREDIENTS.midUnlocked);
    if(localStorage.getItem('qr_unlock_coin_high') === '1') list = list.concat(COIN_UNLOCK_INGREDIENTS.highUnlocked);
    return list;
}
const NINNIKU_HP_BONUS = 50;
const SPECIAL_CURRY_CATALOG = [
    { key:'poison',         statFlag:'gotPoison',         skillFlag:'isPoison',         name:'☠️毒カレー',                    cond:'ナス+（ナスorレーズンorジャガイモor（サバorツナ+大根）' },
    { key:'poisonapple',    statFlag:'gotPoisonApple',    skillFlag:'isPoisonApple',    name:'🍎☠️毒りんごカレー',            cond:'りんご＋ハラペーニョ' },
    { key:'tonton',         statFlag:'gotTonTonTon',      skillFlag:'isTonTonTon',      name:'🐷3匹のわんぱく兄弟',            cond:'トンカツ3個' },
    { key:'tricaviar',      statFlag:'gotTriCaviar',      skillFlag:'isTriCaviar',      name:'👑世界三大珍味',                cond:'キャビア＋フォアグラ＋トリュフ' },
    { key:'kyoyasai',       statFlag:'gotKyoyasai',       skillFlag:'isKyoyasai',       name:'⛩️京野菜カレー',                cond:'聖護院大根＋金時にんじん＋賀茂なす' },
    { key:'margherita',     statFlag:'gotMargherita',     skillFlag:'isMargherita',     name:'🍅マルゲリータ',                cond:'トマト＋チーズ' },
    { key:'illusion',       statFlag:'gotIllusion',       skillFlag:'isIllusion',       name:'🌀幻惑カレー',                  cond:'イカ・タコ・マッシュルームから異なる2種' },
    { key:'sticky',         statFlag:'gotSticky',         skillFlag:'isSticky',         name:'💚ネバネバカレー',              cond:'オクラ＋チーズ' },
    { key:'seed',           statFlag:'gotSeed',           skillFlag:'isSeed',           name:'🌱種連発カレー',                cond:'種飛ばしそうな食材2個' },
    { key:'wanpaku',        statFlag:'gotWanpaku',        skillFlag:'isWanpaku',        name:'🍛わんぱくカレー',              cond:'肉系3個' },
    { key:'ratatouille',    statFlag:'gotRatatouille',    skillFlag:'isRatatouille',    name:'☀️太陽のラタトゥイユカレー',     cond:'ナス・ピーマン・パプリカ・トマト・マッシュルームから異なる3種' },
    { key:'homerun',        statFlag:'gotHomerun',        skillFlag:'isHomerun',        name:'🏏ホームランカレー',            cond:'バットの代わりになりそうな食材2個' },
    { key:'fluffyomelette', statFlag:'gotFluffyOmelette', skillFlag:'isFluffyOmelette', name:'🥚ふわとろオムカレー',          cond:'タマゴ＋（チーズorうずら卵）' },
    { key:'greencurry',     statFlag:'gotGreenCurry',     skillFlag:'isGreenCurry',     name:'🟢激辛エスニック・グリーンカレー', cond:'ハラペーニョ＋（パクチーorココナッツorコリアンダーから2個、重複可）' },
    { key:'kaitate',        statFlag:'gotKaiTate',        skillFlag:'isKaiTate',        name:'🛡️貝の盾カレー',                cond:'（ホタテor牡蠣）＋海鮮食材が合計2種以上' },
    { key:'cheese',         statFlag:'gotCheeseCurry',    skillFlag:'isCheeseCurry',    name:'🧀チーズまみれカレー',          cond:'チーズ3個' },
    { key:'shrimp',         statFlag:'gotShrimpCurry',    skillFlag:'isShrimpCurry',    name:'🍤小えびスピードカレー',        cond:'小エビ3個' },
    { key:'banana',         statFlag:'gotBananaCurry',    skillFlag:'isBananaCurry',    name:'🍌そんなバナナカレー',          cond:'バナナ3個' },
    { key:'gold',           statFlag:'gotGold',           skillFlag:'hasGold',          name:'✨黄金仕立て',                  cond:'金箔を含む' },
    { key:'seafood',        statFlag:'gotSeafood',        skillFlag:'isSeafood',        name:'🌊海鮮',                        cond:'海鮮食材3つ' },
    { key:'hamburg',        statFlag:'gotHamburg',        skillFlag:'isHamburg',        name:'🟤ハンバーグカレー',            cond:'ひき肉＋タマゴ＋玉ねぎ' },
    { key:'pine',           statFlag:'gotPine',           skillFlag:'isPine',           name:'🍍パイナップル論争カレー',      cond:'パイナップル＋（トンカツor唐揚げ）' },
    { key:'keemamush',      statFlag:'gotKeemaMush',      skillFlag:'isKeemaMush',      name:'🍄‍🟫きのこキーマカレー🍄‍🟫',  cond:'（マッシュルームorトリュフ）を2つ（重複可）＋ひき肉' },
    { key:'oden',           statFlag:'gotOden',           skillFlag:'isOden',           name:'🍢熱々おでんカレー🍢',          cond:'牛すじ＋大根＋タマゴ' },
    { key:'ninniku',        statFlag:'gotNinniku',        skillFlag:'isNinniku',        name:'🧄にんにくゴロゴロカレー🧄',    cond:'ニンニク3個' },
    { key:'potesara',       statFlag:'gotPotesara',       skillFlag:'isPotesara',       name:'🥔ほくほくポテサラカレー🥔',    cond:'ジャガイモ＋（ジャガイモ・玉ねぎ・にんじん・りんごから異なる2種）' },
    { key:'aori',           statFlag:'gotAori',           skillFlag:'isAori',           name:'🦑🏏アオリホームランカレー',    cond:'ホームラン食材2種＋アオリイカ' },
    { key:'chana',          statFlag:'gotChana',          skillFlag:'isChana',          name:'🫘チャナマサラカレー',          cond:'ひよこ豆＋トマト＋玉ねぎ' },
    { key:'sandai',         statFlag:'gotSandai',         skillFlag:'isSandai',         name:'🐔親子三代カレー',              cond:'ひよこ豆＋タマゴ＋（チキンor唐揚げ）' },
    { key:'gatling',        statFlag:'gotGatling',        skillFlag:'isGatling',        name:'🐟フィッシュガトリングカレー',  cond:'レンコン＋（サバorツナorサンマ）2個（重複可）' }
];
const CURRY_TYPE_BASELINE = { hp: 70.6, atk: 30.0, def: 25.2, spd: 18.5 };
function getCurryType(hp, atk, def, spd) {
    // 各ステータスを平均値で割って「相対的な強さ」に正規化
    const normalized = {
        hp: hp / CURRY_TYPE_BASELINE.hp,
        atk: atk / CURRY_TYPE_BASELINE.atk,
        def: def / CURRY_TYPE_BASELINE.def,
        spd: spd / CURRY_TYPE_BASELINE.spd
    };
    const entries = Object.entries(normalized); // [['hp',x],['atk',y],...]
    entries.sort((a,b) => b[1] - a[1]);
    const top = entries[0];
    const second = entries[1];
    // 最高値が2位より15%以上高ければその型、僅差ならバランス型
    if(top[1] >= second[1] * 1.15) {
        if(top[0] === 'hp') return 'hp';
        if(top[0] === 'atk') return 'atk';
        if(top[0] === 'def') return 'def';
        if(top[0] === 'spd') return 'spd';
    }
    return 'balance';
}
const CURRY_TYPE_IMAGES = {
    hp: 'currymonster/curry_hp.png',
    atk: 'currymonster/curry_atk.png',
    def: 'currymonster/curry_def.png',
    spd: 'currymonster/curry_spd.png',
    balance: 'currymonster/curry_balance.png'
};
const CURRY_SPECIAL_IMAGES = {
    seafood:        'currymonster/curry_umi.png',
    poison:         'currymonster/curry_poison.png',
    homerun:        'currymonster/curry_homerun.png',
    seed:           'currymonster/curry_tane.png',
    tricaviar:      'currymonster/curry_3daichinmi.png',
    sticky:         'currymonster/curry_nebaneba.png',
    wanpaku:        'currymonster/curry_wanpaku.png',
    tonton:         'currymonster/curry_ton3.png',
    fluffyomelette: 'currymonster/curry_omu.png',
    greencurry:     'currymonster/curry_green.png',
    poisonapple:    'currymonster/curry_dokuringo.png',
    margherita:     'currymonster/curry_maruge.png',
    ratatouille:    'currymonster/curry_sun.png',
    illusion:       'currymonster/curry_genwaku.png',
    kaitate:        'currymonster/curry_kaitate.png',
    kyoyasai:       'currymonster/curry_kyoyasai.png',
    cheese:         'currymonster/curry_cheese.png',
    shrimp:         'currymonster/curry_shrimp.png',
    banana:         'currymonster/curry_banana.png',
    hamburg:        'currymonster/curry_hamburg.png',
    pine:           'currymonster/curry_pine.png',
    keemamush:      'currymonster/curry_keemamush.png',
    oden:           'currymonster/curry_oden.png',
    ninniku:        'currymonster/curry_ninniku.png',
    aori:           'currymonster/curry_aori.png',
    potesara:       'currymonster/curry_potesara.png',
    chana:          'currymonster/curry_cyana.png',
    sandai:         'currymonster/curry_sndai.png',
    gatling:        'currymonster/curry_gatling.png'
};
function getCurryImage(curry) {
    if(!curry) return CURRY_TYPE_IMAGES.balance;
    // 🍤小えびスピードカレーは全食材が海鮮のためisSeafoodも同時にtrueになるが、専用画像を優先させる。
    // 🛡️貝の盾カレーも同じ理由（貝殻＋海鮮食材2種以上）でisSeafoodと重複しうるため、
    // isSeafoodより先に判定して貝の盾の専用画像を優先させる。
    if(curry.isHamburg)        return CURRY_SPECIAL_IMAGES.hamburg;
    if(curry.isKeemaMush)      return CURRY_SPECIAL_IMAGES.keemamush;
    if(curry.isPotesara)       return CURRY_SPECIAL_IMAGES.potesara;
    if(curry.isChana)          return CURRY_SPECIAL_IMAGES.chana;
    if(curry.isSandai)         return CURRY_SPECIAL_IMAGES.sandai;
    if(curry.isAori)           return CURRY_SPECIAL_IMAGES.aori;
    if(curry.isOden)           return CURRY_SPECIAL_IMAGES.oden;
    if(curry.isNinniku)        return CURRY_SPECIAL_IMAGES.ninniku;
    if(curry.isPine)           return CURRY_SPECIAL_IMAGES.pine;
    if(curry.isShrimpCurry)    return CURRY_SPECIAL_IMAGES.shrimp;
    if(curry.isKaiTate)        return CURRY_SPECIAL_IMAGES.kaitate;
    if(curry.isSeafood)        return CURRY_SPECIAL_IMAGES.seafood;
    if(curry.isPoisonApple)    return CURRY_SPECIAL_IMAGES.poisonapple;
    if(curry.isPoison)         return CURRY_SPECIAL_IMAGES.poison;
    if(curry.isKyoyasai)       return CURRY_SPECIAL_IMAGES.kyoyasai;
    if(curry.isCheeseCurry)    return CURRY_SPECIAL_IMAGES.cheese;
    if(curry.isBananaCurry)    return CURRY_SPECIAL_IMAGES.banana;
    if(curry.isHomerun)        return CURRY_SPECIAL_IMAGES.homerun;
    if(curry.isGatling)        return CURRY_SPECIAL_IMAGES.gatling;
    if(curry.isSeed)           return CURRY_SPECIAL_IMAGES.seed;
    if(curry.isTriCaviar)      return CURRY_SPECIAL_IMAGES.tricaviar;
    if(curry.isSticky)         return CURRY_SPECIAL_IMAGES.sticky;
    if(curry.isTonTonTon)      return CURRY_SPECIAL_IMAGES.tonton;
    if(curry.isWanpaku)        return CURRY_SPECIAL_IMAGES.wanpaku;
    if(curry.isFluffyOmelette) return CURRY_SPECIAL_IMAGES.fluffyomelette;
    if(curry.isGreenCurry)     return CURRY_SPECIAL_IMAGES.greencurry;
    if(curry.isMargherita)     return CURRY_SPECIAL_IMAGES.margherita;
    if(curry.isRatatouille)    return CURRY_SPECIAL_IMAGES.ratatouille;
    if(curry.isIllusion)       return CURRY_SPECIAL_IMAGES.illusion;
    return CURRY_TYPE_IMAGES[curry.curryType] || CURRY_TYPE_IMAGES.balance;
}
function buildCurryFromMaterials(materialNames, spiceName) {
    const i1 = materialNames[0] || ""; const i2 = materialNames[1] || ""; const i3 = materialNames[2] || ""; const sp = spiceName || "";
    let hp = (i1?masterIngredients[i1].hp:0)+(i2?masterIngredients[i2].hp:0)+(i3?masterIngredients[i3].hp:0);
    let atk = (i1?masterIngredients[i1].atk:0)+(i2?masterIngredients[i2].atk:0)+(i3?masterIngredients[i3].atk:0);
    let def = (i1?masterIngredients[i1].def:0)+(i2?masterIngredients[i2].def:0)+(i3?masterIngredients[i3].def:0);
    let spd = (i1?masterIngredients[i1].spd:0)+(i2?masterIngredients[i2].spd:0)+(i3?masterIngredients[i3].spd:0);
    // 🫘チャナマサラカレー（スパイスの達人）：条件を満たす時は、スパイスの倍率を+0.3する（3枠すべてを使う条件のため、他の特殊カレーとは重複しない）
    const _a0 = [i1,i2,i3].filter(Boolean);
    const _chanaOK = _a0.length === 3 && _a0.some(x => x === "ひよこ豆" || x === "白花豆") && _a0.some(x => x === "トマト" || x === "フルーツトマト") && _a0.some(x => x === "玉ねぎ" || x === "新玉ねぎ");
    const SPICE_MASTER_BONUS = 0.3;
    let prefix = ""; if(sp){ prefix=masterSpices[sp].name; let mul=masterSpices[sp].mul; let val=masterSpices[sp].val + (_chanaOK ? SPICE_MASTER_BONUS : 0); if(mul==="hp")hp=Math.round(hp*val); if(mul==="atk")atk=Math.round(atk*val); if(mul==="def")def=Math.round(def*val); if(mul==="spd")spd=Math.round(spd*val);
        // サフラン等、2つ目のステータスも同時に上昇する特殊スパイス対応
        let mul2=masterSpices[sp].mul2; let val2=masterSpices[sp].val2 + (_chanaOK ? SPICE_MASTER_BONUS : 0);
        if(mul2){ if(mul2==="hp")hp=Math.round(hp*val2); if(mul2==="atk")atk=Math.round(atk*val2); if(mul2==="def")def=Math.round(def*val2); if(mul2==="spd")spd=Math.round(spd*val2); }
    }
    let acts = [i1,i2,i3].filter(Boolean); let cName = ""; let vis = "";
    let isPoison = false; let hasGold = acts.includes("金箔");
    let countNas = acts.filter(x => x === "ナス" || x === "賀茂なす").length;
    let hasRaisin = acts.includes("レーズン") || acts.includes("シャインマスカット"); let hasSaba = acts.includes("サバ") || acts.includes("トロサバ"); let hasTuna = acts.includes("ツナ") || acts.includes("本マグロ"); let hasDaikon = acts.includes("大根") || acts.includes("聖護院大根"); let hasPotato = acts.includes("ジャガイモ") || acts.includes("メークイン");
    let isMargherita = (acts.includes("トマト") || acts.includes("フルーツトマト")) && (acts.includes("チーズ") || acts.includes("ゴルゴンゾーラ"));
    let isTonTonTon = acts.filter(x => x === "トンカツ").length === 3;
    let isSeafood = acts.length === 3 && acts.every(x => SEAFOOD_LIST.includes(x));
    // 🌀幻惑カレー：イカ・タコ・マッシュルームのうち異なる2種（重複不可＝同じ食材を2個使っても1種としてしかカウントしない）
    let illusionUnique = new Set(acts.filter(x => ILLUSION_LIST.includes(x)).map(x => ILLUSION_RARE_ALIAS[x] || x)).size;
    let isIllusion = illusionUnique >= 2;
    let isSticky = (acts.includes("オクラ") || acts.includes("丸オクラ")) && (acts.includes("チーズ") || acts.includes("ゴルゴンゾーラ"));
    let seedCount = acts.filter(x => SEED_LIST.includes(x)).length;
    let isSeed = seedCount >= 2;
    let wanpakuCount = acts.filter(x => WANPAKU_LIST.includes(x)).length;
    let isWanpaku = acts.length === 3 && wanpakuCount === 3;
    let rataCount = acts.filter(x => RATATOUILLE_LIST.includes(x)).length;
    let rataUnique = new Set(acts.filter(x => RATATOUILLE_LIST.includes(x))).size;
    let isRatatouille = acts.length === 3 && rataCount === 3 && rataUnique === 3;
    let homerunCount = acts.filter(x => HOMERUN_LIST.includes(x)).length;
    let isHomerun = homerunCount >= 2;
    // 🍎☠️毒りんご：りんご＋ハラペーニョ（毒系・最優先グループ）
    let isPoisonApple = (acts.includes("りんご") || acts.includes("高徳りんご")) && acts.includes("ハラペーニョ");
    // 🥚ふわとろオム：タマゴ＋（チーズ or うずら卵）
    let isFluffyOmelette = (acts.includes("タマゴ") || acts.includes("烏骨鶏の卵")) && (acts.includes("チーズ") || acts.includes("ゴルゴンゾーラ") || acts.includes("うずら卵"));
    // 👑世界三大珍味ざます！カレー：キャビア＋フォアグラ＋トリュフ
    let isTriCaviar = acts.includes("キャビア") && acts.includes("フォアグラ") && acts.includes("トリュフ");
    // ⛩️京野菜カレー：聖護院大根＋金時にんじん＋賀茂なす（京の伝統野菜3つ）。常にホームランも併せ持つ
    let isKyoyasai = acts.length === 3 && acts.includes("聖護院大根") && acts.includes("金時にんじん") && acts.includes("賀茂なす");
    // 🟤ハンバーグカレー：ひき肉＋タマゴ＋玉ねぎ（上位互換の烏骨鶏の卵・新玉ねぎでも可）
    let isHamburg = acts.includes("ひき肉") && (acts.includes("タマゴ") || acts.includes("烏骨鶏の卵")) && (acts.includes("玉ねぎ") || acts.includes("新玉ねぎ"));
    // 🍄‍🟫きのこキーマカレー：（マッシュルーム or トリュフ）を2つ（重複可。上位互換のポルチーニでも可）＋ひき肉
    let isKeemaMush = acts.includes("ひき肉") && acts.filter(x => x === "マッシュルーム" || x === "ポルチーニ" || x === "トリュフ").length >= 2;
    // 🍢熱々おでんカレー：牛すじ＋大根＋タマゴ（上位互換の聖護院大根・烏骨鶏の卵でも可）
    let isOden = acts.includes("牛すじ") && (acts.includes("大根") || acts.includes("聖護院大根")) && (acts.includes("タマゴ") || acts.includes("烏骨鶏の卵"));
    // 🧄にんにくゴロゴロカレー：ニンニク3つ（調理完成時にHP+50）
    let isNinniku = acts.filter(x => x === "ニンニク").length === 3;
    // 🦑🏏アオリホームランカレー：ホームラン食材2つ＋アオリイカ（3枠すべて）。特技はホームラン＋打ち返したダメージの50%を相手に返す
    // 🥔ほくほくポテサラカレー：ジャガイモ＋（ジャガイモ・玉ねぎ・にんじん・りんごから2つ）。上位互換（メークイン・新玉ねぎ・金時にんじん・高徳りんご）でも可。特技はほくほくバリア
    const POTESARA_MATERIALS = ["ジャガイモ","メークイン","玉ねぎ","新玉ねぎ","にんじん","金時にんじん","りんご","高徳りんご"];
    // ジャガイモは必須1つ。残り2枠は「ジャガイモ・玉ねぎ・にんじん・りんご」から異なる2種（重複不可。上位互換は同じ種類として数える）
    // ○ ジャガイモ×2＋玉ねぎ／ジャガイモ＋玉ねぎ＋にんじん　× ジャガイモ×3／ジャガイモ＋玉ねぎ×2
    const POTESARA_BASE = { "メークイン":"ジャガイモ", "新玉ねぎ":"玉ねぎ", "金時にんじん":"にんじん", "高徳りんご":"りんご" };
    const _poteTypes = acts.map(x => POTESARA_BASE[x] || x);
    const _poteRest = _poteTypes.slice(); const _potePotato = _poteRest.indexOf("ジャガイモ"); if(_potePotato !== -1) _poteRest.splice(_potePotato, 1);
    let isPotesara = acts.length === 3 && acts.every(x => POTESARA_MATERIALS.includes(x)) && _potePotato !== -1 && _poteRest.length === 2 && _poteRest[0] !== _poteRest[1];
    // 🫘チャナマサラカレー：ひよこ豆(白花豆)＋トマト(フルーツトマト)＋玉ねぎ(新玉ねぎ)を1つずつ。特技「スパイスの達人」（上のスパイス倍率+0.3）
    let isChana = _chanaOK;
    // 🐔親子三代カレー：ひよこ豆(白花豆)＋タマゴ(烏骨鶏の卵)＋チキン/唐揚げ(竜田揚げ)を1つずつ。特技「世代交代」（戦闘開始から5ターン目にATK・DEF×1.3）
    let isSandai = acts.length === 3 && acts.some(x => x === "ひよこ豆" || x === "白花豆") && acts.some(x => x === "タマゴ" || x === "烏骨鶏の卵") && acts.some(x => x === "チキン" || x === "唐揚げ" || x === "竜田揚げ");
    // 🐟フィッシュガトリングカレー：レンコン(加賀れんこん)＋（サバ/トロサバ/ツナ/本マグロ/サンマ）2個（重複可）。特技「ガトリングフィッシュ砲」（種連続発射＋スパイシーヒット率+12%）
    const GATLING_FISH = ["サバ","トロサバ","ツナ","本マグロ","サンマ"];
    let isGatling = acts.length === 3 && acts.filter(x => x === "レンコン" || x === "加賀れんこん").length === 1 && acts.filter(x => GATLING_FISH.includes(x)).length === 2;
    let isAori = acts.length === 3 && acts.includes("アオリイカ") && acts.filter(x => HOMERUN_LIST.includes(x)).length === 2;
    // 🍍パイナップル論争カレー：パイナップル＋（トンカツ or 唐揚げ）
    let isPine = acts.includes("パイナップル") && (acts.includes("トンカツ") || acts.includes("唐揚げ") || acts.includes("竜田揚げ"));
    // 🧀チーズまみれカレー：チーズ3つ（上位互換のゴルゴンゾーラでも可）
    let isCheeseCurry = acts.filter(x => x === "チーズ" || x === "ゴルゴンゾーラ").length === 3;
    // 🍤小えびスピードカレー：小エビ3つ（上位互換のクルマエビでも可）
    let isShrimpCurry = acts.filter(x => x === "小エビ" || x === "クルマエビ").length === 3;
    // 🍌そんなバナナカレー：バナナ3つ（上位互換の島バナナでも可）
    let isBananaCurry = acts.filter(x => x === "バナナ" || x === "島バナナ").length === 3;
    // 🟢激辛エスニック・グリーンカレー：ハラペーニョ＋（パクチー・ココナッツ・コリアンダーから合計2個以上、重複可）
    let pakuchiCount = acts.filter(x => x === "パクチー" || x === "クレソン").length;
    let coconutCount = acts.filter(x => x === "ココナッツ").length;
    let hasCoriander = (sp === "コリアンダー");
    let greenPartnerCount = pakuchiCount + Math.min(coconutCount, 1) + (hasCoriander ? 1 : 0);
    let isGreenCurry = acts.includes("ハラペーニョ") && greenPartnerCount >= 2;
    // 🛡️貝の盾カレー：（ホタテ or 牡蠣）＋海鮮食材がもう1種（＝海鮮食材が合計2種以上、うち1つは貝殻系）
    let hasShell = acts.some(x => SHELL_LIST.includes(x));
    let shieldSeafoodCount = acts.filter(x => SEAFOOD_LIST.includes(x)).length;
    let isKaiTate = hasShell && shieldSeafoodCount >= 3 /* リバーシ専用：貝＋海鮮で3つ必要 */;
    let kaiTateShellName = acts.includes("ホタテ") ? "ホタテ" : "牡蠣";
    // ※マルゲリータの名前・ステータス補正は、ここではまだ付けない。isMargheritaは他の特殊カレー
    // （種連発・わんぱく等）と条件が重複しうる「抽選候補」の1つに過ぎず、実際にマルゲリータが
    // 選ばれなかった場合にまで「マルゲリータ」の名前やボーナスだけが残ってしまうバグの原因になって
    // いたため、名前・ステータス補正は下のexclusiveCandidates抽選で実際に選ばれた時（chosen==="margherita"）
    // にのみ適用する。
    if(acts.length===0){ cName=`${prefix}スパイススープ`; vis="🥣"; } else {
        if(isTonTonTon) {
            cName = "🐷3匹のわんぱく兄弟"; vis = "🐷🐷🐷";
        } else {
            let cnts={}; acts.forEach(x=>cnts[x]=(cnts[x]||0)+1); let body="";
            Object.keys(cnts).forEach(k=>{ if(cnts[k]===3)body+=`トリプル${k}`; else if(cnts[k]===2)body+=`W${k}`; else body+=k; });
            cName=`${prefix}${body}カレー`; vis=acts.map(x=>masterIngredients[x].emoji).join("");
            if(isSeafood) cName = `🌊${cName}🌊`;
        }
    }
    if(isGreenCurry) { hp=Math.round(hp*1.2); atk=Math.round(atk*1.2); def=Math.round(def*1.2); spd=Math.round(spd*1.2); }
    let poisonChosen = null;
    let poisonNasPartner = "";
    if(countNas >= 1 && hasRaisin) { poisonChosen = "poison_nas_partner"; poisonNasPartner = "レーズン"; }
    else if(countNas >= 1 && hasPotato) { poisonChosen = "poison_nas_partner"; poisonNasPartner = "ジャガイモ"; }
    else if((hasSaba || hasTuna) && countNas >= 1 && hasDaikon) poisonChosen = "poison_fish";
    else if(countNas >= 2) poisonChosen = "poison_nas2";
    else if(isPoisonApple) poisonChosen = "poison_apple";
    else if(isTonTonTon) poisonChosen = "tonton"; // 3匹のわんぱく兄弟：わんぱくと条件が重複するため毒同様に最優先扱いする
    else if(isTriCaviar) poisonChosen = "tricaviar"; // 世界三大珍味：3つの高級食材すべてを使う厳しい条件のため最優先扱いする
    else if(isKyoyasai) poisonChosen = "kyoyasai"; // 京野菜カレー：3つのレア京野菜すべてを使う厳しい条件のため最優先扱いする
    else if(isHamburg) poisonChosen = "hamburg"; // ハンバーグカレー：ひき肉・タマゴ・玉ねぎの3つすべてを使う厳しい条件のため最優先扱いする
    else if(isKeemaMush) poisonChosen = "keemamush"; // きのこキーマカレー：3枠すべてを使う厳しい条件のため最優先扱いする
    else if(isOden) poisonChosen = "oden"; // 熱々おでんカレー：3枠すべてを使う厳しい条件のため最優先扱いする
    else if(isChana) poisonChosen = "chana"; // チャナマサラカレー：3枠すべてを使う条件のため最優先扱いする
    else if(isGatling) poisonChosen = "gatling"; // フィッシュガトリングカレー：3枠すべてを使う条件のため最優先扱いする（種連発・海鮮と条件が重複するため）
    else if(isSandai) poisonChosen = "sandai"; // 親子三代カレー：3枠すべてを使う条件のため最優先扱いする
    else if(isPotesara) poisonChosen = "potesara"; // ほくほくポテサラカレー：3枠すべてを使う条件のため最優先扱いする（ホームラン等と条件が重複するため）
    else if(isAori) poisonChosen = "aori"; // アオリホームランカレー：3枠すべてを使う厳しい条件のため最優先扱いする（ホームラン・幻惑と条件が重複するため）
    else if(isNinniku) poisonChosen = "ninniku"; // にんにくゴロゴロカレー：ニンニク3つ（3枠すべて）のため最優先扱いする
    let exclusiveCandidates = [];
    if(!poisonChosen) {
        if(isMargherita) exclusiveCandidates.push("margherita");
        if(isIllusion) exclusiveCandidates.push("illusion");
        if(isSticky) exclusiveCandidates.push("sticky");
        if(isSeed) exclusiveCandidates.push("seed");
        if(isWanpaku) exclusiveCandidates.push("wanpaku");
        if(isRatatouille) exclusiveCandidates.push("ratatouille");
        if(isHomerun) exclusiveCandidates.push("homerun");
        if(isFluffyOmelette) exclusiveCandidates.push("fluffyomelette");
        if(isGreenCurry) exclusiveCandidates.push("greencurry");
        if(isKaiTate) exclusiveCandidates.push("kaitate");
        if(isCheeseCurry) exclusiveCandidates.push("cheese");
        if(isShrimpCurry) exclusiveCandidates.push("shrimp");
        if(isBananaCurry) exclusiveCandidates.push("banana");
        if(isPine) exclusiveCandidates.push("pine");
    }
    const chosen = poisonChosen || (exclusiveCandidates.length > 0 ? exclusiveCandidates[Math.floor(Math.random() * exclusiveCandidates.length)] : null);
    isPoison=false; isMargherita=false; isTonTonTon=false; isIllusion=false; isSticky=false; isSeed=false; isWanpaku=false; isRatatouille=false; isHomerun=false; isPoisonApple=false; isFluffyOmelette=false; isGreenCurry=false; isTriCaviar=false; isKaiTate=false; isKyoyasai=false; isCheeseCurry=false; isShrimpCurry=false; isBananaCurry=false; isHamburg=false; isPine=false; isKeemaMush=false; isOden=false; isNinniku=false; isAori=false; isPotesara=false; isChana=false; isSandai=false; isGatling=false;
    if(chosen === "poison_nas_partner") { cName = `☠️瘴気漂う毒ナス${poisonNasPartner}`; isPoison = true; }
    else if(chosen === "poison_fish") { cName = "☠️デスフィッシュカレー"; isPoison = true; }
    else if(chosen === "poison_nas2") { cName = "☠️怨念のナス毒沼カレー"; isPoison = true; }
    else if(chosen === "poison_apple") {
        const extra = acts.filter(x => x !== "りんご" && x !== "高徳りんご" && x !== "ハラペーニョ");
        cName = `🍎☠️毒りんご${extra.length ? extra[0] : ""}カレー`;
        isPoison = true; isPoisonApple = true;
    }
    else if(chosen === "margherita") {
        const others = acts.filter(x => x !== "トマト" && x !== "フルーツトマト" && x !== "チーズ" && x !== "ゴルゴンゾーラ");
        let body = others.length > 0 ? others.map(x => x).join("") : "";
        cName = `${prefix}マルゲリータ${body ? body + "の" : ""}カレー`;
        isMargherita = true;
        hp=Math.round(hp*1.2); atk=Math.round(atk*1.2); def=Math.round(def*1.2); spd=Math.round(spd*1.2);
    }
    else if(chosen === "tonton") { isTonTonTon = true; }
    else if(chosen === "tricaviar") { cName = "👑世界三大珍味ざます！カレー👑"; isTriCaviar = true; }
    else if(chosen === "kyoyasai") { cName = "⛩️京野菜カレー⛩️"; isKyoyasai = true; isHomerun = true; }
    else if(chosen === "hamburg") { cName = "🟤ハンバーグカレー"; isHamburg = true; }
    else if(chosen === "keemamush") { cName = "🍄‍🟫きのこキーマカレー🍄‍🟫"; isKeemaMush = true; }
    else if(chosen === "potesara") { cName = "🥔ほくほくポテサラカレー🥔"; isPotesara = true; }
    else if(chosen === "chana") { cName = "🫘チャナマサラカレー"; isChana = true; }
    else if(chosen === "gatling") { cName = "🐟フィッシュガトリングカレー"; isGatling = true; isSeed = true; }
    else if(chosen === "sandai") { cName = "🐔親子三代カレー"; isSandai = true; }
    else if(chosen === "aori") { cName = "🦑🏏アオリホームランカレー"; isAori = true; isHomerun = true; }
    else if(chosen === "oden") { cName = "🍢熱々おでんカレー🍢"; isOden = true; }
    else if(chosen === "ninniku") { cName = "🧄にんにくゴロゴロカレー🧄"; isNinniku = true; hp += NINNIKU_HP_BONUS; } // 特技「スタミナアップ」：調理完成時にHP+50
    else if(chosen === "illusion") { cName = `🌀幻惑の${cName}`; isIllusion = true; }
    else if(chosen === "sticky") { cName = `💚ネバネバ${cName}`; isSticky = true; }
    else if(chosen === "seed") { cName = `🌱種連発${cName}`; isSeed = true; }
    else if(chosen === "wanpaku") { cName = `🍛わんぱく${acts.join("")}`; isWanpaku = true; }
    else if(chosen === "ratatouille") { cName = "☀️太陽のラタトゥイユカレー"; isRatatouille = true; }
    else if(chosen === "homerun") { cName = `🏏${cName.replace(/カレー$/, "")}ホームランカレー`; isHomerun = true; }
    else if(chosen === "fluffyomelette") {
        const extra = acts.filter(x => x !== "タマゴ" && x !== "烏骨鶏の卵" && x !== "チーズ" && x !== "ゴルゴンゾーラ" && x !== "うずら卵");
        cName = `🥚ふわとろオム${extra.length ? extra[0] : ""}カレー`;
        isFluffyOmelette = true;
    }
    else if(chosen === "greencurry") { cName = "🟢激辛エスニック・グリーンカレー"; isGreenCurry = true; }
    else if(chosen === "kaitate") { cName = `🛡️${kaiTateShellName}の盾カレー🛡️`; isKaiTate = true; }
    else if(chosen === "cheese") { cName = "🧀チーズまみれカレー🧀"; isCheeseCurry = true; }
    else if(chosen === "shrimp") { cName = "🍤小えびスピードカレー🍤"; isShrimpCurry = true; }
    else if(chosen === "banana") { cName = "🍌そんなバナナカレー🍌"; isBananaCurry = true; }
    else if(chosen === "pine") { cName = "🍍パイナップル論争カレー"; isPine = true; }
    let isCritical = false;
    if(hasGold) { cName = `✨黄金仕立ての${cName}`; }
    if(!hasGold && !isSeafood && Math.random()<0.15){ cName=`💎至高の${cName}`; hp=Math.round(hp*1.4); atk=Math.round(atk*1.4); isCritical = true; }
    const curryType = getCurryType(hp, atk, def, spd);
    return { name: cName, visual: vis, hp: hp, atk: atk, def: def, spd: spd, isPoison, hasGold, isMargherita, isTonTonTon, isSeafood, isIllusion, isSticky, isSeed, isWanpaku, isRatatouille, isHomerun, isPoisonApple, isFluffyOmelette, isGreenCurry, isTriCaviar, isKaiTate, isKyoyasai, isCheeseCurry, isShrimpCurry, isBananaCurry, isHamburg, isPine, isKeemaMush, isOden, isNinniku, isAori, isPotesara, isChana, isSandai, isGatling, isCritical, materials: acts.length ? acts : [], spice: sp || "", curryType: curryType };
}
g.RV_CORE = { masterIngredients, masterSpices, SPECIAL_CURRY_CATALOG, buildCurryFromMaterials, getCurryImage, isIngredientAvailable, SEAFOOD_LIST };
})(window);
