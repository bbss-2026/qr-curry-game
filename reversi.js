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
    const PC_PROFILE = { name: 'マハラジャ', icon: 'botimage/bot05.png' }; // 開発中の仮設定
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
    const judge = L.makeCurryJudge(core, function (e) { return DEV_ALL || stats[e.statFlag] === true; });

    // ---- 音（本編の音源を流用。ミュート設定も本編と共通） ----
    const muted = ls('qr_muted') === '1';
    const sePool = {};
    function se(src) {
        if (muted) return;
        try { let a = sePool[src]; if (!a) { a = sePool[src] = []; for (let i = 0; i < 3; i++) { const x = new Audio(src); x.volume = .7; a.push(x); } a.i = 0; }
            const x = a[a.i]; a.i = (a.i + 1) % a.length; x.currentTime = 0; x.play().catch(function () {}); } catch (e) {}
    }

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

    // ---- 準備画面（裏返しのカード10枚を「駒を引く」で1枚ずつ捲る。引き直しは1回だけ） ----
    let myPieces = [], pcPieces = [], pool = [], drawState = 0, drawBusy = false; // 0=未抽選 1=抽選済み(引き直し可) 2=引き直し済み
    function buildCards() {
        $('setupPieces').innerHTML = Array.from({ length: L.PIECE_KINDS }, function () { return '<div class="card10"><div class="in"><div class="b">🍛</div><div class="f"></div></div></div>'; }).join('');
    }
    function cardEls() { return Array.prototype.slice.call(document.querySelectorAll('#setupPieces .card10')); }
    function fillCards() {
        cardEls().forEach(function (el, i) { const n = myPieces[i]; el.querySelector('.f').innerHTML = n ? icoHtml(n) + n : ''; });
    }
    async function revealCards() {
        const els = cardEls();
        for (let i = 0; i < els.length; i++) { els[i].classList.add('open'); se('sound/pirorin.mp3'); await sleep(260); }
        await sleep(300);
    }
    function updateSetupButtons() {
        const rb = $('rerollBtn'), sb = $('startBtn');
        rb.textContent = drawState === 0 ? '🃏 駒を引く' : (drawState === 1 ? '🔄 引き直す（あと1回）' : '🔄 引き直し済み');
        rb.disabled = drawBusy || drawState === 2; sb.disabled = drawBusy || drawState === 0;
    }
    function initSetup() {
        pool = buildPool(); drawState = 0; drawBusy = false; myPieces = []; pcPieces = L.drawPieces(pool);
        $('setupInfo').innerHTML = '「駒を引く」で今回使う食材10種が決まります。引き直しは1回だけできます。駒は毎回この10種からランダムに置かれます。<br>図鑑に登録済みの特殊カレーができると、ダメージボーナス（2つの食材で×1.2、3つの食材で×1.4）がつきます。'
            + (DEV_ALL ? '<br>【開発】全特殊カレー登録済み扱い' : '');
        $('setup').classList.remove('hidden'); $('game').classList.add('hidden'); $('result').classList.remove('show');
        buildCards(); updateSetupButtons();
    }
    $('rerollBtn').onclick = async function () {
        if (drawBusy || drawState === 2) return;
        drawBusy = true; updateSetupButtons();
        if (drawState === 1) { cardEls().forEach(function (el) { el.classList.remove('open'); }); se('sound/punipuni.mp3'); await sleep(650); }
        myPieces = L.drawPieces(pool); fillCards();
        await revealCards();
        drawState = drawState === 0 ? 1 : 2; drawBusy = false; updateSetupButtons();
    };
    $('startBtn').onclick = function () { if (drawBusy || drawState === 0) return; se('sound/battlese.mp3'); startGame(); };
    $('againBtn').onclick = function () { initSetup(); };
    $('backBtn').onclick = function () { location.href = 'game.html'; };

    // ---- 対戦 ----
    let board, hp, color, turn, nextP, busy, over, curryCount;
    let pressTimer = null, suppressTapUntil = 0, lastTouchAt = 0, previewOn = false, savedStatus = '';
    function showPreview(r, c) {
        if (busy || over || sideOfColor(turn) !== MY) return false;
        const mv = L.evaluateMove(board, r, c, turn, nextP[MY], judge);
        if (!mv) return false;
        clearPreview(true);
        previewOn = true; if (!savedStatus || !previewOn) savedStatus = $('status').textContent;
        savedStatus = savedStatus || 'あなたの番：光っているマスをタップ';
        mv.curries.forEach(function (cu) { cu.cells.forEach(function (p) { $('c' + p[0] + '_' + p[1]).classList.add('glow'); }); });
        $('status').textContent = mv.curries.length ? (mv.curries.map(function (cu) { return cu.name + ' ×' + cu.bonus; }).join(' ／ ') + '（' + mv.damage + 'ダメージ）') : ('特殊カレーはできません（' + mv.damage + 'ダメージ）');
        return true;
    }
    function clearPreview(keepStatus) {
        if (!previewOn) return; previewOn = false;
        document.querySelectorAll('.cell.glow').forEach(function (d) { d.classList.remove('glow'); });
        if (!keepStatus) $('status').textContent = 'あなたの番：光っているマスをタップ';
    }
    function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.style.display = 'block'; setTimeout(function () { t.style.display = 'none'; }, ms || 1300); }
    const sideOfColor = (c) => (color[MY] === c ? MY : PC);
    function drawNext(side) { const a = side === MY ? myPieces : pcPieces; nextP[side] = a[Math.floor(Math.random() * a.length)]; }

    function startGame() {
        board = L.newBoard(); hp = { me: L.START_HP, pc: L.START_HP }; over = false; busy = false; curryCount = 0; surrendered = false;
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
        toast(iFirst ? 'あなたが先攻（茶）です' : 'マハラジャが先攻（茶）です', 1500);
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
        renderHp(); renderNext();
    }
    function renderHp() {
        [[MY, 'my'], [PC, 'pc']].forEach(function (x) {
            const v = Math.max(0, hp[x[0]]), pct = v / L.START_HP * 100, f = $(x[1] + 'HpFill');
            f.style.width = pct + '%'; f.className = 'hpfill' + (pct <= 25 ? ' low' : pct <= 50 ? ' mid' : '');
            $(x[1] + 'HpTxt').textContent = 'HP ' + v + ' / ' + L.START_HP;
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
    function damagePop(side, dmg, mult) {
        const p = $(side === MY ? 'myPanel' : 'pcPanel'); const e = document.createElement('div'); e.className = 'pop'; e.textContent = '-' + dmg;
        p.appendChild(e); setTimeout(function () { e.remove(); }, 1200);
    }

    async function nextTurn() {
        if (over) return;
        renderNext();
        const moves = L.validMoves(board, turn);
        if (L.isFull(board)) return endGame();
        if (moves.length === 0) {
            if (L.validMoves(board, L.opp(turn)).length === 0) return endGame();
            toast((sideOfColor(turn) === MY ? 'あなた' : 'マハラジャ') + 'は置ける場所がないのでパス', 1500);
            turn = L.opp(turn); await sleep(1500); return nextTurn();
        }
        if (sideOfColor(turn) === MY) {
            $('status').textContent = 'あなたの番：光っているマスをタップ'; showValid(); busy = false;
        } else {
            busy = true; $('status').textContent = 'マハラジャが考え中…'; await sleep(900);
            const piece = nextP[PC]; const mv = L.chooseBestMove(board, turn, piece, judge);
            await playMove(mv, PC, piece);
        }
    }
    function onCellTap(r, c) {
        if (busy || over || sideOfColor(turn) !== MY) return;
        const mv = L.evaluateMove(board, r, c, turn, nextP[MY], judge);
        if (!mv) return;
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
        // ダメージ
        hp[target] -= mv.damage; renderHp(); damagePop(target, mv.damage);
        se(mv.curries.length ? 'punch.mp3' : 'punch.mp3');
        await sleep(700);
        drawNext(side); renderNext();
        if (hp[target] <= 0) return endGame();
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
