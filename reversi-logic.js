// ============================================================
// リバーシカレー：ゲームロジック（画面に依存しない純粋なルール部分）
// ・色が付くのは駒ではなく「マス」。駒（食材）はマスに残り続ける。
// ・盤のマスは null か { c:'B'|'W', f:'食材名' }（B=茶=先攻、W=白=後攻）
// ============================================================
(function (root) {
    'use strict';
    const SIZE = 8, DMG_PER_CELL = 10, START_HP = 3000, CURRY_BONUS2 = 1.2, CURRY_BONUS3 = 1.4, PIECE_KINDS = 10;
    const DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    // 特殊カレーのダメージ倍率：条件が2つの食材なら×1.2、3つの食材なら×1.4
    // 個別指定：同じ食材3つの特殊カレー×1.6、わんぱく×1.5、3匹のわんぱく兄弟×1.7
    const BONUS_BY_KEY = { tonton: 1.7, wanpaku: 1.5, cheese: 1.6, shrimp: 1.6, banana: 1.6, ninniku: 1.6 };
    const bonusOf = (len, key) => (key && BONUS_BY_KEY[key]) || (len >= 3 ? CURRY_BONUS3 : CURRY_BONUS2);
    // 特殊カレー固有の効果（プレイヤーに見せる説明には載せない）
    // halve=次の敵の攻撃を半減／miss=次の敵の攻撃が50%でミス／guard=次の敵の攻撃を50%で無効／heal=HP+50／plus=ダメージ+30／extra=敵の次のターンを飛ばしてもう一度
    const EFFECT_BY_KEY = { fluffyomelette: 'halve', tricaviar: 'halve', ratatouille: 'halve', potesara: 'halve', illusion: 'miss', kaitate: 'guard',
        seafood: 'heal', poison: 'plus', poisonapple: 'plus', sticky: 'extra', banana: 'extra' };
    // 効果の理由表示用の名前
    const LABEL_BY_KEY = { fluffyomelette: 'ふわとろオム', tricaviar: '世界三大珍味', ratatouille: 'ラタトゥイユ', potesara: 'ほくほくポテサラ', illusion: '幻惑',
        kaitate: '貝の盾', seafood: '海鮮', poison: '毒', poisonapple: '毒りんご', sticky: 'ネバネバ', banana: 'バナナ' };
    const HEAL_AMOUNT = 50, PLUS_AMOUNT = 30, TRIGGER_RATE = 0.5;
    // 開始HP：引き直し1回目は無料、2回目から1回につき-500
    const startHpFor = (rerolls) => START_HP - 500 * Math.max(0, rerolls - 1);
    const inb = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;
    const opp = (c) => (c === 'B' ? 'W' : 'B');

    function newBoard() { return Array.from({ length: SIZE }, () => Array(SIZE).fill(null)); }
    function cloneBoard(b) { return b.map(row => row.map(x => (x ? { c: x.c, f: x.f } : null))); }

    // 開始時の中央4マス（標準リバーシと同じ配置）。ownerPieces[色]=その色の持ち主の10種
    function setupBoard(board, piecesByColor, rnd) {
        rnd = rnd || Math.random;
        const pick = (col) => piecesByColor[col][Math.floor(rnd() * piecesByColor[col].length)];
        board[3][3] = { c: 'W', f: pick('W') };
        board[4][4] = { c: 'W', f: pick('W') };
        board[3][4] = { c: 'B', f: pick('B') };
        board[4][3] = { c: 'B', f: pick('B') };
        return board;
    }

    // (r,c)に color が置いたときの方向別の裏返し情報。置けなければ空配列
    // 戻り値: [{ dir, anchor:[r,c], cells:[[r,c],...] }]（cellsは置いた場所に近い順）
    function getFlipLines(board, r, c, color) {
        if (!inb(r, c) || board[r][c]) return [];
        const res = [];
        DIRS.forEach(function (d) {
            const cells = [];
            let rr = r + d[0], cc = c + d[1];
            while (inb(rr, cc) && board[rr][cc] && board[rr][cc].c === opp(color)) { cells.push([rr, cc]); rr += d[0]; cc += d[1]; }
            if (cells.length > 0 && inb(rr, cc) && board[rr][cc] && board[rr][cc].c === color) res.push({ dir: d, anchor: [rr, cc], cells: cells });
        });
        return res;
    }
    function validMoves(board, color) {
        const out = [];
        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (getFlipLines(board, r, c, color).length) out.push([r, c]);
        return out;
    }
    function countColor(board, color) { let n = 0; board.forEach(row => row.forEach(x => { if (x && x.c === color) n++; })); return n; }
    function isFull(board) { return board.every(row => row.every(Boolean)); }

    // ---- 特殊カレー判定 ----
    // core: RV_CORE（本編から抜き出した判定）、isRegistered(catalogEntry): 図鑑登録済みか
    function makeCurryJudge(core, isRegistered) {
        const cache = new Map();
        // 複数の特殊カレーの条件に当てはまるときの優先順（条件が厳しい・固有のものを先に。本編は一部を乱択だが、リバーシでは固定）
        const PRIORITY = ['poisonapple','tonton','tricaviar','kyoyasai','hamburg','keemamush','oden','chana','gatling','sandai','potesara','aori','ninniku','poison',
            'ratatouille','kaitate','greencurry','fluffyomelette','margherita','sticky','illusion','cheese','shrimp','banana','pine','wanpaku','homerun','seed','seafood'];
        const ordered = core.SPECIAL_CURRY_CATALOG.slice().sort(function (a, b) {
            const ia = PRIORITY.indexOf(a.key), ib = PRIORITY.indexOf(b.key);
            return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
        });
        // 並び（2〜3個の食材）が、図鑑登録済みの特殊カレーの条件に当てはまるか。当てはまればカレー情報を返す
        function identify(items) {
            const key = items.join('|');
            if (cache.has(key)) return cache.get(key);
            const flags = new Set(), sample = {};
            for (let t = 0; t < 10; t++) { // 本編の調理判定は候補が複数あるとき乱択のため、複数回試して出うる特殊カレーを集める
                const cur = core.buildCurryFromMaterials(items, '');
                core.SPECIAL_CURRY_CATALOG.forEach(function (e) { if (e.key !== 'gold' && cur[e.skillFlag]) { flags.add(e.key); if (!sample[e.key]) sample[e.key] = cur; } });
            }
            let res = null;
            for (const e of ordered) {
                if (e.key === 'gold' || !flags.has(e.key) || !isRegistered(e)) continue;
                res = { key: e.key, name: e.name, image: core.getCurryImage(sample[e.key]) };
                break;
            }
            cache.set(key, res);
            return res;
        }
        // 並び（起点→…→置いたマス）を起点側から順に見て、重ならないように特殊カレーを拾う。
        // 各位置で、まず「本当に3つ必要な連続3マス」（その中の連続2マスだけでも同じカレーになるものは除く）を見て、なければ連続2マスを見る。
        // 例：タマゴ・チーズ・チーズ・チーズ(・チーズ)なら、先頭のふわとろオム(2マス)が先に成立し、残りのチーズ3つでチーズまみれ(3マス)になる。
        // 例：〇・タマゴ・チーズ のように無関係な食材が混ざっても、ふわとろオムは2マスの扱い（倍率が上がらない）
        function findCurries(items) {
            const out = [];
            let i = 0;
            while (i < items.length) {
                let hit = null;
                if (i + 3 <= items.length) {
                    const id3 = identify(items.slice(i, i + 3));
                    if (id3) {
                        const sub1 = identify(items.slice(i, i + 2)), sub2 = identify(items.slice(i + 1, i + 3));
                        if (!(sub1 && sub1.key === id3.key) && !(sub2 && sub2.key === id3.key)) hit = { id: id3, len: 3 };
                    }
                }
                if (!hit && i + 2 <= items.length) { const id2 = identify(items.slice(i, i + 2)); if (id2) hit = { id: id2, len: 2 }; }
                if (hit) { out.push({ key: hit.id.key, name: hit.id.name, image: hit.id.image, start: i, len: hit.len, bonus: bonusOf(hit.len, hit.id.key) }); i += hit.len; } else i++;
            }
            return out;
        }
        return { identify, findCurries };
    }

    // 1手の評価：裏返すマス・成立する特殊カレー・ダメージ
    function evaluateMove(board, r, c, color, piece, judge) {
        const lines = getFlipLines(board, r, c, color);
        if (!lines.length) return null;
        let flipped = 0; const curries = [];
        lines.forEach(function (ln) {
            flipped += ln.cells.length;
            const seq = [ln.anchor].concat(ln.cells.slice().reverse()); // 起点側→置いた側の順に並べる
            const items = seq.map(p => board[p[0]][p[1]].f).concat([piece]);
            const cells = seq.concat([[r, c]]);
            judge.findCurries(items).forEach(function (h) { curries.push(Object.assign({}, h, { cells: cells.slice(h.start, h.start + h.len) })); });
        });
        let mult = 1; curries.forEach(function (cu) { mult *= cu.bonus; });
        mult = Math.round(mult * 10000) / 10000;
        const fx = { halve: false, miss: false, guard: false, heal: 0, plus: 0, extra: false, src: {} };
        curries.forEach(function (cu) {
            const e = EFFECT_BY_KEY[cu.key];
            if (e === 'heal') fx.heal += HEAL_AMOUNT; else if (e === 'plus') fx.plus += PLUS_AMOUNT; else if (e) fx[e] = true;
            if (e && !fx.src[e]) fx.src[e] = LABEL_BY_KEY[cu.key] || cu.name;
        });
        return { r, c, lines, flipped, curries, mult, fx, damage: Math.round(flipped * DMG_PER_CELL * mult) + fx.plus };
    }
    function applyMove(board, mv, color, piece) {
        board[mv.r][mv.c] = { c: color, f: piece };
        mv.lines.forEach(ln => ln.cells.forEach(p => { board[p[0]][p[1]].c = color; }));
    }
    // PC：一番ダメージの大きいマス（同点はランダム）
    function chooseBestMove(board, color, piece, judge, rnd) {
        rnd = rnd || Math.random;
        let best = [], bestDmg = -1;
        validMoves(board, color).forEach(function (m) {
            const ev = evaluateMove(board, m[0], m[1], color, piece, judge);
            if (ev.damage > bestDmg) { bestDmg = ev.damage; best = [ev]; } else if (ev.damage === bestDmg) best.push(ev);
        });
        return best.length ? best[Math.floor(rnd() * best.length)] : null;
    }
    // 完全ランダム：置ける場所からでたらめに選ぶ
    function chooseRandomMove(board, color, piece, judge, rnd) {
        rnd = rnd || Math.random;
        const ms = validMoves(board, color); if (!ms.length) return null;
        const m = ms[Math.floor(rnd() * ms.length)];
        return evaluateMove(board, m[0], m[1], color, piece, judge);
    }
    // リバーシとしての行動：定石（角を取る・角の隣は避ける・辺を好む）で選び、同点なら多く裏返せる手
    const POS_W = [[100,-20,10,5,5,10,-20,100],[-20,-50,-2,-2,-2,-2,-50,-20],[10,-2,1,1,1,1,-2,10],[5,-2,1,0,0,1,-2,5],[5,-2,1,0,0,1,-2,5],[10,-2,1,1,1,1,-2,10],[-20,-50,-2,-2,-2,-2,-50,-20],[100,-20,10,5,5,10,-20,100]];
    function reversiScore(board, r, c) {
        let w = POS_W[r][c];
        // 角がすでに埋まっているなら、その隣は危険ではない
        const cr = r < 4 ? 0 : 7, cc = c < 4 ? 0 : 7;
        const nearCorner = (Math.abs(r - cr) <= 1 && Math.abs(c - cc) <= 1) && !(r === cr && c === cc);
        if (nearCorner && board[cr][cc]) w = 5;
        return w;
    }
    function chooseReversiMove(board, color, piece, judge, rnd) {
        rnd = rnd || Math.random;
        let best = [], bestScore = -Infinity;
        validMoves(board, color).forEach(function (m) {
            const ev = evaluateMove(board, m[0], m[1], color, piece, judge);
            const sc = reversiScore(board, m[0], m[1]) + ev.flipped * 0.5;
            if (sc > bestScore) { bestScore = sc; best = [ev]; } else if (sc === bestScore) best.push(ev);
        });
        return best.length ? best[Math.floor(rnd() * best.length)] : null;
    }
    // げそまきタコ助：幻惑カレーができる手を最優先。なければリバーシの定石
    function findIllusionMove(board, color, piece, judge) {
        let best = null;
        validMoves(board, color).forEach(function (m) {
            const ev = evaluateMove(board, m[0], m[1], color, piece, judge);
            if (ev.curries.some(c => c.key === 'illusion') && (!best || ev.damage > best.damage)) best = ev;
        });
        return best;
    }
    function chooseIllusionFirstMove(board, color, piece, judge, rnd) { return findIllusionMove(board, color, piece, judge) || chooseReversiMove(board, color, piece, judge, rnd); }
    // 食材10種の抽選（重複なし）
    function drawPieces(pool, rnd) {
        rnd = rnd || Math.random;
        const a = pool.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
        return a.slice(0, Math.min(PIECE_KINDS, a.length));
    }
    // 最終結果：盤の色の数×10を相手に与える。戻り値 { hpB, hpW, winner:'B'|'W'|null }
    function finalResult(board, hpB, hpW) {
        const nb = countColor(board, 'B'), nw = countColor(board, 'W');
        const b = hpB - nw * DMG_PER_CELL, w = hpW - nb * DMG_PER_CELL;
        return { hpB: b, hpW: w, dmgToB: nw * DMG_PER_CELL, dmgToW: nb * DMG_PER_CELL, winner: b > w ? 'B' : (w > b ? 'W' : null) };
    }
    const api = { SIZE, DMG_PER_CELL, START_HP, startHpFor, TRIGGER_RATE, CURRY_BONUS2, CURRY_BONUS3, bonusOf, PIECE_KINDS, DIRS, opp, newBoard, cloneBoard, setupBoard, getFlipLines, validMoves, countColor, isFull,
        makeCurryJudge, evaluateMove, applyMove, chooseBestMove, chooseRandomMove, chooseReversiMove, reversiScore, findIllusionMove, chooseIllusionFirstMove, drawPieces, finalResult };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RVLogic = api;
})(typeof window !== 'undefined' ? window : this);
