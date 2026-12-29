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
    const bonusOf = (len) => (len >= 3 ? CURRY_BONUS3 : CURRY_BONUS2);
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
            for (const e of core.SPECIAL_CURRY_CATALOG) {
                if (e.key === 'gold' || !flags.has(e.key) || !isRegistered(e)) continue;
                res = { key: e.key, name: e.name, image: core.getCurryImage(sample[e.key]) };
                break;
            }
            cache.set(key, res);
            return res;
        }
        // 並び（起点→…→置いたマス）から、重ならないように特殊カレーを拾う。
        // 先に「連続2マス」を起点側から順に全部見て、使われなかったマスで「連続3マス」を見る（余計な食材が混ざって倍率が上がらないように、小さい並びを優先）。
        // 例：タマゴ・チーズ・チーズ・チーズ(・チーズ)なら、先頭のふわとろオム(2マス)が先に成立し、残りのチーズ3つでチーズまみれ(3マス)になる
        function findCurries(items) {
            const used = items.map(() => false), out = [];
            for (let size = 2; size <= 3; size++) {
                for (let i = 0; i + size <= items.length; i++) {
                    let free = true; for (let k = i; k < i + size; k++) if (used[k]) { free = false; break; }
                    if (!free) continue;
                    const id = identify(items.slice(i, i + size));
                    if (id) { for (let k = i; k < i + size; k++) used[k] = true; out.push({ key: id.key, name: id.name, image: id.image, start: i, len: size, bonus: bonusOf(size) }); }
                }
            }
            return out.sort((x, y) => x.start - y.start);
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
        return { r, c, lines, flipped, curries, mult, damage: Math.round(flipped * DMG_PER_CELL * mult) };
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
    const api = { SIZE, DMG_PER_CELL, START_HP, CURRY_BONUS2, CURRY_BONUS3, bonusOf, PIECE_KINDS, DIRS, opp, newBoard, cloneBoard, setupBoard, getFlipLines, validMoves, countColor, isFull,
        makeCurryJudge, evaluateMove, applyMove, chooseBestMove, drawPieces, finalResult };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RVLogic = api;
})(typeof window !== 'undefined' ? window : this);
