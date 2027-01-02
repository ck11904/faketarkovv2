'use strict';
// ═════════ 故事模式《潮線》：十章單人 PVE 任務，陣亡從檢查點繼續，不會失去裝備 ═════════
// 劇情與人物皆為原創。pt：p [x,z]、ind 室內、up 取高樓層、r 搜尋半徑
const CAST = { me: ['你', '#cfd8d2'], ying: ['阿映', '#8fd0c4'], gu: ['顧言', '#e6c27a'], doc: ['白醫師', '#b9d6ee'], iron: ['老鐵', '#e0a07a'], box: ['貨櫃', '#a9c48a'], frost: ['程霜', '#e58a80'], sec: ['晨星保全', '#d98f86'], net: ['自動廣播', '#9aa6a2'] };
const STORY = [
  { id: 's1', n: '第三次求救', map: 'town', env: 'day+mist', start: [-420, 22], rew: { cash: 4000, items: [['ifak', 2], ['545pp', 120]] },
    brief: ['封鎖前一晚，你在鏽港海巡站值班，發出過三次求救訊號。官方報告說，那晚沒有人求救。', '十四個月後，港務局的備用電源突然恢復。通聯紀錄器應該還在裡面。'],
    steps: [
      { t: 'goto', at: { p: [-150, 30] }, r: 26, txt: '沿西大街走到警察分局', say: [['me', '海巡鏽港站，代號潮燈。十四個月前我從這裡離開，今天回來拿一樣東西。'], ['doc', '潮燈，我是白醫師。你的傷口我縫過兩次，別讓我縫第三次。'], ['me', '拿到紀錄器就走。']] },
      { t: 'clear', at: { p: [-60, 30] }, n: 4, r: 24, txt: '清除鐘樓廣場的武裝人員', say: [['doc', '廣場有人。他們不是拾荒者，裝備太新了。'], ['me', '肩章是晨星保全。一家材料公司，來廢城做什麼？']] },
      { t: 'use', pts: [{ p: [4, 128], ind: 1, r: 14 }], obj: 'rec', txt: '在港務局找到通聯紀錄器', act: '取出紀錄器', d: 5, done: [['me', '找到了。紀錄器還在轉。'], ['net', '二十三點四十一分。海巡鏽港站呼叫，請求疏散協助。第一次。'], ['net', '二十三點五十八分。第二次。'], ['net', '零點十二分。第三次。訊號已由黑松林中繼站轉送。後續紀錄：已刪除。'], ['me', '有人轉送過。所以有人聽到了。']] },
      { t: 'hold', at: { p: [0, 108] }, r: 30, sec: 60, waves: [[3, 3], [32, 3]], txt: '守住港務局前方，等對方撤退', say: [['sec', '目標在港務局，紀錄器不能離開這裡。'], ['doc', '他們朝你過去了，找掩護！']] },
      { t: 'exit', at: { p: [-186, 158] }, n: '漁船碼頭', txt: '前往漁船碼頭撤離', say: [['box', '我是貨櫃。白醫師付了油錢，船在漁船碼頭等你，不等太久。']] }],
    file: { at: { p: [16, 52], ind: 1, r: 14 }, n: '急診紀錄', x: '封鎖前三天，醫護站收了十一名碼頭工人。主訴相同：手套上的金屬扣全部爛穿，皮膚沒有傷。值班醫師寫下「像鐵自己放棄了」，隔天這一頁就被要求撕掉。' },
    end: '紀錄器證明求救訊號送出去過，而且有人轉送。最後一個中繼站在黑松林。' },
  { id: 's2', n: '松林另一端', map: 'forest', env: 'dawn+mist', start: [-392, -48], rew: { cash: 5200, items: [['pso1', 1], ['r54lps', 80], ['ifak', 1]] },
    brief: ['轉送紀錄指向黑松林無線電站。那座站台三個月前又開始發報，每天清晨六點，只有一句話：「還有人在嗎？」', '沿途有獵人「渡鴉」的人。能避就避。'],
    steps: [
      { t: 'goto', at: { p: [-196, -44] }, r: 24, txt: '穿過鋸木場', say: [['net', '還有人在嗎？這裡是黑松林。還有人在嗎？'], ['me', '潮燈收到。我正往你那邊走。'], ['ying', '……真的有人回答。你、你等一下，我找筆。']] },
      { t: 'use', pts: [{ p: [20, -40], r: 20 }, { p: [110, 24], r: 20 }, { p: [150, -96], r: 20 }], obj: 'panel', txt: '重新接通三座中繼箱', act: '接通中繼箱', d: 4, say: [['ying', '我叫林映，叫我阿映就好。通往外面的線路被切了三處，中繼箱都在林道旁。'], ['ying', '接好之後，我就能把存檔調出來。']], done: [['ying', '三個燈都亮了。存檔在跑。'], ['ying', '潮燈……你的第三次求救，是我父親轉送的。他隔天就被帶走了。']] },
      { t: 'talk', at: { p: [62, -196], r: 16 }, who: 'ying', txt: '到無線電站和阿映會合', act: '和阿映說話', done: [['ying', '比我想的還老一點。沒有惡意。'], ['me', '你一個人守了多久？'], ['ying', '四百二十天。轉送對象在這裡：晨星材料研究所。不是軍方，不是市府，是一間公司。'], ['me', '它聽見求救，然後決定不說。']] },
      { t: 'hold', at: { p: [62, -192] }, r: 26, sec: 80, waves: [[3, 3], [28, 3], [54, 4]], txt: '保護阿映備份存檔', say: [['ying', '引擎聲！從南邊來的，不只一台。'], ['me', '繼續備份，我守門口。']] },
      { t: 'exit', at: { p: [44, -268] }, n: '直升機接應點', txt: '帶著存檔前往接應點', say: [['ying', '備份好了。你先走，我知道一條只有護林員走的路。'], ['ying', '潮燈，明天早上六點，我會換一句話。']] }],
    file: { at: { p: [168, -120], ind: 1, r: 16 }, n: '林務所日誌', x: '「通往無線電站的輸電鐵塔倒了第三座。斷口沒有風痕，一摸就碎成紅粉。上級要我寫雷擊。這個月沒有下過雨。」' },
    end: '收到求救的是晨星材料研究所。阿映決定繼續守在頻道另一端，成為你的眼睛。' },
  { id: 's3', n: '白色名單', map: 'suburb', env: 'dusk+cloud', start: [250, 36], rew: { cash: 6000, items: [['afak', 1], ['surg', 1], ['556m855', 120]] },
    brief: ['存檔裡有一份「白色名單」，列著三百一十二個名字。那些人在封鎖當晚被另外安置，從此沒有消息。', '他們最後登記的地點，是柳樁郊區的東郊醫院。'],
    steps: [
      { t: 'goto', at: { p: [430, 100] }, r: 24, txt: '前往東郊醫院', say: [['ying', '名單上第九十七個，林國棟。是我父親。'], ['me', '那就從這裡開始找。']] },
      { t: 'use', pts: [{ p: [470, 130], ind: 1, r: 34 }, { p: [470, 150], ind: 1, r: 30, up: 1 }], obj: 'doc', txt: '在醫院找出兩份住院登記', act: '翻閱登記冊', d: 4, say: [['doc', '掛號櫃檯和樓上護理站會各有一份。對不起來的地方，就是他們改過的地方。']], done: [['me', '兩份對不上。三百一十二人全部「轉院」，目的地空白。'], ['doc', '司機簽名那欄呢？'], ['me', '同一個人簽了九次。程霜。']] },
      { t: 'clear', at: { p: [438, 130] }, n: 5, r: 26, txt: '擊退醫院外的晨星保全', say: [['frost', '這裡是程霜。拿著登記冊的人，把它放下，你可以走。'], ['me', '你當年也這樣跟他們說？'], ['frost', '……全隊，處理掉。']] },
      { t: 'use', pts: [{ p: [-126, 128], ind: 1, r: 26 }], obj: 'case', txt: '到柳樁國小找避難名冊', act: '打開避難名冊箱', d: 4, say: [['ying', '九趟車的里程都一樣，來回十四公里。最近的集合點是柳樁國小。']], done: [['ying', '名冊上有手寫的字。「帶去銀灣，說是檢查。」'], ['ying', '是他的筆跡。他知道會有人來找。']] },
      { t: 'exit', at: { p: [-14, 500] }, n: '南方檢查站', txt: '前往南方檢查站撤離' }],
    file: { at: { p: [6, 6], ind: 1, r: 16 }, n: '藥局便條', x: '「晨星的人買走了全部的氧化鋅和矽油，付現金。他說是保養機器。我問什麼機器要這麼多，他說：整座城。」' },
    end: '三百一十二人被載往銀灣。簽名的是晨星保全隊長程霜。' },
  { id: 's4', n: '七號櫃', map: 'town', env: 'night+rain', start: [200, 104], rew: { cash: 7200, items: [['pvs14', 1], ['545ps', 120], ['morphine', 2]] },
    brief: ['貨櫃查到一批報關資料：封鎖前一週，晨星從新碼頭運進七個冷藏櫃，只運走六個。', '第七個應該還在原地。今晚下雨，巡邏會少一點。'],
    steps: [
      { t: 'goto', at: { p: [122, 184] }, r: 22, txt: '潛入新碼頭', say: [['box', '我在這個碼頭待了二十年，沒見過有人半夜卸冷藏櫃還把燈關掉。'], ['box', '七個進來，六個出去。少的那個，帳上寫「損耗」。']] },
      { t: 'use', pts: [{ p: [48, 250], r: 20 }, { p: [100, 250], r: 20 }, { p: [150, 236], r: 20 }], obj: 'case', txt: '檢查三處可疑貨櫃', act: '檢查封條', d: 3.5, done: [['me', '封條是晨星的。櫃門的鉸鏈整個爛掉了，從裡面爛出來。'], ['me', '裡面有一支培養瓶。標籤寫著 R-7。'], ['gu', '不要打開！拜託，不管你是誰，不要打開它。']] },
      { t: 'clear', at: { p: [118, 216] }, n: 6, r: 28, txt: '清除碼頭上的晨星保全', say: [['me', '你是誰？'], ['gu', '顧言。R-7 是我做的。你先活著，我再解釋。'], ['sec', '七號櫃有動靜，封鎖碼頭！']] },
      { t: 'exit', at: { p: [186, 274] }, n: '新碼頭駁船', txt: '帶著樣本登上駁船', say: [['gu', 'R-7 本來是拿來清船底鏽的細菌。它吃鏽，吃完就該死。'], ['gu', '它沒有死。它學會了吃鐵。']] }],
    file: { at: { p: [84, 206], ind: 1, r: 24 }, n: '碼頭工人的信', x: '「吊臂今天自己彎下去，像累了一樣。工頭叫我們別拍照。我拍了，照片夾在這裡。萬一我沒回家，請把它交給會在意的人。」照片已經被水泡爛。' },
    end: 'R-7 會分解鋼鐵。鏽港的橋、塔和輸電線不是老化，是被吃掉的。「化學外洩」從頭到尾都是謊話。' },
  { id: 's5', n: '採購清單', map: 'mall', env: 'day+rain', start: [0, 440], rew: { cash: 8200, items: [['avs', 1], ['granit4', 2], ['556a1', 60]] },
    brief: ['顧言被關在哪裡，只有替晨星採買物資的人知道。那個人現在占著銀灣購物中心，外號「店長」。', '他的帳本在北區辦公園區。先拿帳本，再談價錢。'],
    steps: [
      { t: 'goto', at: { p: [0, 184] }, r: 24, txt: '穿過南側商店街', say: [['iron', '店長欠我兩箱機油。你要是碰到他，替我問候一聲。'], ['ying', '銀灣就是名單上那些人被帶來的地方。小心點。']] },
      { t: 'use', pts: [{ p: [-110, -440], ind: 1, r: 30, up: 1 }, { p: [110, -440], ind: 1, r: 30, up: 1 }], obj: 'pc', txt: '在辦公園區找出兩本帳', act: '複製帳本', d: 5, done: [['ying', '每週三百一十二人份的伙食，送到「西郊月台」。連續十四個月。'], ['me', '還在送？'], ['ying', '……還在送。他們還活著，潮燈。還活著。']] },
      { t: 'boss', b: 'manager', at: { p: [0, -60] }, g: 3, txt: '店長擋住了去路', say: [['sec', '店長，有人動了你的帳本。'], ['me', '伙食是誰付錢的？'], ['sec', '店長說，付錢的人會很高興你死在這裡。']], done: [['me', '貨單上的收件人：西郊站，地下二層。顧言也在那裡。']] },
      { t: 'exit', at: { p: [0, -500] }, n: '北側住宅區', txt: '前往北側住宅區撤離' }],
    file: { at: { p: [350, 30], ind: 1, r: 30 }, n: '檢查通知單', x: '「親愛的市民：您已被選為健康追蹤對象，請攜帶身分證件至銀灣醫院。檢查時間約兩小時。」背面有人寫：兩小時已經過了三十九天。' },
    end: '三百一十二人還活著，被關在西郊站地下。他們是封鎖當晚唯一看過橋怎麼垮的人。' },
  { id: 's6', n: '停電的月台', map: 'metro', env: 'night+clear', start: [-330, -196], ally: 'ying', rew: { cash: 9500, items: [['mich', 1], ['300m', 60], ['ifak', 2]] },
    brief: ['地鐵西郊站的電源由兩座配電盤控制。切掉電，門禁就會失效。', '阿映這次不肯留在頻道另一端。她說她開槍比你以為的準。'],
    steps: [
      { t: 'use', pts: [{ p: [-300, 0], ind: 1, r: 44 }, { p: [0, 0], ind: 1, r: 44 }], obj: 'panel', txt: '關閉兩座配電盤', act: '切斷電源', d: 4, say: [['ying', '我跟緊你。護林員的女兒，走路沒有聲音。'], ['me', '跟在我後面，別逞強。']], done: [['net', '警告：西郊站門禁離線。'], ['ying', '門開了。有人在敲管子，你聽！']] },
      { t: 'clear', at: { p: [-300, 0], ind: 1, r: 44 }, n: 6, r: 22, txt: '清空西郊站的守衛', say: [['sec', '門禁失效，所有人到月台！']] },
      { t: 'talk', at: { p: [-320, 0], ind: 1, r: 44 }, who: 'gu', txt: '找到顧言', act: '和顧言說話', done: [['gu', '你就是碼頭上那個人。你把樣本帶出來了，太好了，太好了。'], ['ying', '林國棟呢？名單九十七號。'], ['gu', '他帶其他人從東隧道走了，十分鐘前。他一直說，會有人來開門。'], ['ying', '……他說對了。'], ['gu', 'R-7 有解法，在霧山大學，我以前的實驗室。']] },
      { t: 'hold', at: { p: [-300, 0], ind: 1, r: 44 }, r: 30, sec: 75, waves: [[3, 3], [30, 4]], txt: '替撤離的人爭取時間', say: [['frost', '程霜呼叫西郊站，回報。……西郊站？'], ['me', '西郊站下班了。']] },
      { t: 'exit', at: { p: [-462, -200] }, n: '西大街檢查哨', txt: '回到地面，從西大街撤離' }],
    file: { at: { p: [0, -92], ind: 1, r: 40 }, n: '牆上的刻痕', x: '月台柱子上刻著四百多條線，每七條畫一橫。最後一條旁邊有一行字：「今天聽到廣播，有個女孩問還有沒有人在。我們敲了一整晚。」' },
    end: '三百一十二人從東隧道離開了。阿映的父親也在其中。剩下的問題，是 R-7。' },
  { id: 's7', n: '理學院', map: 'campus', env: 'dusk+mist', start: [-470, 20], ally: 'gu', rew: { cash: 10500, items: [['hk416', 1], ['mpmag', 3]] },
    brief: ['顧言離開霧山大學那天，把噬菌體 P-3 留在冷凍櫃。它只吃 R-7，吃完就會消失。', '研究所不批准測試，因為 P-3 會證明 R-7 失控過。'],
    steps: [
      { t: 'goto', at: { p: [-180, 20] }, r: 22, txt: '護送顧言進入校園', say: [['gu', '我在這裡教過三年書。學生叫我「顧慢慢」，因為我什麼都要確認三次。'], ['gu', '只有一次，我沒有確認。']] },
      { t: 'use', pts: [{ p: [-140, -30], ind: 1, r: 40, up: 1 }], obj: 'case', txt: '到理學院樓上取出 P-3', act: '取出低溫瓶', d: 5, done: [['gu', '標籤是我的字。它還活著。'], ['gu', '要先離心，再分裝。給我九十秒，不要讓任何人進來。']] },
      { t: 'hold', at: { p: [-140, -30], ind: 1, r: 40 }, r: 34, sec: 90, waves: [[4, 3], [34, 4], [64, 4]], txt: '保護離心程序', say: [['frost', '顧博士，你走了就走了，何必回來。'], ['gu', '因為橋上有人，程隊長。那天橋上有人。']] },
      { t: 'use', pts: [{ p: [0, 88], ind: 1, r: 26 }], obj: 'server', txt: '用圖書館主機上傳配方', act: '上傳配方', d: 6, say: [['ying', '圖書館還有一條校際線路。配方傳出去，就沒有人能再把它鎖起來。']], done: [['ying', '收到了！全部收到！'], ['gu', '那就只剩下讓人相信這件事。']] },
      { t: 'exit', at: { p: [-110, 490] }, n: '南側林道', txt: '從南側林道離開校園' }],
    file: { at: { p: [0, -40], ind: 1, r: 40 }, n: '退回的申請書', x: '〈R-7 野外環境失活試驗〉申請書，顧言提交三次。三次退件理由相同：「無立即風險，不必要的恐慌。」最後一次的日期，是大橋倒塌前兩天。' },
    end: 'P-3 的配方已經傳了出去。現在要讓外面的人知道，鏽港發生過什麼。' },
  { id: 's8', n: '天線', map: 'city', env: 'dawn+clear', start: [-420, -125], ally: 'ying', rew: { cash: 12000, items: [['slick', 1], ['esapi', 2], ['x51m80', 80]] },
    brief: ['封鎖線外聽不到鏽港的任何頻道，因為北岸新城有一套干擾器。', '拆掉它，再借用雙塔的發射機。阿映終於可以對真正的人說話。'],
    steps: [
      { t: 'use', pts: [{ p: [-195, 30], ind: 1, r: 34 }, { p: [250, 20], r: 30 }, { p: [-40, 280], r: 26 }], obj: 'panel', txt: '拆除三座干擾器', act: '拆除干擾器', d: 4, say: [['ying', '三座干擾器：警局、停車場、圖書館。拆完就剩下雙塔。'], ['me', '你緊張嗎？'], ['ying', '我對著沒有人的頻道講了四百二十天，現在才要緊張？……有一點。']], done: [['ying', '雜訊沒了。好安靜。']] },
      { t: 'clear', at: { p: [40, 40] }, n: 7, r: 30, txt: '清除雙塔前的守衛', say: [['sec', '干擾器離線，守住雙塔！']] },
      { t: 'use', pts: [{ p: [54, 62], ind: 1, r: 34, up: 1 }], obj: 'radio', txt: '到雙塔架設發射機', act: '架設發射機', d: 6, done: [['ying', '這裡是鏽港。這裡還有人。三百一十二個人還活著，封鎖的理由是假的。'], ['ying', '以下是證據。請錄音。']] },
      { t: 'hold', at: { p: [54, 62], ind: 1, r: 34 }, r: 36, sec: 90, waves: [[3, 4], [32, 4], [62, 4]], txt: '守到廣播結束', say: [['frost', '關掉它。不計代價。'], ['me', '阿映，繼續唸。']] },
      { t: 'exit', at: { p: [470, 125] }, n: '東快速道路', txt: '從東快速道路撤離', say: [['ying', '有人回話了。潮燈，有人回話了！']] }],
    file: { at: { p: [-250, -250], ind: 1, r: 36 }, n: '董事會紀要', x: '「方案甲：公開並召回，損失四十億。方案乙：以化學外洩名義封鎖，損失由保險承擔。出席九人，贊成方案乙者九人。」' },
    end: '廣播傳出去了。晨星開始銷毀證據，也準備把 R-7 運走。' },
  { id: 's9', n: '貨運班機', map: 'airport', env: 'dusk+cloud', start: [0, 470], rew: { cash: 14000, items: [['altyn', 1], ['sr25', 1], ['msr25', 2], ['x51m80', 60]] },
    brief: ['晨星要在天黑前把最後一批 R-7 空運出境。那批菌株落到哪裡，哪裡就會變成下一個鏽港。', '顧言把 P-3 裝進三枚燃燒罐。裝好它們，然後趕快離開。'],
    steps: [
      { t: 'goto', at: { p: [0, 90] }, r: 30, txt: '接近航廈', say: [['gu', '三個地點：貨運站、油庫、停機坪。P-3 會把菌株吃光，火只是保險。'], ['iron', '罐子是我焊的。引信三分半，別在旁邊看戲。']] },
      { t: 'use', pts: [{ p: [400, -95], ind: 1, r: 40 }, { p: [440, 30], r: 34 }, { p: [0, -110], r: 36 }], obj: 'charge', txt: '安裝三枚燃燒罐', act: '安裝燃燒罐', d: 4.5, done: [['me', '三枚都裝好了。'], ['gu', '倒數開始。快走！']] },
      { t: 'exit', at: { p: [0, 516] }, n: '南側公路', txt: '在引爆前離開機場', limit: 210, spawn: [{ p: [0, 120], n: 3 }, { p: [0, 260], n: 3 }], say: [['frost', '你毀掉的是四十億。'], ['me', '你們毀掉的是一座城。']] }],
    file: { at: { p: [-196, 30], ind: 1, r: 26 }, n: '塔台錄音', x: '「晨星貨運一號請求起飛。」「塔台拒絕，跑道鋼筋外露。」「塔台，這不是請求。」錄音在這裡停了。' },
    end: '最後一批 R-7 燒成了灰。晨星只剩下一個地方可以躲。' },
  { id: 's10', n: '潮線', map: 'office', env: 'night+rain', start: [-280, -440], ally: 'ying', rew: { cash: 30000, items: [['xsapi', 2], ['ash12', 1], ['afak', 2]] },
    brief: ['晨星商務園區的資料中心，保存著董事會的原始紀錄。沒有它，廣播只是一段沒人負責的聲音。', '程霜也在那裡。她在等你。'],
    steps: [
      { t: 'goto', at: { p: [0, -170] }, r: 28, txt: '進入晨星園區', say: [['ying', '我爸打電話來了。他說要請你吃飯，餐廳隨你挑。'], ['me', '等我們出來再挑。'], ['ying', '嗯。等我們出來。']] },
      { t: 'use', pts: [{ p: [210, -60], ind: 1, r: 36 }], obj: 'server', txt: '在資料中心下載原始紀錄', act: '開始下載', d: 5, done: [['ying', '檔案很大，要兩分鐘。']] },
      { t: 'hold', at: { p: [210, -60], ind: 1, r: 36 }, r: 36, sec: 110, waves: [[3, 4], [34, 4], [66, 5]], txt: '守住資料中心直到下載完成', say: [['sec', '資料中心被入侵，所有隊員集合！']] },
      { t: 'boss', b: 'frost', at: { p: [0, -20] }, g: 4, txt: '面對程霜', say: [['frost', '我運過三百一十二個人。每一個我都記得名字。'], ['me', '那你為什麼不說？'], ['frost', '因為說了，就要承認那天晚上，我也聽見了你的求救。'], ['frost', '三次。']], done: [['ying', '結束了嗎？'], ['me', '還差一件事。']] },
      { t: 'choice', at: { p: [0, -20] }, txt: '決定原始紀錄的去處', say: [['ying', '檔案裡有董事會的九個人，也有三百一十二個人的住址。一公開，兩邊都藏不住。']], opts: [['open', '全部公開', '讓所有人看見完整的紀錄'], ['guard', '遮去名單再公開', '保護倖存者，但晨星會質疑真偽']] },
      { t: 'exit', at: { p: [0, 430] }, n: '南側聯絡道', txt: '離開晨星園區', say: [['ying', '天快亮了。六點，記得聽廣播。']] }],
    file: { at: { p: [-210, 60], ind: 1, r: 36 }, n: '沒寄出的辭呈', x: '程霜的辭呈，日期是封鎖後第二天。「我簽了九次名，每一次都告訴他們兩小時後回家。」沒有寄出，折痕很舊。' },
    end: '' },
];
const ENDS = { open: ['潮水退去', '完整的紀錄在清晨六點播出。九名董事當天被帶走，鏽港的封鎖在十一天後解除。', '記者找上了每一個倖存者。有人搬走，有人開始說話。林國棟說，說出來比較好睡。', '阿映還是每天六點開機。她現在問的是：「今天，有誰要回家？」'], guard: ['潮線之內', '紀錄播出時，三百一十二個名字都被蓋住。晨星說那是偽造的，官司打了很久。', '沒有人找到倖存者。他們回到鏽港，把街道一條一條掃乾淨。第一間重新開門的，是老街麵館。', '判決下來那天，阿映在頻道裡唸完九個董事的名字，然後說：「其他人，你們可以安心睡了。」'] };
BOSSES.frost = { n: '程霜', d: '晨星保全隊長', map: '-', hp: 3, gun: 'mcx', ammo: '300m', parts: { sight: 'exps3', muz: 'omega', fg: 'afg' }, head: 'exfil', face: 'balac', armor: 'avs', plate: 'esapi', rig: 'd3crx', pack: 'assault', skill: .9, rng: 105, guards: 0, col: [.16, .19, .22] };
const DIFS = [['劇情', '敵人較少，受到的傷害大幅降低', .38, .6, .65], ['標準', '受到的傷害略低', .7, .85, .85], ['硬派', '和一般出擊相同', 1, 1, 1]];

