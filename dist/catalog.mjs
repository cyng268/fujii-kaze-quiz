// Song-level catalog, checked against the linked releases on 2026-12-09.
// Editions, remixes and live recordings of the same song share one answer.
function releaseTracks(release, source, tracks) {
  return tracks.map(([id, title, ...aliases]) => ({ id, title, release, source, aliases }));
}

const official = "https://fujiikaze.com/music/";

export const songs = [
  ...releaseTracks("HELP EVER HURT NEVER", official + "help-ever-hurt-never/", [
    ["nan-nan", "何なんw", "なんなん", "なんなんw", "何なん", "Nan-Nan"],
    ["mo-eh-wa", "もうええわ", "Mo-Eh-Wa", "Mou Ee Wa", "Interlude II Mo-Eh-Wa"],
    ["yasashisa", "優しさ", "やさしさ", "Yasashisa"],
    ["kiri-ga-naikara", "キリがないから", "きりがないから", "Kiri Ga Naikara"],
    ["tsumi-no-kaori", "罪の香り", "つみのかおり", "Tsumi No Kaori"],
    ["cho-si-noccha-te", "調子のっちゃって", "ちょうしのっちゃって", "Cho Si Noccha Te", "Choushi Nocchatte", "Choshi Nocchatte"],
    ["tokuninai", "特にない", "とくにない", "Tokuninai"],
    ["shinunoga-e-wa", "死ぬのがいいわ", "しぬのがいいわ", "Shinunoga E-Wa", "Shinu no ga ii wa"],
    ["kazeyo", "風よ", "かぜよ", "Kazeyo"],
    ["sayonara-baby", "さよならべいべ", "SAYONARA Baby", "Sayonara Beibe"],
    ["kaerou", "帰ろう", "かえろう", "Kaerou", "Kaero"]
  ]),
  ...releaseTracks("LOVE ALL SERVE ALL", official + "love_all_serve_all/", [
    ["kirari", "きらり", "Kirari"],
    ["matsuri", "まつり", "祭り", "Matsuri"],
    ["hedemo-ne-yo", "へでもねーよ", "へでもねえよ", "Hedemo Ne-Yo", "Hedemo Neeyo"],
    ["yaba", "やば。", "やば", "YABA"],
    ["mo-eh-yo", "燃えよ", "もえよ", "MO-EH-YO", "Moeyo", "Ignite"],
    ["garden", "ガーデン", "がーでん", "Garden"],
    ["damn", "damn", "ダム"],
    ["lonely-rhapsody", "ロンリーラプソディ", "ろんりーらぷそでぃ", "Lonely Rhapsody"],
    ["bye-for-now", "それでは、", "それでは", "Soredewa", "Bye for now"],
    ["seishun-sick", "青春病", "せいしゅんびょう", "Seishun Sick", "Seishunbyou", "Seishunbyo"],
    ["tabiji", "旅路", "たびじ", "Tabiji"]
  ]),
  ...releaseTracks("Pre: Prema", official + "pre_prema/", [
    ["grace", "grace", "グレイス", "グレース", "summer grace"],
    ["feelin-good", "Feelin’ Go(o)d", "Feelin' Good", "Feeling Good", "Feelin' God", "フィーリングッド"],
    ["workin-hard", "Workin’ Hard", "Working Hard", "ワーキンハード"],
    ["its-alright", "It’s Alright", "It's All Right", "イッツオールライト"],
    ["hana", "花", "はな", "Hana", "Flower"],
    ["michi-teyu-ku", "満ちてゆく", "みちてゆく", "Michi Teyu Ku", "Overflowing"],
    ["masshiro", "真っ白", "まっしろ", "Masshiro", "Pure White"]
  ]),
  ...releaseTracks("Prema", official + "prema/", [
    ["casket-girl", "Casket Girl", "キャスケットガール"],
    ["i-need-u-back", "I Need U Back", "I Need You Back", "アイニードユーバック"],
    ["hachiko", "Hachikō", "Hachiko", "Hachikou", "ハチ公", "はちこう"],
    ["love-like-this", "Love Like This", "ラブライクディス"],
    ["prema", "Prema", "プレマ"],
    ["it-aint-over", "It Ain’t Over", "イットエイントオーバー"],
    ["you", "You", "ユー", "You feat. UMI", "You featuring UMI"],
    ["okay-goodbye", "Okay, Goodbye", "OK Goodbye", "オーケーグッバイ"],
    ["forever-young", "Forever Young", "フォーエバーヤング"]
  ]),
  ...releaseTracks("2026 World Baseball Classic", official + "2026_world_baseball_classic/", [
    ["my-place", "My Place", "マイプレイス"]
  ]),
  ...releaseTracks("Comets＋Gold", official + "comets-gold/", [
    ["comets-gold", "Comets＋Gold", "Comets and Gold", "Comets Gold", "コメッツアンドゴールド"]
  ]),
  ...releaseTracks("HELP EVER HURT COVER", official + "help_ever_hurt_cover/", [
    ["close-to-you", "Close To You", "(They Long to Be) Close to You", "遥かなる影", "クローストゥユー"],
    ["shape-of-you", "Shape Of You", "シェイプオブユー"],
    ["back-stabbers", "Back Stabbers", "裏切り者のテーマ", "バックスタバーズ"],
    ["alfie", "Alfie", "アルフィー"],
    ["be-alright", "Be Alright", "ビーオールライト"],
    ["beat-it", "Beat It", "今夜はビートイット", "ビートイット"],
    ["dont-let-me-be-misunderstood", "Don’t Let Me Be Misunderstood", "悲しき願い"],
    ["my-eyes-adored-you", "My Eyes Adored You", "瞳の面影"],
    ["shake-it-off", "Shake It Off", "シェイクイットオフ"],
    ["stronger-than-me", "Stronger Than Me", "ストロンガーザンミー"],
    ["time-after-time", "Time After Time", "タイムアフタータイム"]
  ]),
  ...releaseTracks("LOVE ALL COVER ALL", official + "love_all_cover_all/", [
    ["sunny", "Sunny", "サニー"],
    ["no-tears-left-to-cry", "No Tears Left To Cry", "ノーティアーズレフトトゥクライ"],
    ["hot-stuff", "Hot Stuff", "ホットスタッフ"],
    ["sorry", "Sorry", "ソーリー"],
    ["good-as-hell", "Good As Hell", "グッドアズヘル"],
    ["just-the-two-of-us", "Just the Two of Us", "クリスタルの恋人たち", "ジャストザトゥーオブアス"],
    ["weak", "Weak", "ウィーク"],
    ["overprotected", "Overprotected", "オーヴァープロテクテッド"],
    ["teenage-dream", "Teenage Dream", "ティーンエイジドリーム"],
    ["eh-eh", "Eh, Eh", "Eh Eh (Nothing Else I Can Say)", "エイエイ"],
    ["circles", "Circles", "サークルズ"]
  ]),
  ...releaseTracks("NAN-NAN SHOW 2020", official + "fujii_kaze_nan-nan_show_2020_help_ever_hurt_never/", [
    ["odoru-ponpokorin", "アダルトちびまる子さん", "あだるとちびまるこさん", "おどるポンポコリン", "おどるぽんぽこりん", "Odoru Ponpokorin", "Adult Chibi Maruko Chan"],
    ["marunouchi-sadistic", "丸の内サディスティック", "丸ノ内サディスティック", "まるのうちさでぃすてぃっく", "Marunouchi Sadistic", "Marunouchi Sadistikku"]
  ]),
  ...releaseTracks("Fujii Kaze Stadium Live “Feelin’ Good”", official + "fujii_kaze_stadium_live_feelin_good/", [
    ["koishigure", "恋時雨", "こいしぐれ", "Koishigure"],
    ["casting-call", "Interlude I “CASTING CALL”", "CASTING CALL", "キャスティングコール"]
  ]),
  ...releaseTracks("golden hour (Fujii Kaze Remix) ／ JVKE", "https://www.youtube.com/watch?v=K8E9w4DHY9E", [
    ["golden-hour", "golden hour", "golden hour (Fujii Kaze Remix)", "ゴールデンアワー"]
  ]),
  ...releaseTracks("HELLO LOVE ／ MISIA", "https://www.misia.jp/musiclist/13258", [
    ["higher-love", "Higher Love", "ハイヤーラヴ", "ハイヤーラブ"]
  ]),
  ...releaseTracks("東京2020オリンピック SIDE:A／SIDE:B", "https://www.kawasenaomi.com/kumie/news/2022/04/22-050000.html", [
    ["the-sun-and-the-moon", "The sun and the moon", "ザサンアンドザムーン"]
  ])
];
