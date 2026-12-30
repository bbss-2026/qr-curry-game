// ============================================================
// リバーシカレー：画面・進行（本編とは独立したファイル。保存データは本編と共通＝localStorageを読み取り専用で使う）
// 開発用URLパラメータ：?all=1 で図鑑の特殊カレーを全て登録済み扱い／?me=ID はなし
// ============================================================
(function () {
    'use strict';
    const L = window.RVLogic, core = window.RV_CORE;
    const $ = (id) => document.getElementById(id);
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const params = new URLSearchParams(location.search);
    const DEV_ALL = params.get('all') === '1';
    // 対戦相手（ai: best=一番ダメージの大きい手／random=完全ランダム／reversi=リバーシの定石）
    const OPPONENTS = [
        { id: 'maharaja', name: 'マハラジャ', icon: 'botimage/bot05.png', ai: 'best' },
        { id: 'takashi', name: 'タカシ', icon: 'botimage/bot01.png', ai: 'random' },
        { id: 'leon', name: 'レオン', icon: 'botimage/bot02.png', ai: 'reversi' },
        // げそまきタコ助：幻惑カレー最優先（それ以外はリバーシの定石）。必殺は食材チョイスで幻惑最優先。駒は幻惑系5種固定＋初級くじから5つ
        { id: 'tako', name: 'げそまきタコ助', icon: 'botimage/bot21.png', ai: 'illusion', fixedPieces: ['イカ', 'タコ', 'マッシュルーム', 'アオリイカ', 'ポルチーニ'] }
    ];
    const OPP_ULT = { best: 'piece', random: 'double', reversi: 'double', illusion: 'piece' }; // 敵ごとの必殺技（食材チョイス／ダメージ2倍）
    const OPP_MOVE = { best: 'chooseBestMove', random: 'chooseRandomMove', reversi: 'chooseReversiMove', illusion: 'chooseIllusionFirstMove' };
    function makePcPieces() {
        const fixed = (PC_PROFILE.fixedPieces || []).filter(function (n) { return core.masterIngredients[n]; });
        if (!fixed.length) return L.drawPieces(pool);
        const M = core.masterIngredients;
        const normal = Object.keys(M).filter(function (k) { return M[k].shop === 0 && core.isIngredientAvailable(k) && fixed.indexOf(k) === -1 && k !== '金箔'; }); // 初級くじの食材
        return fixed.concat(L.drawPieces(normal).slice(0, L.PIECE_KINDS - fixed.length));
    }
    let PC_PROFILE = OPPONENTS[0];
    function chooseOpp(i) {
        PC_PROFILE = OPPONENTS[i];
        document.querySelectorAll('#oppSelect .opp').forEach(function (el, k) { if (k === i) el.classList.add('sel'); else el.classList.remove('sel'); });
    }
    function buildOppSelect() {
        $('oppSelect').innerHTML = OPPONENTS.map(function (o) { return '<div class="opp"><img src="' + o.icon + '" alt="">' + o.name + '</div>'; }).join('');
        document.querySelectorAll('#oppSelect .opp').forEach(function (el, k) { el.onclick = function () { se('sound/punipuni.mp3'); chooseOpp(k); }; });
        chooseOpp(OPPONENTS.indexOf(PC_PROFILE));
    }
    const MY = 'me', PC = 'pc';

    function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsJSON(k, def) { try { const v = ls(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
    const stats = lsJSON('qr_stats', {});
    const discovered = lsJSON('qr_curry_discovered', {});
    const inventory = lsJSON('qr_curry_inv', {});
    const me = {
        name: ls('qr_curry_pname') || 'プレイヤー',
        icon: (function () { const i = ls('selectedPlayerIcon'); if (!i) return 'myimageicon/mayimage01.png'; return (i.indexOf('/') === -1 && /^mayimage0[1-9]\.png$/.test(i)) ? 'myimageicon/' + i : i; })()
    };
    const isReg = function (e) { return DEV_ALL || stats[e.statFlag] === true; };
    const judge = L.makeCurryJudge(core, isReg);
    // げそまきタコ助は、プレイヤーの図鑑に関係なく幻惑カレーを作れる
    const judgeTako = L.makeCurryJudge(core, function (e) { return e.key === 'illusion' || isReg(e); });
    const pcJudge = () => (PC_PROFILE.ai === 'illusion' ? judgeTako : judge);

    // ---- 音（本編の音源を流用。ミュート設定も本編と共通） ----
    const isMuted = () => ls('qr_muted') === '1'; // 本編と共通の設定（qr_muted）
    const sePool = {};
    function se(src) {
        if (isMuted()) return;
        try { let a = sePool[src]; if (!a) { a = sePool[src] = []; for (let i = 0; i < 3; i++) { const x = new Audio(src); x.volume = .7; a.push(x); } a.i = 0; }
            const x = a[a.i]; a.i = (a.i + 1) % a.length; x.currentTime = 0; x.play().catch(function () {}); } catch (e) {}
    }

    function updateSndIcon() { $('sndImg').src = isMuted() ? 'sound-off2.svg' : 'sound-on2.svg'; }
    $('sndBtn').onclick = function () { try { localStorage.setItem('qr_muted', isMuted() ? '0' : '1'); } catch (e) {} updateSndIcon(); if (!isMuted()) se('sound/pirorin.mp3'); };
    updateSndIcon();

    // ---- 食材の抽選プール：ノーマル・中級・高級のくじで入手できる食材（ゲーム初期から）＋入手済みの食材 ----
    function buildPool() {
        const M = core.masterIngredients;
        return Object.keys(M).filter(function (k) {
            if (k === '金箔') return false;
            const inLottery = (M[k].shop === 0 || M[k].shop === 1 || M[k].shop === 2) && core.isIngredientAvailable(k);
            const owned = !!discovered[k] || (inventory[k] || 0) > 0;
            return inLottery || owned;
        });
    }
    function icoHtml(name, cls) {
        const m = core.masterIngredients[name]; if (!m) return '?';
        return '<img src="' + m.icon + '" alt="" onerror="this.outerHTML=\'<span class=emo>' + m.emoji + '</span>\'">';
    }

    // ---- 準備画面（裏返しのカード10枚を「駒を引く」で1枚ずつ捲る。引き直したいカードを選んで最大5回まで引き直せる） ----
    const MAX_REROLL = 5;
    let myPieces = [], pcPieces = [], pool = [], rerolls = 0, drawn = false, drawBusy = false, selected = new Set();
    function buildCards() {
        $('setupPieces').innerHTML = Array.from({ length: L.PIECE_KINDS }, function () { return '<div class="card10"><div class="in"><div class="b">🍛</div><div class="f"></div></div></div>'; }).join('');
        cardEls().forEach(function (el, i) { el.onclick = function () { toggleSel(i); }; });
    }
    function cardEls() { return Array.prototype.slice.call(document.querySelectorAll('#setupPieces .card10')); }
    function fillCard(i) { const el = cardEls()[i], n = myPieces[i]; el.querySelector('.f').innerHTML = n ? icoHtml(n) + n : ''; }
    function toggleSel(i) {
        if (!drawn || drawBusy || rerolls >= MAX_REROLL) return;
        const el = cardEls()[i];
        if (selected.has(i)) { selected.delete(i); el.classList.remove('sel'); } else { selected.add(i); el.classList.add('sel'); }
        se('sound/punipuni.mp3'); updateSetupButtons();
    }
    function updateSetupButtons() {
        const rb = $('rerollBtn'), sb = $('startBtn'), left = MAX_REROLL - rerolls;
        $('startHp').textContent = '開始HP ' + L.startHpFor(rerolls);
        if (!drawn) rb.textContent = '🃏 駒を引く';
        else if (left <= 0) rb.textContent = '引き直し上限（5回）';
        else rb.textContent = '選択カードを引き直す（あと' + left + '回' + (rerolls === 0 ? '・ペナルティなし' : '・開始HP-500') + '）';
        rb.disabled = drawBusy || (drawn && (left <= 0 || selected.size === 0)); sb.disabled = drawBusy || !drawn;
    }
    function initSetup() {
        pool = buildPool(); rerolls = 0; drawn = false; drawBusy = false; myPieces = []; selected = new Set(); pcPieces = [];
        $('setupInfo').innerHTML = '「駒を引く」で今回使う食材10種が決まります。引き直したいカードを選んで「選択カードを引き直す」を押すと、選んだカードだけが入れ替わります。引き直しは5回までです。2回目以降の引き直しは、開始HPが減ります。<br>図鑑に登録済みの特殊カレーができると、ダメージボーナスがつきます。'
            + (DEV_ALL ? '<br>【開発】全特殊カレー登録済み扱い' : '');
        $('setup').classList.remove('hidden'); $('game').classList.add('hidden'); $('result').classList.remove('show');
        buildCards(); buildOppSelect(); updateSetupButtons();
    }
    $('rerollBtn').onclick = async function () {
        if (drawBusy) return;
        if (drawn && (rerolls >= MAX_REROLL || selected.size === 0)) return;
        drawBusy = true; updateSetupButtons();
        const els = cardEls();
        if (!drawn) {
            myPieces = L.drawPieces(pool); els.forEach(function (_, i) { fillCard(i); });
            for (let i = 0; i < els.length; i++) { els[i].classList.add('open'); se('sound/pirorin.mp3'); await sleep(260); }
            drawn = true;
        } else {
            const idx = Array.from(selected).sort(function (a, b) { return a - b; });
            const kept = myPieces.filter(function (_, i) { return !selected.has(i); });
            let cand = pool.filter(function (n) { return kept.indexOf(n) === -1 && idx.map(function (i) { return myPieces[i]; }).indexOf(n) === -1; });
            if (cand.length < idx.length) cand = pool.filter(function (n) { return kept.indexOf(n) === -1; });
            const fresh = L.drawPieces(cand).slice(0, idx.length);
            idx.forEach(function (i) { els[i].classList.remove('open', 'sel'); }); se('sound/punipuni.mp3'); await sleep(650);
            idx.forEach(function (i, k) { if (fresh[k]) myPieces[i] = fresh[k]; fillCard(i); });
            for (let k = 0; k < idx.length; k++) { els[idx[k]].classList.add('open'); se('sound/pirorin.mp3'); await sleep(260); }
            selected = new Set(); rerolls++;
        }
        await sleep(250); drawBusy = false; updateSetupButtons();
    };
    $('startBtn').onclick = function () { if (drawBusy || !drawn) return; se('sound/battlese.mp3'); startGame(); };
    $('againBtn').onclick = function () { initSetup(); };
    $('backBtn').onclick = function () { location.href = 'game.html'; };

    // ---- 対戦 ----
    const GAUGE_MAX = 5;
    let gauge, ultDouble;
    let board, hp, maxHp, color, turn, nextP, busy, over, curryCount, defEff;
    let pressTimer = null, suppressTapUntil = 0, lastTouchAt = 0, previewOn = false, savedStatus = '';
    function showPreview(r, c) {
        if (busy || over || sideOfColor(turn) !== MY) return false;
        const mv = L.evaluateMove(board, r, c, turn, nextP[MY], judge);
        if (!mv) return false;
        clearPreview(true);
        previewOn = true; if (!savedStatus || !previewOn) savedStatus = $('status').textContent;
        savedStatus = savedStatus || 'あなたの番：光っているマスをタップ';
        if (ultDouble[MY]) mv.damage *= 2;
        mv.curries.forEach(function (cu) { cu.cells.forEach(function (p) { $('c' + p[0] + '_' + p[1]).classList.add('glow'); }); });
        $('status').textContent = mv.curries.length ? (mv.curries.map(function (cu) { return cu.name + ' ×' + cu.bonus; }).join(' ／ ') + '（' + mv.damage + 'ダメージ）') : ('特殊カレーはできません（' + mv.damage + 'ダメージ）');
        return true;
    }
    function clearPreview(keepStatus) {
        if (!previewOn) return; previewOn = false;
        document.querySelectorAll('.cell.glow').forEach(function (d) { d.classList.remove('glow'); });
        if (!keepStatus) $('status').textContent = 'あなたの番：光っているマスをタップ';
    }
    // 特殊カレーの効果が出た理由を盤の上に表示
    async function showEff(text, ms) {
        const e = $('effMsg'); e.textContent = text; e.classList.add('show');
        await sleep(ms || 1400); e.classList.remove('show');
    }
    function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.style.display = 'block'; setTimeout(function () { t.style.display = 'none'; }, ms || 1300); }
    const sideOfColor = (c) => (color[MY] === c ? MY : PC);
    function drawNext(side) { const a = side === MY ? myPieces : pcPieces; nextP[side] = a[Math.floor(Math.random() * a.length)]; }

    function startGame() {
        pcPieces = makePcPieces();
        board = L.newBoard(); maxHp = { me: L.startHpFor(rerolls), pc: L.START_HP }; hp = { me: maxHp.me, pc: maxHp.pc }; defEff = { me: {}, pc: {} }; gauge = { me: 0, pc: 0 }; ultDouble = { me: false, pc: false }; over = false; busy = false; curryCount = 0; surrendered = false;
        const iFirst = Math.random() < 0.5;
        color = { me: iFirst ? 'B' : 'W', pc: iFirst ? 'W' : 'B' };
        const piecesByColor = {}; piecesByColor[color.me] = myPieces; piecesByColor[color.pc] = pcPieces;
        L.setupBoard(board, piecesByColor);
        turn = 'B'; nextP = {}; drawNext(MY); drawNext(PC);
        $('setup').classList.add('hidden'); $('game').classList.remove('hidden');
        $('myName').textContent = me.name; $('pcName').textContent = PC_PROFILE.name;
        $('myIcon').src = me.icon; $('pcIcon').src = PC_PROFILE.icon;
        [['myBadge', MY], ['pcBadge', PC]].forEach(function (x) { const b = $(x[0]); b.className = 'badge ' + color[x[1]]; b.textContent = color[x[1]] === 'B' ? '茶（先攻）' : '白（後攻）'; });
        $('myPieces').innerHTML = myPieces.map(function (n) { return '<div class="m" title="' + n + '">' + icoHtml(n) + '</div>'; }).join('');
        buildBoard(); renderAll();
        toast(iFirst ? 'あなたが先攻（茶）です' : PC_PROFILE.name + 'が先攻（茶）です', 1500);
        setTimeout(nextTurn, 1100);
    }
    function buildBoard() {
        const el = $('board'); el.innerHTML = '';
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const d = document.createElement('div'); d.className = 'cell E'; d.id = 'c' + r + '_' + c;
            d.onclick = (function (rr, cc) { return function () { if (Date.now() < suppressTapUntil) return; onCellTap(rr, cc); }; })(r, c);
            // 置ける場所の長押し（スマホ）／カーソルを重ねる（PC）で、特殊カレーになる並びを光らせる
            d.onmouseenter = (function (rr, cc) { return function () { if (Date.now() - lastTouchAt > 900) showPreview(rr, cc); }; })(r, c);
            d.onmouseleave = function () { if (Date.now() - lastTouchAt > 900) clearPreview(); };
            d.ontouchstart = (function (rr, cc) { return function () { lastTouchAt = Date.now(); clearTimeout(pressTimer); pressTimer = setTimeout(function () { if (showPreview(rr, cc)) suppressTapUntil = Date.now() + 100000; }, 350); }; })(r, c);
            d.ontouchend = function () { lastTouchAt = Date.now(); clearTimeout(pressTimer); if (previewOn) { suppressTapUntil = Date.now() + 400; clearPreview(); } else suppressTapUntil = 0; };
            d.ontouchcancel = function () { clearTimeout(pressTimer); clearPreview(); suppressTapUntil = Date.now() + 400; };
            d.oncontextmenu = function (e) { if (e && e.preventDefault) e.preventDefault(); };
            el.appendChild(d);
        }
    }
    function renderCell(r, c, extra) {
        const d = $('c' + r + '_' + c), x = board[r][c];
        d.className = 'cell ' + (x ? x.c : 'E') + (extra ? ' ' + extra : '');
        d.innerHTML = x ? icoHtml(x.f) : '';
    }
    function renderAll() {
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) renderCell(r, c);
        renderHp(); renderGauge(); renderNext();
    }
    function renderHp() {
        [[MY, 'my'], [PC, 'pc']].forEach(function (x) {
            const v = Math.max(0, hp[x[0]]), t = $(x[1] + 'HpTxt');
            t.textContent = v + '/' + maxHp[x[0]]; t.className = 'hptxt' + (v / maxHp[x[0]] <= 0.25 ? ' low' : '');
        });
    }
    // 必殺技ゲージ（特殊カレーを1つ作るたびに+1、5でMAX）
    function renderGauge() {
        [[MY, 'my'], [PC, 'pc']].forEach(function (x) {
            const g = $(x[1] + 'Gauge');
            g.innerHTML = Array.from({ length: GAUGE_MAX }, function (_, i) { return '<i class="' + (i < gauge[x[0]] ? 'on' : '') + '"></i>'; }).join('');
            g.className = 'gauge' + (gauge[x[0]] >= GAUGE_MAX ? ' max' : '');
        });
    }
    function renderNext() {
        [[MY, 'my'], [PC, 'pc']].forEach(function (x) {
            $(x[1] + 'NextPc').innerHTML = nextP[x[0]] ? icoHtml(nextP[x[0]]) : '';
            $(x[1] + 'Next').className = 'nextbox' + (!over && sideOfColor(turn) === x[0] ? ' act' : '');
            $(x[1] + 'Panel').className = 'panel' + (!over && sideOfColor(turn) === x[0] ? ' active' : '');
        });
    }
    function showValid() {
        L.validMoves(board, turn).forEach(function (m) { $('c' + m[0] + '_' + m[1]).classList.add('valid'); });
    }
    function clearValid() { document.querySelectorAll('.cell.valid').forEach(function (d) { d.classList.remove('valid'); }); }
    function damagePop(side, dmg, kind) {
        const p = $(side === MY ? 'myPanel' : 'pcPanel'); const e = document.createElement('div');
        e.className = 'pop' + (kind === 'heal' ? ' heal' : '') + (typeof dmg === 'string' ? ' sm' : ''); e.textContent = typeof dmg === 'string' ? dmg : (kind === 'heal' ? '+' + dmg : '-' + dmg);
        p.appendChild(e); setTimeout(function () { e.remove(); }, 1200);
    }

    async function nextTurn() {
        if (over) return;
        renderNext();
        const moves = L.validMoves(board, turn);
        if (L.isFull(board)) return endGame();
        if (moves.length === 0) {
            if (L.validMoves(board, L.opp(turn)).length === 0) return endGame();
            toast((sideOfColor(turn) === MY ? 'あなた' : PC_PROFILE.name) + 'は置ける場所がないのでパス', 1500);
            turn = L.opp(turn); await sleep(1500); return nextTurn();
        }
        const curSide = sideOfColor(turn);
        if (gauge[curSide] >= GAUGE_MAX) await useUlt(curSide); // 必殺技ゲージがMAXなら、自分のターン開始時に必殺技
        if (over) return;
        if (sideOfColor(turn) === MY) {
            $('status').textContent = 'あなたの番：光っているマスをタップ'; showValid(); busy = false;
        } else {
            busy = true; $('status').textContent = PC_PROFILE.name + 'が考え中…'; await sleep(900);
            let mv = L[OPP_MOVE[PC_PROFILE.ai]](board, turn, nextP[PC], pcJudge());
            if (ultDouble[PC]) { mv.damage *= 2; ultDouble[PC] = false; }
            await playMove(mv, PC, nextP[PC]);
        }
    }
    // ---- 必殺技（ゲージMAX時）：食材チョイス／ダメージ2倍 ----
    function askUltKind() {
        return new Promise(function (resolve) {
            $('ultBox').innerHTML = '<div class="ttl">どの技を使用しますか？</div><button class="btn" id="ultPiece">食材チョイス</button><button class="btn" id="ultDouble">ダメージ2倍</button>';
            $('ult').classList.add('show');
            $('ultPiece').onclick = function () { resolve('piece'); };
            $('ultDouble').onclick = function () { resolve('double'); };
        });
    }
    // 食材チョイス：盤を隠さないよう、盤の下に10種のアイコンを並べて選ばせる
    function askUltPiece() {
        return new Promise(function (resolve) {
            $('ult').classList.remove('show');
            $('ultPick').innerHTML = '<div class="ttl">置く食材を選んでください</div><div class="pgrid">' + myPieces.map(function (n) { return '<div class="pitem" style="cursor:pointer">' + icoHtml(n) + n + '</div>'; }).join('') + '</div>';
            $('ultPick').classList.add('show'); $('status').textContent = '盤を見て、置く食材を選んでください';
            document.querySelectorAll('#ultPick .pitem').forEach(function (el, i) { el.onclick = function () { $('ultPick').classList.remove('show'); resolve(myPieces[i]); }; });
        });
    }
    async function useUlt(side) {
        busy = true; $('status').textContent = '';
        let kind;
        if (side === MY) kind = await askUltKind(); else kind = OPP_ULT[PC_PROFILE.ai] || 'double'; // マハラジャ＝食材チョイス／タカシ・レオン＝ダメージ2倍
        if (kind === 'piece') {
            let pick;
            if (side === MY) pick = await askUltPiece();
            else { // PCは、いま置けるマスで一番ダメージが大きくなる食材を選ぶ
                let bestD = -1; pick = nextP[PC];
                if (PC_PROFILE.ai === 'illusion') { // 幻惑カレーができる食材を最優先
                    pcPieces.forEach(function (n) { const m = L.findIllusionMove(board, turn, n, pcJudge()); if (m && m.damage > bestD) { bestD = m.damage; pick = n; } });
                }
                if (bestD < 0) pcPieces.forEach(function (n) { const m = L.chooseBestMove(board, turn, n, pcJudge()); if (m && m.damage > bestD) { bestD = m.damage; pick = n; } });
            }
            nextP[side] = pick; renderNext();
            if (side === PC) { toast(PC_PROFILE.name + 'の食材チョイス！', 1300); await sleep(1300); }
        } else {
            ultDouble[side] = true;
            toast((side === MY ? 'あなた' : PC_PROFILE.name) + 'のダメージ2倍！', 1300);
            if (side === PC) await sleep(1300); else await sleep(600);
        }
        $('ult').classList.remove('show');
        se('sound/statusup.mp3');
        gauge[side] = 0; renderGauge();
    }
    function onCellTap(r, c) {
        if (busy || over || sideOfColor(turn) !== MY) return;
        const mv = L.evaluateMove(board, r, c, turn, nextP[MY], judge);
        if (!mv) return;
        if (ultDouble[MY]) { mv.damage *= 2; ultDouble[MY] = false; }
        clearPreview(true); previewOn = false; busy = true; clearValid(); $('status').textContent = ''; playMove(mv, MY, nextP[MY]);
    }
    async function playMove(mv, side, piece) {
        const col = turn, target = side === MY ? PC : MY;
        $('status').textContent = '';
        L.applyMove(board, mv, col, piece);
        se('sound/pirorin.mp3');
        renderCell(mv.r, mv.c, 'put');
        await sleep(280);
        // 裏返し（方向ごとに順番に）
        let delay = 0;
        mv.lines.forEach(function (ln) { ln.cells.forEach(function (p) {
            setTimeout(function () { renderCell(p[0], p[1], 'flip'); se('sound/punipuni.mp3'); }, delay); delay += 90; }); });
        await sleep(delay + 450);
        // 特殊カレー演出
        if (mv.curries.length) {
            let m = 1;
            for (let i = 0; i < mv.curries.length; i++) {
                const cu = mv.curries[i]; m *= cu.bonus;
                cu.cells.forEach(function (p) { $('c' + p[0] + '_' + p[1]).classList.add('glow'); });
                await showCurryFx(cu, m, mv.curries.length, i);
                cu.cells.forEach(function (p) { $('c' + p[0] + '_' + p[1]).classList.remove('glow'); });
            }
        }
        if (mv.curries.length) { gauge[side] = Math.min(GAUGE_MAX, gauge[side] + mv.curries.length); renderGauge(); }
        // ダメージ（相手が前の手で得た防御効果：ミス／ガード／半減を、この攻撃に適用して使い切る）
        let dmg = mv.damage, note = '', why = '';
        const de = defEff[target]; defEff[target] = {};
        if (de.miss && Math.random() < L.TRIGGER_RATE) { dmg = 0; note = 'MISS'; why = de.miss + 'の効果でミス！'; }
        else if (de.guard && Math.random() < L.TRIGGER_RATE) { dmg = 0; note = 'GUARD'; why = de.guard + 'でガード！'; }
        else if (de.halve) { dmg = Math.round(dmg / 2); why = de.halve + 'の効果でダメージ半減！'; }
        hp[target] -= dmg; renderHp();
        if (note) { damagePop(target, note); se('sound/guard.mp3'); } else { damagePop(target, dmg); se('punch.mp3'); }
        if (why) { await sleep(300); await showEff(why, 1500); } else await sleep(700);
        // 特殊カレー固有の効果（回復・次の敵の攻撃への備え）
        const fx = mv.fx;
        if (fx.plus) { await showEff((fx.src.plus || '毒') + 'の効果でダメージ+' + fx.plus + '！', 1200); }
        if (fx.heal) { const before = hp[side]; hp[side] = Math.min(maxHp[side], hp[side] + fx.heal); renderHp(); damagePop(side, hp[side] - before, 'heal'); se('healing.mp3'); await showEff((fx.src.heal || '海鮮') + 'の効果でHP+' + (hp[side] - before) + '回復！', 1300); }
        const own = defEff[side];
        const owner = side === MY ? 'あなた' : PC_PROFILE.name, victim = side === MY ? PC_PROFILE.name : 'あなた';
        if (fx.halve) { own.halve = fx.src.halve; await showEff('【' + owner + '】' + fx.src.halve + 'の効果で次に受けるダメージが半減！', 1400); }
        if (fx.miss) { own.miss = fx.src.miss; await showEff('【' + owner + '】' + fx.src.miss + 'の効果で次の攻撃を受けにくくなった！', 1400); }
        if (fx.guard) { own.guard = fx.src.guard; await showEff('【' + owner + '】' + fx.src.guard + 'で次の攻撃をガードしやすくなった！', 1400); }
        drawNext(side); renderNext();
        if (hp[target] <= 0) return endGame();
        if (L.isFull(board)) return endGame();
        if (fx.extra) { await showEff((fx.src.extra || 'ネバネバ') + 'の効果で' + victim + 'は1回休み！', 1700); nextTurn(); return; }
        turn = L.opp(turn);
        if (L.isFull(board)) return endGame();
        nextTurn();
    }
    async function showCurryFx(cu, accMult, total, idx) {
        const fx = $('fx');
        fx.innerHTML = '<img src="' + cu.image + '" alt=""><div class="nm">' + cu.name + ' 完成！</div><div class="bonus">ダメージボーナス×' + cu.bonus + '</div>'
            + (total > 1 ? '<div class="tot">ここまでの合計 ×' + (Math.round(accMult * 100) / 100) + '</div>' : '');
        fx.classList.add('show'); se('sound/statusup.mp3'); setTimeout(function () { se('sound/kinpaku.mp3'); }, 350);
        await sleep(1500); fx.classList.remove('show'); await sleep(150);
    }
    async function endGame() {
        if (over) return; over = true; clearValid(); renderNext();
        let note = '';
        if (surrendered) { note = '降参しました<br>'; }
        else if (hp[MY] > 0 && hp[PC] > 0) {
            // 盤が埋まった／双方置けない：色の数だけ相手にダメージ
            const nMe = L.countColor(board, color[MY]), nPc = L.countColor(board, color[PC]);
            $('status').textContent = '決着！ 盤の色の数だけダメージ';
            await sleep(600);
            hp[PC] -= nMe * L.DMG_PER_CELL; hp[MY] -= nPc * L.DMG_PER_CELL; renderHp();
            damagePop(PC, nMe * L.DMG_PER_CELL); damagePop(MY, nPc * L.DMG_PER_CELL); se('punch.mp3');
            note = '最終ダメージ：あなたの色 ' + nMe + 'マス → ' + (nMe * 10) + ' ／ 相手の色 ' + nPc + 'マス → ' + (nPc * 10) + '<br>';
            await sleep(1200);
        }
        const win = hp[MY] > hp[PC], draw = !surrendered && (hp[MY] === hp[PC] || (hp[MY] <= 0 && hp[PC] <= 0));
        $('resBig').textContent = draw ? '引き分け' : (win ? '勝利！' : '敗北…');
        $('resTxt').innerHTML = note + 'あなた HP ' + Math.max(0, hp[MY]) + '<br>' + PC_PROFILE.name + ' HP ' + Math.max(0, hp[PC]);
        se(draw ? 'sound/miss.mp3' : (win ? 'healing.mp3' : 'poison.mp3'));
        $('result').classList.add('show');
    }
    let surrendered = false;
    $('surBtn').onclick = function () {
        if (over) return;
        if (!window.confirm || window.confirm('降参しますか？（負けになります）')) { surrendered = true; hp[MY] = 0; renderHp(); endGame(); }
    };
    initSetup();
})();