const SY = {
  q: null,
  d() { const d = S.story || (S.story = {}); d.ch |= 0; d.done = d.done || {}; d.files = d.files || []; if (d.dif === undefined) d.dif = 1; d.read = d.read | 0; return d; },
  clean(o) { const r = { ch: clamp((o && o.ch) | 0, 0, STORY.length), done: {}, files: [], dif: clamp(o && o.dif !== undefined ? o.dif | 0 : 1, 0, 2), end: o && ENDS[o.end] ? o.end : null }; for (const m of STORY) { if (o && o.done && o.done[m.id]) r.done[m.id] = 1; if (o && Array.isArray(o.files) && o.files.includes(m.id)) r.files.push(m.id); } return r; },
  kit(i) { // 任務配發裝備
    const e = {}, g = mkGun(i > 5 ? 'hk416' : i > 2 ? 'm4a1' : 'ak74m'), put = (s, t) => IT[t] && (e[s] = mk(t)); g.parts.sight = 'exps3'; addRails(g); fixParts(g); g.d = g.md = 100; const D = IT[g.t], am = D.cal === '545' ? '545pp' : '556m855', mt = Object.keys(IT).find(t => IT[t].cat === 'mag' && IT[t].fam === D.fam && IT[t].cap === 30); g.mag = fillMag(mk(mt), am); g.ch = am; e.g1 = g; put('rig', 'triton'); put('pack', 'assault'); put('head', 'h6b47'); const a = put('armor', i > 4 ? 'avs' : 'b23'); if (a) { a.pf = mk('granit4'); a.pb = mk('granit4'); } put('ear', 'comtac'); if (/night/.test(STORY[i].env)) put('nvg', 'pnv10'); put('melee', 'm6kh5'); const k = { eq: e, pock: [[mk('ifak')], [mk('bandage')], [mk('cat')], [mk('morphine')]] }; for (let n = 6; n--;) putRig(k, fillMag(mk(mt), am)); return k;
  },
  reward(i) { const m = STORY[i], d = this.d(); if (d.done[m.id]) { S.cash += Math.round(m.rew.cash * .25); return [['cash', Math.round(m.rew.cash * .25)]]; } d.done[m.id] = 1; d.ch = Math.max(d.ch, i + 1); S.cash += m.rew.cash; for (const [t, n] of m.rew.items) { const D = IT[t]; if (D.max) { let c = n; while (c > 0) { const k = Math.min(c, D.max), q = mk(t, { n: k }); if (!putIn(STW, S.sh, S.stash, q)) { S.sh += 4; putIn(STW, S.sh, S.stash, q); } c -= k; } } else for (let j = 0; j < n; j++) { const q = mkAny(t); if (!putIn(STW, S.sh, S.stash, q)) { S.sh += 4; putIn(STW, S.sh, S.stash, q); } } } return [['cash', m.rew.cash], ...m.rew.items]; },
};
function startStory(i, loan) { const M = STORY[i]; SY.q = { i, loan }; UI.map = M.map; startRaid(M.map, M.env); }
// 任務物件模型（公尺，底部在原點）
const SOB = {
  box(b, c, x, y, z, w, h, d, r = .01) { b.mat('plain', c, .7, .1); b.rbox(x, y, z, w, h, d, r); },
  table(b) { b.mat('rust', [.30, .32, .31], .9); b.rbox(0, .70, 0, .9, .04, .5, .01); for (const x of [-.4, .4]) for (const z of [-.2, .2]) b.rbox(x, .34, z, .04, .68, .04, .005); },
  rec(b) { this.table(b); this.box(b, [.16, .18, .18], 0, .84, 0, .52, .24, .34); b.mat('gunmetal', [.5, .52, .52], 1, .8); for (const x of [-.13, .13]) { b.push(M4.chain(M4.t(x, .86, .172), M4.rx(PI / 2))); b.cyl([0, -.005, 0], [0, .012, 0], .075, .075, 24); b.pop(); } b.mat('plain', [1, .25, .12], 1, 0, 2); b.rbox(.2, .76, .175, .02, .02, .01, .002); for (let i = 0; i < 4; i++) this.box(b, [.6, .6, .56], -.2 + i * .07, .76, .175, .05, .025, .014, .003); },
  panel(b) { this.box(b, [.34, .40, .36], 0, .62, 0, .62, 1.2, .3, .015); this.box(b, [.26, .31, .28], 0, .66, .155, .54, 1.0, .02, .008); b.mat('plain', [.80, .62, .10], .8); b.rbox(0, 1.02, .168, .16, .14, .006, .002); for (let i = 0; i < 5; i++) { this.box(b, [.1, .1, .1], -.18 + i * .09, .74, .172, .05, .12, .03, .004); this.box(b, [.7, .2, .12], -.18 + i * .09, .76, .19, .024, .05, .03, .003); } b.mat('plain', [.25, 1, .5], 1, 0, 2); b.rbox(.2, .52, .17, .03, .03, .01, .003); b.mat('rubber', [.1, .1, .1], 1); for (const x of [-.2, .2]) b.cyl([x, 0, 0], [x, .06, 0], .04, .04, 10); },
  case(b) { this.box(b, [.24, .28, .30], 0, .24, 0, .8, .42, .48, .03); for (const x of [-.26, 0, .26]) this.box(b, [.18, .21, .23], x, .24, 0, .07, .44, .5, .01); b.mat('gunmetal', [.6, .62, .6], 1, .9); for (const x of [-.2, .2]) b.rbox(x, .34, .252, .09, .08, .02, .006); b.cyl([-.09, .47, 0], [.09, .47, 0], .014, .014, 10); b.mat('plain', [.3, .8, 1], 1, 0, 2); b.rbox(0, .36, .25, .05, .018, .01, .002); },
  doc(b) { this.table(b); this.box(b, [.44, .30, .20], 0, .745, 0, .34, .045, .26, .004); b.mat('plain', [.9, .88, .80], 1); b.rbox(.004, .745, .004, .33, .034, .262, .002); b.mat('plain', [.85, .84, .78], 1); b.push(M4.chain(M4.t(-.3, .724, .06), M4.ry(.3))); b.rbox(0, 0, 0, .21, .004, .29, .001); b.pop(); },
  pc(b) { this.table(b); this.box(b, [.12, .13, .14], 0, .732, .04, .36, .02, .25, .006); b.push(M4.chain(M4.t(0, .74, -.085), M4.rx(-.28))); this.box(b, [.12, .13, .14], 0, .12, 0, .36, .24, .014, .005); b.mat('plain', [.35, .75, .85], 1, 0, 2); b.rbox(0, .12, .008, .33, .205, .002, .001); b.pop(); b.mat('plain', [.05, .05, .05], .9); for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) b.rbox(-.15 + c * .03, .744, -.03 + r * .03, .024, .005, .024, .002); },
  server(b) { this.box(b, [.10, .11, .12], 0, 1.0, 0, .62, 2.0, .7, .01); for (let i = 0; i < 12; i++) { this.box(b, [.17, .18, .19], 0, .2 + i * .145, .355, .54, .125, .02, .004); b.mat('plain', i % 3 ? [.2, 1, .5] : [1, .6, .15], 1, 0, 2); for (let k = 0; k < 3; k++) b.rbox(-.22 + k * .03, .2 + i * .145, .368, .012, .012, .006, .001); b.mat('gunmetal', [.4, .42, .43], 1, .8); b.rbox(.18, .2 + i * .145, .37, .12, .012, .012, .002); } },
  radio(b) { this.table(b); this.box(b, [.22, .25, .19], -.05, .85, 0, .46, .26, .3); b.mat('gunmetal', [.55, .56, .54], 1, .8); for (const [x, y, r] of [[-.18, .9, .03], [-.08, .9, .03], [.1, .82, .045]]) { b.push(M4.t(x, y, .15)); b.cyl([0, 0, 0], [0, 0, .03], r, r * .9, 18); b.pop(); } b.mat('plain', [1, .7, .25], 1, 0, 2); b.rbox(.06, .93, .152, .14, .035, .006, .002); b.mat('gunmetal', [.4, .42, .4], 1, .8); b.cyl([.3, .72, -.1], [.3, 2.5, -.1], .012, .005, 8); for (const y of [1.6, 1.9, 2.2]) b.cyl([.12, y, -.1], [.48, y, -.1], .005, .005, 6); },
  charge(b) { b.mat('rust', [.46, .18, .12], .9); for (const x of [-.13, .13]) { b.cyl([x, 0, 0], [x, .52, 0], .11, .11, 24); b.cyl([x, .52, 0], [x, .6, 0], .11, .04, 24); b.mat('gunmetal', [.6, .6, .58], 1, .9); b.cyl([x, .6, 0], [x, .68, 0], .03, .03, 12); b.mat('rust', [.46, .18, .12], .9); } this.box(b, [.13, .14, .13], 0, .32, .13, .2, .16, .07); b.mat('plain', [1, .2, .1], 1, 0, 2); b.rbox(0, .35, .168, .12, .04, .006, .002); this.box(b, [.1, .1, .1], 0, .2, 0, .5, .03, .25, .005); this.box(b, [.1, .1, .1], 0, .44, 0, .5, .03, .25, .005); },
};
const SLOOK = { ying: { jacket: [.24, .34, .30], pants: [.22, .22, .20], skin: SKINS[3], hair: [.07, .06, .05], ear: 'comtac', rig: 'chicom', seed: 31 }, gu: { jacket: [.62, .60, .54], pants: [.20, .22, .26], skin: SKINS[0], hair: [.26, .25, .24], beard: 1, seed: 44 } };

{
  const o = {}; for (const k of ['start', 'finish', 'die', 'hurt', 'target', 'use', 'update', 'hud', 'hudInit', 'foe', 'think', 'hitAI', 'killAI', 'drawMap', 'hos']) o[k] = RD[k];
  Object.assign(RD, {
    async start(...a) {
      const q = SY.q; SY.q = null; this.sy = null; if (q && a[2] !== 'range') { const s0 = JSON.stringify(S); this.sy = { i: q.i, M: STORY[q.i], s0, loan: q.loan, st: -1, say: [], pts: [], mine: [], t: 0, files: [] }; if (q.loan) { const k = SY.kit(q.i); S.eq = k.eq; S.pock = k.pock; } S.en = Math.max(S.en, 80); S.wa = Math.max(S.wa, 80); }
      await o.start.apply(this, a); if (this.sy) this.syInit(); else { const e = $('#sy'); if (e) e.remove(); }
    },
    // 位置解析：對到尋路格上，確保走得到
    syPt(q) {
      const w = this.w, [x, z] = q.p, r = q.r || 12, N = w.nn * w.nn, of = w.S / 2, pos = n => { const k = n % N; return [k % w.nn - of + .5, w.nh[(n / N) | 0][k], ((k / w.nn) | 0) - of + .5]; };
      if (q.ind) { const L = w.zones.filter(c => c.ind && hyp(c.x - x, c.z - z) < r).map(c => [(q.up ? -c.y * 20 : 0) + hyp(c.x - x, c.z - z), c]).sort((a, b) => a[0] - b[0]); for (const [, c] of L) { const n = w.nodeAt(c.x, c.y, c.z, 3); if (n >= 0) { const P = pos(n); if (Math.abs(P[1] - c.y) < .6) return P; } } }
      for (let d = 0; d < 22; d += 1.5) for (let k = 0; k < (d ? 10 : 1); k++) { const X = x + Math.cos(k * .628) * d, Z = z + Math.sin(k * .628) * d, y = w.h(X, Z), n = w.nodeAt(X, y, Z, 2); if (n < 0) continue; const P = pos(n); if (Math.abs(P[1] - y) < .7 && !w.cell(P[0], P[2]).some(B => (B.f & F_ROOF) && B.x0 < P[0] && B.x1 > P[0] && B.z0 < P[2] && B.z1 > P[2] && B.y0 > y + 1.5)) return P; }
      return [x, w.h(x, z), z];
    },
    syInit() {
      const y = this.sy, M = y.M, D = DIFS[this.cdif === undefined ? SY.d().dif : this.cdif], p = this.p, w = this.w; y.D = D; this.left = 99 * 60; this.wave = 1e9; this.exits = []; p.pos = this.syPt({ p: M.start }); p.pos[1] += .02;
      const keep = Math.round(MAPS[this.mid].scav * .55 * D[4]); let n = 0; this.ai = this.ai.filter(a => { if (a.type === 'scav' && hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) > 70 && n++ < keep) return true; G.free(a.mesh); return false; });
      for (const s of M.steps) { if (s.at) s._at = this.syPt(s.at); if (s.pts) s._pts = s.pts.map(q => this.syPt(q)); } const f = this.syNear(0), d = vsub(f, p.pos); p.yaw = Math.atan2(-d[0], -d[2]);
      if (M.file && !SY.d().files.includes(M.id)) this.syObj('doc', this.syPt(M.file.at), { k: 'file', n: `閱讀「${M.file.n}」` });
      if (M.ally) this.syAlly(M.ally); const e = document.createElement('div'); e.id = 'sy'; e.innerHTML = '<div id="syo" aria-live="polite"></div><button id="syd" type="button" hidden><b></b><span></span></button>'; $('#hud').append(e); $('#syd').onclick = () => this.syNext(); $('#pause p').textContent = '放棄任務不會失去任何裝備，這次撿到的物品不會保留'; $('#pq').textContent = '放棄任務';
      this.toast(`第 ${y.i + 1} 章　${M.n}`, 'good'); this.syStep(0);
    },
    syNear(i) { const s = this.sy.M.steps[i]; return s._pts ? s._pts[0] : s._at; },
    syObj(kind, pos, o) { const b = new MB(600); SOB[kind](b); const m = G.mesh(b), c = { jitter: 0 }, ya = [0, 1, 2, 3].map(k => { const t = k * PI / 2, r = this.w.ray(pos[0], pos[1] + .9, pos[2], Math.sin(t), 0, Math.cos(t), 6, 0); return [r ? r.t : 6, t]; }).sort((a, b) => b[0] - a[0])[0][1], O = { ...o, kind, pos, m }; const it = { it: { t: 'bandage' }, sy: O, p: [pos[0], pos[1] + (kind === 'case' || kind === 'charge' ? .4 : .95), pos[2]], M: M4.mul(M4.t(...pos), M4.ry(ya)), L: [{ m, mat: null }] }; O.it = it; this.items.push(it); this.sy.mine.push(O); return O; },
    syFree(O) { this.items = this.items.filter(i => i !== O.it); this.sy.mine = this.sy.mine.filter(q => q !== O); setTimeout(() => G.free(O.m), 0); },
    syNpc(who, pos) { const a = this.spawnAI('guard', pos, { x: pos[0], y: pos[1], z: pos[2], r: 2 }); G.free(a.mesh); a.mesh = G.mesh(bodyMesh(a.skin = { ...SLOOK[who] })); a.eq = {}; a.n = CAST[who][0]; a.type = 'ally'; a.ally = 1; a.who = who; poseActor(a); return a; },
    syAlly(who) { const p = this.p, n = this.w.nodeAt(p.pos[0] + 1.5, p.pos[1], p.pos[2] + 1, 3), a = this.syNpc(who, this.syPt({ p: [p.pos[0] + 1.6, p.pos[2] + 1.2] })); a.skill = .55; a.rng = 70; for (const k in a.hp) a.hp[k] = 400; this.sy.ally = a; },
    sySay(L) { for (const l of L || []) this.sy.say.push(l); if (!this.sy.cur) this.syNext(); },
    syNext() { const y = this.sy; if (!y) return; const l = y.say.shift(), e = $('#syd'); y.cur = l || null; if (!e) return; if (!l) { e.hidden = true; if (y.after) { const f = y.after; y.after = null; f(); } return; } const [n, c] = CAST[l[0]]; e.hidden = false; e.querySelector('b').textContent = n; e.querySelector('b').style.color = c; e.querySelector('span').textContent = l[1]; y.dt = 1.3 + l[1].length * .15; AU.play('click', null, { v: .35, rate: l[0] === 'me' ? 1.1 : .8 }); },
    syCount(n) { return Math.max(1, Math.round(n * this.sy.D[4])); },
    // 從 at 沿著走得到的地面往外找站位：同一層、四周有空間、不緊貼玩家，也盡量不在玩家眼前出現
    sySpots(at, n, r) {
      const w = this.w, G = w.nn, N = G * G, of = w.S / 2, in0 = w.cell(at[0], at[2]).some(B => B.on && B.y0 > at[1] + 1.5 && w.inB(B, at[0], at[2], 0)), dy = in0 ? 1.7 : 3.6, who = [...this.syWho(), this.p.pos], out = []; let best = [];
      for (const R of [r, r * 1.7, r * 2.8]) {
        const s = w.nodeAt(at[0], at[1], at[2], 4); if (s < 0) break; const V = new Map([[s, 0]]), Q = [s], lim = R * 2 + 10; for (let k = 0; k < Q.length && Q.length < 14000; k++) { const c = Q[k], d = V.get(c), q = c % N, x = q % G, z = (q / G) | 0, h = w.nh[(c / N) | 0][q]; if (d >= lim) continue; for (const [X, Z] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]) { if (X < 2 || Z < 2 || X >= G - 2 || Z >= G - 2 || hyp(X - of + .5 - at[0], Z - of + .5 - at[2]) > R + 6) continue; const g = Z * G + X; for (let l = 0; l < w.lv.length; l++) { const y = w.nh[l][g], id = l * N + g; if (y < -900 || Math.abs(y - h) > .8 || V.has(id)) continue; V.set(id, d + 1); Q.push(id); } } }
        const C = []; for (const c of Q) { const l = (c / N) | 0, q = c % N, y = w.nh[l][q], p = [q % G - of + .5, y, ((q / G) | 0) - of + .5]; if (w.snap.has(c) || Math.abs(y - at[1]) > dy || hyp(p[0] - at[0], p[2] - at[2]) > R) continue; let ok = 1; for (const k of [1, -1, G, -G]) { let f = 0; for (let m = 0; m < w.lv.length && !f; m++) { const g = m * N + q + k; f = V.has(g) && Math.abs(w.nh[m][q + k] - y) < .45; } if (!f) { ok = 0; break; } } if (!ok || Math.abs(w.ground(p[0], p[2], y + .3) - y) > .3) continue; let d = 1e9; for (const e of who) d = Math.min(d, hyp(p[0] - e[0], (p[1] - e[1]) * 2.5, p[2] - e[2])); if (d > 9) C.push([p, d, 0]); }
        if (!C.length) continue; C.sort(() => Math.random() - .5); const seen = e => e[2] || (e[2] = who.some(m => hyp(m[0] - e[0][0], m[2] - e[0][2]) < 60 && w.los([m[0], m[1] + 1.6, m[2]], [e[0][0], e[0][1] + 1.3, e[0][2]], 0)) ? 2 : 1); best = C;
        for (const [md, hid] of [[20, 1], [32, 0], [14, 1]]) { let t = 0; for (const e of C) { if (out.length >= n || t > 160) break; if (e[1] < md || out.some(o => hyp(o[0] - e[0][0], o[2] - e[0][2]) < 2.2)) continue; if (hid) { t++; if (seen(e) === 2) continue; } out.push(e[0]); } if (out.length >= n) return out; }
      }
      best.sort((a, b) => b[1] - a[1]); for (const gap of [2.2, 1]) for (const e of best) { if (out.length >= n) return out; if (!out.some(o => hyp(o[0] - e[0][0], o[2] - e[0][2]) < gap)) out.push(e[0]); } return out; // 場地太小：挑離玩家最遠的
    },
    // 敵人小隊
    sySquad(at, n, r = 16, hunt) {
      const L = [], K = this.sySpots(at, n, r); for (let i = 0; i < n; i++) { const P = K.length ? K[i % K.length] : at, a = this.spawnAI('guard', [...P], { x: at[0], y: P[1], z: at[2], r: 10, out: 0 }); a.n = '晨星保全'; a.sq = 1; a.skill *= this.sy.D[3]; if (hunt) { a.hunt = 1; this.alert(a, [...this.p.pos], .8); } L.push(a); } return L;
    },
    // 進攻波次：從 40–95 公尺外、走得到的地方出現
    // 玩家附近走得到的路：終點真的在玩家身邊才算數（地下場景不會走到正上方的地面）
    syPath(from, to) { const P = this.w.path(from, to, 40000); if (!P || P.length < 2) return null; const e = P[P.length - 1]; return hyp(...vsub(e, to)) < 4 ? P : null; },
    syWave(n, at) { const w = this.w, p = this.p.pos; let c = null; for (const dy of [2.5, 9]) { const Z = w.zones.filter(z => { const d = hyp(z.x - p[0], z.z - p[2]); return d > 30 && d < 95 && Math.abs(z.y - at[1]) < dy; }).sort(() => Math.random() - .5); for (const z of Z.slice(0, 9)) { const q = this.inZone(z); if (w.los([q[0], q[1] + 1.5, q[2]], this.cam)) continue; const P = this.syPath(q, p); if (!P) continue; let L = 0; for (let i = 1; i < P.length; i++) L += hyp(...vsub(P[i], P[i - 1])); if (L > 170) continue; c = q; break; } if (c) break; } const L = c ? this.sySquad(c, n, 6, 1) : this.sySquad(at, n, 40, 1); for (const a of L) a.z = { x: at[0], y: at[1], z: at[2], r: 9 }; return L; },
    syStep(i) {
      const y = this.sy, M = y.M, s = M.steps[i]; y.st = i; y.s = s; y.t = 0; y.w = 0; y.lim = s.limit ? s.limit * (y.D[4] < .7 ? 1.3 : 1) : 0; y.sq = []; y.use = null; y.ready = 0; for (const O of y.mine.filter(q => q.k !== 'file')) this.syFree(O); if (i) this.syCheck();
      if (s.t === 'use') y.pts = s._pts.map(q => ({ q, O: this.syObj(s.obj, q, { k: 'use', n: s.act, d: s.d }) })); if (s.t === 'talk') { const a = y.npc = y.ally && y.ally.who === s.who ? y.ally : this.syNpc(s.who, s._at); if (a !== y.ally) { a.dummy = 1; a.rest = 1; a.state = 'idle'; } y.pts = [{ q: a.pos, npc: a }]; }
      if (s.t === 'choice') y.pts = [{ q: s._at }]; if (s.t === 'clear') y.sq = this.sySquad(s._at, this.syCount(s.n), s.r || 20); if (s.t === 'boss') { const near = [...this.syWho(), this.p.pos].some(e => hyp(...vsub(e, s._at)) < 16), b = this.spawnAI('boss', near && this.sySpots(s._at, 1, 14)[0] || s._at, { x: s._at[0], y: s._at[1], z: s._at[2], r: 8 }, s.b); b.skill *= y.D[3]; y.boss = b; y.sq = [b, ...this.sySquad(s._at, this.syCount(s.g || 2), 9)]; } for (const q of s.spawn || []) this.sySquad(this.syPt(q), this.syCount(q.n), 12);
      if (s.t === 'exit') this.exits = [{ n: s.n, x: s._at[0], z: s._at[2], y: s._at[1], r: 5 }]; this.sySay(s.say); AU.play('ring', null, { v: .25, rate: 1.4 });
    },
    syDone() { const y = this.sy, s = y.s; if (y.fin) return; y.fin = 1; for (const O of y.mine.filter(q => q.k !== 'file')) this.syFree(O); this.sySay(s.done); const nx = () => { y.fin = 0; this.syStep(y.st + 1); }; if (y.cur) y.wait = nx; else nx(); },
    syCheck() { const p = this.p; S.sec = S.sec || []; this.sy.cp = { s: JSON.stringify(S), pos: [...p.pos], yaw: p.yaw, cur: this.cur }; if (this.sy.st > 0) this.toast('已到達檢查點'); },
    // 陣亡：從檢查點重來
    syBack() {
      const y = this.sy, c = y.cp, p = this.p; const e0 = $('#sycp'); if (e0) e0.hidden = true; if (!c) { const M = y.M; y.cp = { s: y.s1, pos: this.syPt({ p: M.start }), yaw: p.yaw, cur: null }; return this.syBack(); } S = JSON.parse(c.s); for (const l of allLists(S)) for (const i of l) i.id = i.id || UID++; UI.reg.clear(); p.pos = [...c.pos]; p.yaw = c.yaw; p.pitch = 0; p.dead = 0; p.vy = 0; p.vel = [0, 0]; p.hp = { ...BODY }; p.lb = {}; p.hb = {}; p.fx = {}; p.buff = []; p.stam = p.arm = 100; p.pain = 0; p.cont = 0; p.hit = 0; p.st = 0; this.act = null; this.over = false; this.by = null; this.bul = []; this.nds = []; S.en = Math.max(S.en, 50); S.wa = Math.max(S.wa, 50);
      const hunt = this.ai.filter(a => a.hunt && !a.dead); for (const a of hunt) { G.free(a.mesh); this.ai.splice(this.ai.indexOf(a), 1); } for (const a of this.ai) { if (a.dead || a.dummy) continue; if (a.ally) { a.pos = this.syPt({ p: [p.pos[0] + 1.6, p.pos[2] + 1] }); if (Math.abs(a.pos[1] - p.pos[1]) > 3) a.pos = [...p.pos]; a.state = 'idle'; a.path = null; continue; } a.state = 'idle'; a.see = 0; a.last = null; a.path = null; a.visN = false; if (hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) < 24) { const z = pick(this.w.zones.filter(q => { const d = hyp(q.x - p.pos[0], q.z - p.pos[2]); return d > 40 && d < 110; })); if (z) { a.z = z; a.pos = this.inZone(z); } } }
      if (y.s.t === 'hold') { y.t = 0; y.w = 0; } if (y.lim) y.lim = y.s.limit * 1.15; this.cur = S.eq.g1 ? 'g1' : S.eq.g2 ? 'g2' : 'pis'; this.gm = null; this.A = null; if (this.curItem()) this.equip(this.cur, 1); else this.gearChanged(); this.hudGun(); this.keys = {}; this.inp.fire = this.inp.ads = false; this.paused = false; if (!CFG.touch) this.lock(); this.toast('從檢查點繼續', 'good');
    },
    syLose(t) { this.over = 'dead'; this.by = t; this.p.dead = .001; if (UI.open) UI.closeInv(); setTimeout(() => { if (!RAIDING || !this.sy || this.over !== 'dead') return; document.exitPointerLock && document.exitPointerLock(); let e = $('#sycp'); if (!e) { e = document.createElement('div'); e.id = 'sycp'; e.innerHTML = '<div><h2>任務中斷</h2><p></p><button class="pri" id="sycb">從檢查點繼續</button><button id="sycq">放棄任務</button></div>'; document.body.append(e); $('#sycb').onclick = () => RD.syBack(); $('#sycq').onclick = () => { e.hidden = true; RD.finish(); }; } e.querySelector('p').textContent = `${t}　裝備會恢復到檢查點時的狀態`; e.hidden = false; }, 1700); },
    die(by) { if (!this.sy) return o.die.call(this, by); if (this.over) return; if (by === '放棄行動') { this.over = 'dead'; this.by = by; return this.finish(); } AU.play('hurt', null, { v: .8, rate: .7 }); this.syLose(`死因：${by || '不明'}。`); },
    finish() {
      if (!this.w) return; const y = this.sy; if (!y) return o.finish.call(this); const win = this.over === 'out', M = y.M, t = this.t, k = this.kills; for (const O of [...y.mine]) this.syFree(O); const ch = y.pick; o.finish.call(this); this.sy = null; const c = $('#sycp'); if (c) c.hidden = true; $('#pause p').textContent = '放棄行動會失去身上所有裝備，安全箱內的物品除外'; $('#pq').textContent = '放棄行動';
      if (!win || y.loan) { const now = S; S = JSON.parse(y.s0); if (win) { S.sk = now.sk; S.gmx = now.gmx; S.st = now.st; } } const d = SY.d(); for (const f of y.files) if (!d.files.includes(f)) d.files.push(f); let R = []; if (win) { if (ch) d.end = ch; R = SY.reward(y.i); } SY.sel = win && y.i + 1 < STORY.length ? y.i + 1 : y.i;
      const fin = win && y.i === STORY.length - 1, E = fin && ENDS[d.end || 'open']; $('#end').innerHTML = `<div class="${win ? 'win' : 'lose'} syend"><h2>${win ? fin ? E[0] : '任務完成' : '任務中止'}<small>第 ${y.i + 1} 章　${M.n}</small></h2>${win ? (fin ? E.slice(1) : [M.end]).map(x => `<p>${x}</p>`).join('') : '<p>裝備沒有損失，可以隨時重新開始。</p>'}<dl><dt>用時</dt><dd>${Math.floor(t / 60)} 分 ${Math.floor(t % 60)} 秒</dd><dt>擊倒</dt><dd>${k}</dd>${R.length ? `<dt>獲得</dt><dd>${R.map(([a, n]) => a === 'cash' ? money(n) : `${esc(IT[a].n)} ×${n}`).join('<br>')}</dd>` : ''}</dl><button class="pri big" data-a="home">返回基地</button></div>`; $('#end').hidden = false; Store.save(); UI.show('story');
    },
    hurt(z, d, q) { return o.hurt.call(this, z, this.sy ? d * this.sy.D[2] : d, q); },
    target() { const b = o.target.call(this), y = this.sy; if (!y) return b; if (y.npc && y.s && y.s.t === 'talk' && !y.fin && hyp(...vsub(y.npc.pos, this.p.pos)) < 3) return { k: 'sy', o: { k: 'npc' }, n: y.s.act }; if (b && b.k === 'item' && b.o.sy) return y.fin && b.o.sy.k !== 'file' ? null : { k: 'sy', o: b.o.sy, n: b.o.sy.n }; return b; },
    use() {
      const t = this.tgt, y = this.sy; if (!y || !t || t.k !== 'sy') return o.use.call(this); if (this.over || y.use) return; if (t.o.k === 'npc') { y.npc.tyaw = y.npc.yaw = Math.atan2(y.npc.pos[0] - this.p.pos[0], y.npc.pos[2] - this.p.pos[2]); poseActor(y.npc); return this.syDone(); }
      if (t.o.k === 'file') { const M = y.M; y.files.push(M.id); this.syFree(t.o); AU.play('cloth', null, { v: .5 }); this.toast(`取得檔案：${M.file.n}，可在故事頁閱讀`, 'good'); return; } y.use = { o: t.o, t: 0, d: t.o.d || 4, p: [...this.p.pos] }; AU.play('latch', t.o.pos, { v: .6 });
    },
    update(dt) { o.update.call(this, dt); if (this.sy && (!this.over || this.coop)) this.syUpd(dt); },
    // 互動物件完成；多人時由任何一人完成都算
    syUse(i) { const y = this.sy, q = y.pts[i], O = q && q.O; if (!O || q.ok) return; q.ok = 1; AU.play('boltf', O.pos, { v: .5 }); if (y.s.obj === 'charge') { O.k = 'set'; O.n = ''; O.it.sy = { k: 'set' }; O.it.p = [0, -999, 0]; } else this.syFree(O); this.syCheck(); },
    syWho() { return [this.p.pos]; },
    syUpd(dt) {
      const y = this.sy, s = y.s, p = this.p.pos; if (!y.s1) y.s1 = JSON.stringify(S); if (y.cur) { y.dt -= dt; if (y.dt <= 0) this.syNext(); } if (y.wait && !y.cur) { const f = y.wait; y.wait = null; f(); return; } if (!s || y.fin) return; const W = this.syWho(), near = (q, r) => W.some(p => hyp(q[0] - p[0], q[2] - p[2]) < r && Math.abs(q[1] - p[1]) < 5);
      if (y.use) { const u = y.use; u.t += dt; if (hyp(...vsub(u.p, p)) > 1.6 || this.inp.fire) { y.use = null; this.toast('動作中斷'); } else if (u.t >= u.d) { y.use = null; this.syUse(y.pts.findIndex(q => q.O === u.o)); } }
      if (y.lim) { y.lim -= dt; if (y.lim <= 0) { y.lim = 0; return this.syLose('時間到了。'); } }
      switch (s.t) {
        case 'goto': if (near(s._at, s.r)) this.syDone(); break;
        case 'use': if (y.pts.every(q => q.ok)) this.syDone(); break;
        case 'clear': case 'boss': if (y.sq.every(a => a.dead)) this.syDone(); break;
        case 'hold': { const ins = near(s._at, s.r); y.ins = ins; if (ins) { y.t += dt; for (; y.w < s.waves.length && y.t >= s.waves[y.w][0]; y.w++) y.sq.push(...this.syWave(this.syCount(s.waves[y.w][1]), s._at)); } if (y.t >= s.sec) this.syDone(); } break;
        case 'choice': if (!y.pick && near(s._at, 16) && !y.cur && !UI.dlgOn) this.syChoose(s); break;
      }
    },
    syChoose(s) { const y = this.sy; y.pick = '?'; this.paused = true; document.exitPointerLock && document.exitPointerLock(); let e = $('#sych'); if (!e) { e = document.createElement('div'); e.id = 'sych'; document.body.append(e); } e.hidden = false; e.innerHTML = `<div><h2>${s.txt}</h2>${s.opts.map(q => `<button data-k="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span></button>`).join('')}</div>`; e.onclick = v => { const b = v.target.closest('[data-k]'); if (!b) return; y.pick = b.dataset.k; e.hidden = true; this.paused = false; if (!CFG.touch) this.lock(); this.sySay(y.pick === 'open' ? [['me', '全部公開。他們已經被藏得夠久了。'], ['ying', '好。那就讓所有人都看見。']] : [['me', '把名字蓋掉再發。他們不欠任何人解釋。'], ['ying', '會比較難打，但這樣才對得起他們。']]); this.syDone(); }; },
    // 夥伴：跟著玩家、只和敵人交戰、不會倒下
    foe(a) {
      const al = this.sy && this.sy.ally; if (!al || a.dummy) return o.foe.call(this, a); const P = this.fP || (this.fP = { pl: 1 }); P.p = this.p; P.c = this.cam; P.over = this.over; const N = this.fN || (this.fN = { p: { pos: [1e5, 0, 1e5], st: 0, eye: 1.6, sp: 0 }, c: [1e5, 1, 1e5], over: 1 });
      if (a.ally) { if (a.ft > this.t && a.fo) return a.fo.dead ? N : this.fv(a.fo); a.ft = this.t + .5; let b = null, m = 60; const e = [a.pos[0], a.pos[1] + 1.6, a.pos[2]]; for (const q of this.ai) { if (q.dead || q.ally || q.dummy) continue; const d = hyp(...vsub(q.pos, a.pos)); if (d < m && (q.state === 'combat' || d < 18) && this.w.los(e, [q.pos[0], q.pos[1] + 1.4, q.pos[2]])) { m = d; b = q; } } a.fo = b; return b ? this.fv(b) : N; }
      if (a.ft > this.t) return a.fo === al ? this.fv(al) : P; a.ft = this.t + rnd(.6, 1.2); const dp = hyp(...vsub(this.p.pos, a.pos)), da = hyp(...vsub(al.pos, a.pos)); a.fo = da < dp * .7 && Math.random() < .6 ? al : 1; return a.fo === al ? this.fv(al) : P;
    },
    think(a) { if (a.ally && !a.dummy) { const p = this.p.pos, d = hyp(p[0] - a.pos[0], p[2] - a.pos[2]); a.wait = 1; for (const k in a.hp) a.hp[k] = 400; a.bleed = 0; if (a.state !== 'idle' && (!a.fo || a.fo.dead || d > 32)) { a.state = 'idle'; a.path = null; a.see = 0; a.last = null; } if (d > 60 || Math.abs(p[1] - a.pos[1]) > 3 && d > 14 && (a.stk = (a.stk || 0) + 1) > 14) { a.stk = 0; const c = Math.cos(this.p.yaw), s = Math.sin(this.p.yaw), n = this.w.nodeAt(p[0] + s * 5, p[1], p[2] + c * 5, 3); if (n >= 0) { const N = this.w.nn ** 2, k = n % N, of = this.w.S / 2; a.pos = [k % this.w.nn - of + .5, this.w.nh[(n / N) | 0][k], ((k / this.w.nn) | 0) - of + .5]; a.path = null; } } else if (a.state === 'idle' && a.fo && !a.fo.dead && d < 30) { const q = a.fo.pos; a.tyaw = Math.atan2(a.pos[0] - q[0], a.pos[2] - q[2]); this.alert(a, [...q], 1, a.fo); } else if (a.state === 'idle' && d > 5 && (!a.path || hyp(a.path[a.path.length - 1][0] - p[0], a.path[a.path.length - 1][2] - p[2]) > 6)) { a.pcd = 0; const g = (this.p.yaw || 0) + .7, q = [p[0] + Math.sin(g) * 2.4, p[1], p[2] + Math.cos(g) * 2.4]; if (!this.go(a, q, d > 10)) this.go(a, p, d > 10); if (a.path) a.run = d > 10; } return o.think.call(this, a); } if (a.hunt && !a.dead && this.sy && a.state !== 'combat' && (a.hT || 0) < this.t) { a.hT = this.t + 3.5 + rnd(2); const d = hyp(...vsub(this.p.pos, a.pos)), P = d > 2.5 && this.syPath(a.pos, this.p.pos); a.state = 'seek'; a.seekT = 6; a.last = [...this.p.pos]; a.sk = 1; if (P) { a.path = P; a.pi = 1; a.run = d > 16; } } return o.think.call(this, a); },
    hos(a) { return this.sy && a.ally ? false : o.hos.call(this, a); },
    hitAI(a, z, b, q, vr) { if (a.ally) { if ((b.own || 'p') !== 'p') a.flin = .4; return; } return o.hitAI.call(this, a, z, b, q, vr); },
    killAI(a, z, d, by) { if (a.ally) { for (const k in a.hp) a.hp[k] = 400; return; } return o.killAI.call(this, a, z, d, by && by.ally ? by : by); },
    hudInit() { o.hudInit.call(this); const e = $('#hud'); e.classList.toggle('story', !!this.sy); },
    hud(dt) { o.hud.call(this, dt); const y = this.sy, e = $('#syo'); if (!y || !e || !RAIDING || !y.s) return; if (y.use) { const pr = $('#prog'); pr.hidden = false; pr.querySelector('span').textContent = y.use.o.n || '處理中'; pr.querySelector('u').style.width = clamp(y.use.t / y.use.d) * 100 + '%'; } const s = y.s; if (!this.over && !UI.open) this.syMark(); y.ht = (y.ht || 0) - dt; if (y.ht > 0) return; y.ht = .2; let x = ''; if (s.t === 'use' && y.pts.length > 1) x = `${y.pts.filter(q => q.ok).length}／${y.pts.length}`; else if (s.t === 'clear' || s.t === 'boss') x = `剩餘 ${y.sq.filter(a => !a.dead).length} 人`; else if (s.t === 'hold') x = y.ins ? `${Math.max(0, Math.ceil(s.sec - y.t))} 秒` : '回到防守範圍'; if (y.lim) x = `剩餘 ${Math.floor(y.lim / 60)}:${String(Math.floor(y.lim % 60)).padStart(2, '0')}`; const h = `<b>${s.txt}</b>${x ? `<em>${x}</em>` : ''}${s.t === 'hold' ? `<i><u style="width:${clamp(y.t / s.sec) * 100}%"></u></i>` : ''}`; if (e.innerHTML !== h) e.innerHTML = h; },
    syTargets() { const y = this.sy, s = y.s, L = []; if (!s || y.fin) return L; if (s.t === 'use') for (const q of y.pts) { if (!q.ok) L.push([q.q, 1]); } else if (s.t === 'talk') L.push([y.npc.pos, 1.7]); else if (s.t === 'clear' || s.t === 'boss') { const A = y.sq.filter(a => !a.dead); if (A.length > 2 && hyp(s._at[0] - this.p.pos[0], s._at[2] - this.p.pos[2]) > 40) L.push([s._at, 2]); else for (const a of A) L.push([a.pos, 2, 1]); } else L.push([s._at, 1.4]); return L; },
    // 目標標記：畫在準星層上
    syMark() {
      const cv = $('#ret'), x = cv.getContext('2d'), W = VW(), H = VH(), f = 2 * Math.atan(Math.tan(CFG.fov * PI / 360) / (this.zNow || 1)), k = H / 2 / Math.tan(f / 2), put = (q, h, c, sm) => { const v = vsub([q[0], q[1] + h, q[2]], this.cam), dz = vdot(v, this.fwd), d = hyp(...v); let X = vdot(v, this.rt), Y = vdot(v, this.up), off = 0; if (dz > .1) { X = W / 2 + X / dz * k; Y = H / 2 - Y / dz * k; } else { X = X > 0 ? 1e5 : -1e5; Y = H / 2; off = 1; } const m = 34, X2 = clamp(X, m, W - m), Y2 = clamp(Y, 92, H - 96); off = off || X2 !== X || Y2 !== Y; const near = d < 2.4; x.save(); x.globalAlpha = near ? .25 : hyp(X2 - W / 2, Y2 - H / 2) < 60 && this.p.ads > .5 ? .25 : .92; x.translate(X2, Y2); const r = sm ? 5 : 8; x.fillStyle = c; x.strokeStyle = 'rgba(8,14,13,.85)'; x.lineWidth = 2.5; x.beginPath(); if (off) { const a = X2 <= m ? PI : X2 >= W - m ? 0 : Y2 <= 92 ? -PI / 2 : PI / 2; x.rotate(a); x.moveTo(r + 3, 0); x.lineTo(-r + 2, -r); x.lineTo(-r + 2, r); x.closePath(); x.stroke(); x.fill(); x.rotate(-a); } else { x.moveTo(0, -r); x.lineTo(r, 0); x.lineTo(0, r); x.lineTo(-r, 0); x.closePath(); x.stroke(); x.fill(); } if (!sm) { x.font = '700 13px "Noto Sans TC","PingFang TC",sans-serif'; x.textAlign = 'center'; x.lineWidth = 3.5; const t = `${Math.round(d)} 公尺`; x.strokeText(t, 0, 25); x.fillText(t, 0, 25); } x.restore(); };
      for (const [q, h, en] of this.syTargets()) put(q, h, en ? '#ef8a72' : '#9fe3cf', 0); for (const O of this.sy.mine) if (O.k === 'file' && hyp(...vsub(O.pos, this.p.pos)) < 26) put(O.pos, 1.2, '#e6c27a', 1); if (this.sy.ally && hyp(...vsub(this.sy.ally.pos, this.p.pos)) > 3) put(this.sy.ally.pos, 2.1, '#8fb9e8', 1);
    },
    drawMap(...a) { o.drawMap.apply(this, a); const y = this.sy; if (!y || !y.s) return; const c = $('#mapc'), x = c.getContext('2d'), N = c.width, W = this.w, L = this.syTargets(); for (const [q] of L) { const X = clamp((q[0] / W.S + .5) * N, 16, N - 16), Y = clamp((q[2] / W.S + .5) * N, 16, N - 16); x.fillStyle = '#c2452a'; x.strokeStyle = '#fff4dc'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, 12, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(X, Y, 4, 0, TAU); x.fillStyle = '#fff4dc'; x.fill(); } const d = L[0] ? Math.round(hyp(L[0][0][0] - this.p.pos[0], L[0][0][2] - this.p.pos[2])) : 0; $('#mapx').innerHTML = `<span>${esc(y.s.txt)}　${d} 公尺</span>`; },
  });
  { const w0 = RD.who; RD.who = function () { return w0 ? w0.call(this) : ''; }; }
  const c0 = Store.clean; Store.clean = function (q) { const s = c0.call(this, q); s.story = SY.clean(q.story); return s; };
  // ───── 故事頁 ─────
  UI.v_story = function () {
    const d = SY.d(), ready = S.eq.g1 || S.eq.g2 || S.eq.pis; if (SY.sel === undefined) SY.sel = Math.min(d.ch, STORY.length - 1); const i = clamp(SY.sel, 0, Math.min(d.ch, STORY.length - 1)), M = STORY[i], dn = d.done[M.id], tab = SY.tab || 'm'; if (SY.loan === undefined) SY.loan = 0; const loan = ready ? SY.loan : 1;
    const env = envOf(M.env).n, tabs = `<div class="tabs"><button data-sy="tm" class="${tab === 'm' ? 'on' : ''}">任務</button><button data-sy="tf" class="${tab === 'f' ? 'on' : ''}">檔案 ${d.files.length}／${STORY.length}</button></div>`;
    if (tab === 'f') return `<div class="sty"><div class="sthd"><h2>潮線<small>檔案</small></h2>${tabs}</div><div class="stf">${STORY.map((m, k) => d.files.includes(m.id) ? `<article><h3>${m.file.n}<small>${MAPS[m.map].n}</small></h3><p>${m.file.x}</p></article>` : `<article class="no"><h3>尚未找到<small>${k <= d.ch ? MAPS[m.map].n : '未解鎖'}</small></h3><p>${k <= d.ch ? `藏在第 ${k + 1} 章的場景裡，靠近時會出現黃色標記。` : '推進主線後開放。'}</p></article>`).join('')}</div></div>`;
    return `<div class="sty"><div class="sthd"><h2>潮線<small>故事模式</small></h2>${tabs}</div><div class="stm"><ol>${STORY.map((m, k) => `<li><button data-sych="${k}" ${k > d.ch ? 'disabled' : ''} class="${k === i ? 'on' : ''}"><b>${k + 1}</b><span>${k > d.ch ? '未解鎖' : m.n}<small>${k > d.ch ? '完成上一章' : MAPS[m.map].n}</small></span>${d.done[m.id] ? '<em>完成</em>' : ''}</button></li>`).join('')}</ol><section><div class="sth" style="background-image:url(img/${M.map}.jpg)"><div><h3>第 ${i + 1} 章　${M.n}</h3><span>${MAPS[M.map].n}　${env}${M.ally ? `　${CAST[M.ally][0]}同行` : ''}</span></div></div><div class="stb">${M.brief.map(x => `<p>${x}</p>`).join('')}${dn ? `<p class="stn">${i === STORY.length - 1 ? ENDS[d.end || 'open'].slice(1).join('<br>') : M.end}</p>` : ''}<div class="sto"><b>難度</b>${DIFS.map((q, k) => `<button data-sydf="${k}" class="${k === d.dif ? 'on' : ''}" aria-pressed="${k === d.dif}">${q[0]}</button>`).join('')}<small>${DIFS[d.dif][1]}</small></div><div class="sto"><b>裝備</b><button data-sylo="0" class="${loan ? '' : 'on'}" ${ready ? '' : 'disabled'}>自己的裝備</button><button data-sylo="1" class="${loan ? 'on' : ''}">任務配發</button><small>${loan ? '配發步槍、護甲與藥品，結束後歸還' : '完成後保留撿到的物品，失敗不會損失裝備'}</small></div><div class="stg"><span>${dn ? `重玩獎勵　${money(Math.round(M.rew.cash * .25))}` : `獎勵　${money(M.rew.cash)}、${M.rew.items.map(([t, n]) => `${esc(shortN(t))}${n > 1 ? ' ×' + n : ''}`).join('、')}`}</span><button class="pri launch" data-sygo="${i}">${dn ? '重新遊玩' : '開始任務'}</button></div></div></section></div></div>`;
  };
  document.addEventListener('click', e => { const q = s => e.target.closest && e.target.closest('#ui ' + s); let b; if (b = q('[data-sych]')) { SY.sel = +b.dataset.sych; UI.snd(); UI.show('story'); } else if (b = q('[data-sydf]')) { SY.d().dif = +b.dataset.sydf; Store.save(); UI.snd(); UI.show('story'); } else if (b = q('[data-sylo]')) { SY.loan = +b.dataset.sylo; UI.snd(); UI.show('story'); } else if (b = q('[data-sy]')) { SY.tab = b.dataset.sy.slice(1); UI.snd(); UI.show('story'); } else if (b = q('[data-sygo]')) { UI.snd('boltf'); const rd = S.eq.g1 || S.eq.g2 || S.eq.pis; startStory(+b.dataset.sygo, !rd || SY.loan ? 1 : 0); } });
  addEventListener('keydown', e => { if (RAIDING && RD.sy && RD.sy.cur && e.key === 'Enter') { e.preventDefault(); RD.syNext(); } });
}
