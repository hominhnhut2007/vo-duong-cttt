/* Bảng hướng dẫn cho người mới: mở từ tượng HƯỚNG DẪN ở menu, bằng phím H, hoặc bằng nút H ngay trong trận (trận tự dừng, trừ khi đấu online).
 * Bảng là HTML đè lên trang nên không lọt vào hình gửi cho khách online. Tên chiêu, số vạch và combo nằm ở ten-chieu.js, sinh bằng huong-dan.test.js:
 * thêm hay sửa chiêu thì chạy lại bài đó. Con số ở trang Thủ & Parry lấy thẳng từ KHIEN, GAT của arena.js nên chỉnh luật là chữ đổi theo. */
const HUONGDAN = (() => {
  const TRANG = ['Bắt đầu', 'Phím', 'Thủ & Parry', 'Biến hình', 'Từng tướng', 'Bài thử'], PHIM = ['J', 'W+J', 'S+J', 'K J', 'U', 'W+U', 'S+U', 'K U', 'I', 'W+I', 'S+I', 'K I'];
  /* len: điều kiện lên dạng 2. thanh: mức thanh riêng phải có, vach: số vạch năng lượng (mặc định 3 vạch, không có thanh riêng) */
  const TUONG = {
    khuong: { manh: 'Giữ địch ở xa. S+U phá được thế thủ. Dạng 2 đánh thường với rất xa.', yeu: 'Chiêu nào cũng dài, đánh hụt là hở.', len: { thanh: 100, vach: 1 }, bien: 'Thanh riêng đầy cộng 1 vạch. U, W+U, S+U dạng 1 đánh trúng thì nạp thanh riêng, bị mất máu cũng nạp.', phan: 'Dạng 1, bấm S đúng lúc: tự chém trả.' },
    thac: { manh: 'Đánh xa suốt trận. Có tới ba dạng.', yeu: 'Chiêu ra chậm, bị áp sát là khó gỡ.', bien: 'Đủ 3 vạch. Ở dạng 2, gom đủ 3 vạch rồi bấm J+K lần nữa thì lên dạng 3 (tốn 2 vạch).', phan: 'Dạng 3: S+J.' },
    nhut: { manh: 'U ra rất nhanh, xích kéo địch vào chuỗi đòn.', yeu: 'Đánh thường dạng 1 ngắn, chiêu dạng 1 nhẹ.', phan: 'Dạng 2: S+U.' },
    long: { manh: 'Chiêu nặng, một đòn dạng 2 lấy được hơn một phần tư thanh máu.', yeu: 'Đánh thường ngắn. Ra chiêu hụt là hở rất lâu.', phan: 'Dạng 2: S+U.' },
    rage: { manh: 'Dạng 2 đánh đau nhất game. W+J lách đòn thường, S+U hiện ra sau lưng địch.', yeu: 'Dạng 2 tự mất máu theo thời gian, đánh lâu là thua.', phan: 'Dạng 2: W+I.' },
    khoi: { manh: 'S+U lướt tới rồi chém rất nhanh, phạt được gần như mọi sơ hở.', yeu: 'W+U và I vung chậm, dễ bị thấy trước.' },
    tuan: { manh: 'Đánh thường nhanh, S+J ra gần như tức thì.', yeu: 'S+U và I ra rất chậm, dễ bị đánh ngắt.' },
    khoa: { manh: 'W+J hất tung để nối combo. Dạng 2 có U và S+U phá thủ.', yeu: 'Từng chiêu nhẹ, phải nối combo mới đau.' },
    khoax: { manh: 'S+J phá được người giữ thủ quá 1 giây. Dạng 2 hồi được máu.', yeu: 'Lên dạng 2 mất nửa số máu đang có, lúc đó dễ bị dứt điểm.', bien: 'Đủ 3 vạch, và trả thêm nửa số máu đang có.' },
    nhiem: { manh: 'Dạng 1 có ba chiêu U phá thủ. Dạng 2 có Bất Khả Xúc (W+I).', yeu: 'W+U, S+U dạng 1 phải áp sát mới tới.', phan: 'Cả hai dạng, bấm S đúng lúc: tự đá trả.' },
    apollo: { manh: 'Vây địch bằng cầu lửa và giáo.', yeu: 'Ném vũ khí đi rồi thì tay không. Đòn lẻ nhẹ.', len: { thanh: 100, vach: 0 }, bien: 'Thanh Giận đầy. Bị đánh thì thanh đầy lên. Không tốn vạch nào. Lúc bấm mà đang ít máu hơn địch thì ra Hải Thần, còn lại ra Thần Giáo. Thanh Giận màu xanh là sắp ra Hải Thần.', phan: 'Dạng 1: S+U.', hang: ['Dạng 1', 'Dạng 2: Thần Giáo', 'Dạng 2: Hải Thần'] },
    aa: { manh: 'J bắn súng từ xa ở cả hai dạng. Lên dạng 2 dễ nhất.', yeu: 'Chiêu dạng 1 nhẹ, W+I ra rất chậm, bị áp sát là thiệt.', len: { thanh: 50, vach: 0 }, bien: 'Thanh nộ được một nửa. Đánh trúng đòn nào cũng nạp. Không tốn vạch nào.' },
    nguyen: { manh: 'W+U ra nhanh mà đánh xa. S+J và W+I phá được người giữ thủ quá 1 giây.', yeu: 'U nhẹ, sống nhờ đòn trên không (K rồi U, K rồi I).', phan: 'Dạng 1: S+U.' },
    idol: { manh: 'Dạng 1 đấm rất nhanh khi áp sát. Dạng 2 đánh xa bằng đá vàng, vòng hào quang bay ra rồi quay về, địch đứng xa dính cả hai lượt.', yeu: 'Dạng 1 khó với tới địch ở xa. Dạng 2 bị áp sát thì khó gỡ. Tarot, Ngũ Chỉ Ấn ra chậm, địch lướt né được.', phan: 'Dạng 1: S+U.' }
  };
  let hop = null, trang = 0, tuong = 'nhiem', nutMo = null, ghi = {}; try { ghi = JSON.parse(localStorage.getItem('baithu') || '{}') || {}; } catch (e) { }
  const giu = () => { try { localStorage.setItem('baithu', JSON.stringify(ghi)); } catch (e) { } }, giay = f => String(Math.round(f / 6) / 10).replace('.', ',');
  const k = s => `<span class="k">${s.split(' ').map(p => p === 'rồi' ? '<i>rồi</i>' : p.split('+').map(q => `<kbd>${q}</kbd>`).join('<i>+</i>')).join(' ')}</span>`, phimK = p => p.startsWith('K ') ? k('K rồi ' + p.slice(2)) : k(p), vach = n => n ? `<span class="v" title="${n} vạch năng lượng">${'<b></b>'.repeat(n)}</span>` : '';
  const chu = s => s.replace(/(^|[^\p{L}\d+])((?:[WSJK]\+|K rồi )?[JKLUIOSH])(?=$|[^\p{L}\d+])/gu, (m, a, b) => a + k(b)).replace(/(bấm )3(?!\d)/gi, (m, a) => a + k('3')); // phím nằm trong câu chữ thì vẽ thành nút

  /* ---------- từng trang ---------- */
  function batDau() {
    return `<p class="to">Đánh cạn máu người kia là thắng một hiệp. Thắng đủ số hiệp là thắng trận.</p>
    <div class="cot"><section><h3>Năm điều đủ để chơi ngay</h3><ol>
      <li>${k('A')} ${k('D')} đi, ${k('K')} nhảy, ${k('L')} lướt.</li>
      <li>${k('J')} bấm liên tiếp là một chuỗi đòn.</li>
      <li>${k('U')} là chiêu miễn phí. Giữ thêm ${k('W')} hoặc ${k('S')} rồi bấm ${k('U')} thì ra chiêu khác.</li>
      <li>${k('I')} là tuyệt kỹ, tốn vạch năng lượng. Cũng có ${k('W+I')} và ${k('S+I')}.</li>
      <li>${k('S')} giữ để thủ. Đủ năng lượng thì ${k('J+K')} để biến hình.</li></ol></section>
    <section><h3>Đọc các thanh</h3><div class="thanh">
      <div><span class="t mau"></span>Máu. Cạn là thua hiệp.</div>
      <div><span class="t thu"></span>Thanh thủ, nằm ngay dưới máu. Cạn là bể thủ.</div>
      <div><span class="o">2</span><span class="t nl"></span>Năng lượng, ở góc dưới. Số là số vạch đang có, nhiều nhất 3.</div>
      <div><span class="t rieng"></span>DKDZ, Apollo, A À có thêm thanh riêng để biến hình, ngay trên thanh năng lượng.</div></div></section></div>
    <p>Muốn tập một mình: vào <b>LUYỆN TẬP</b>. Ở đó phím ${k('3')} nạp đầy năng lượng, phím ${k('T')} xem chậm. Mộc nhân không đánh trả, nên muốn tập thủ và parry thì vào <b>ĐẤU VỚI MÁY</b> hoặc <b>HAI NGƯỜI</b>.</p>
    <p>Trong trận, bấm ${k('H')} lúc nào cũng mở lại được bảng này.</p>`;
  }
  function phim() {
    const D = [['Đi, lùi', 'A D', '← →'], ['Thủ (giữ), parry (bấm đúng lúc)', 'S', '↓'], ['Hướng lên, giữ kèm U hoặc I', 'W', '↑'], ['Đánh thường', 'J', ', 1'], ['Nhảy, bấm lần nữa là nhảy hai lần', 'K', '. 2'], ['Lướt', 'L', '/ 3'], ['Chiêu miễn phí', 'U', '; 4'], ['Tuyệt kỹ', 'I', "' 5"], ['Gọi hỗ trợ', 'O', '[ 6'], ['Phá combo khi đang bị đánh', 'O', '/ 3']], o = s => s.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ');
    return `<div class="cot"><section><h3>Hai người chơi</h3><table class="p"><tr><th></th><th>Người 1</th><th>Người 2</th></tr>${D.map(([a, b, c]) => `<tr><td>${a}</td><td>${o(b)}</td><td>${o(c)}</td></tr>`).join('')}</table><p class="nho">Cột người 2 ghi hai phím: phím bên bàn phím chính, rồi phím số ở cụm số bên phải.</p></section>
    <section><h3>Bấm kết hợp</h3><table class="p">
      <tr><td>${k('S+J')}</td><td>Quét chân</td></tr><tr><td>${k('W+U')} ${k('S+U')}</td><td>Hai chiêu miễn phí nữa</td></tr><tr><td>${k('W+I')} ${k('S+I')}</td><td>Hai tuyệt kỹ nữa. Ở dạng 2, ${k('S+I')} là ulti</td></tr>
      <tr><td>${k('K rồi J')}</td><td>Đòn trên không. Cũng có ${k('K rồi U')} và ${k('K rồi I')}</td></tr><tr><td>${k('J+K')}</td><td>Biến hình (hai phím cùng lúc)</td></tr><tr><td>${k('J+L')}</td><td>Vật (hai phím cùng lúc), phá được thế thủ</td></tr></table>
      <h3>Phím của trận</h3><table class="p"><tr><td>${k('H')}</td><td>Mở, đóng bảng này</td></tr><tr><td>${k('R')}</td><td>Đấu lại. Khi có hai người thì chờ hết hiệp mới bấm được</td></tr><tr><td>${k('Esc')}</td><td>Về menu</td></tr><tr><td>${k('M')}</td><td>Tắt, mở tiếng</td></tr></table></section></div>`;
  }
  const beSau = K => { let q = K.day, n = 0; while (q > 0 && n < 9999) { n++; q -= K.giu + Math.max(0, n - 30) * K.them; } return n; }; // giữ suông bao nhiêu khung thì bể thủ
  function thu() {
    const K = typeof KHIEN === 'undefined' ? { day: 100, giu: .083, them: .0053, li: 60, bac: [[60, 10], [120, 20], [Infinity, 35]], be: 30, hoi: .25, cho: 60, sau: 30 } : KHIEN, G = typeof GAT === 'undefined' ? { truoc: 10, sau: 8, nghi: 30, en: 15 } : GAT;
    return `<div class="ba"><div><b>Đánh</b><span>thắng vật</span></div><div><b>Vật ${k('J+L')}</b><span>thắng thủ và parry</span></div><div><b>Thủ, parry ${k('S')}</b><span>thắng đánh</span></div></div>
    <div class="cot"><section><h3>Thủ: giữ ${k('S')}</h3><ul><li>Chặn hết sát thương của gần như mọi đòn.</li><li>Vừa giơ thủ thì rất chắc: đỡ một chiêu mất nhiều nhất ${K.bac[0][1]}% thanh thủ.</li><li><b>Giữ càng lâu càng yếu.</b> Quá ${giay(K.li)} giây (viền cam) mất tới ${K.bac[1][1]}%, quá ${giay(K.bac[1][0])} giây (viền đỏ nháy) mất tới ${K.bac[2][1]}%. Giữ suông chừng ${giay(Math.round(beSau(K) / 30) * 30)} giây là cạn.</li><li>Cạn mà còn thủ là <b>bể thủ</b>: choáng ${giay(K.be)} giây.</li><li>Phải buông ${k('S')} đủ ${giay(K.cho)} giây thanh mới hồi. Còn giữ ${k('S')} thì không hồi.</li></ul></section>
    <section><h3>Parry: bấm ${k('S')} đúng lúc đòn chạm người</h3><ul><li>Mất 0 máu, địch khựng lại, mình được thêm chút năng lượng.</li><li>Được bấm sớm nhất ${giay(G.truoc)} giây trước lúc trúng, trễ nhất ${giay(G.sau)} giây sau lúc trúng.</li><li>Bấm lia lịa không ăn thua: hụt thì phải chờ ${giay(G.nghi)} giây mới parry lại được.</li><li>Mọi chiêu của mọi tướng đều parry được.</li></ul></section></div>
    <div class="cot"><section><h3>Gặp ulti</h3><ul><li>Giữ ${k('S')} từ trước: chỉ mất một nửa.</li><li>Bấm ${k('S')} đúng lúc trúng: huỷ luôn ulti, người ra chiêu bị choáng 0,5 giây.</li></ul></section>
    <section><h3>Địch cứ ngồi thủ</h3><ul><li>Đứng sát rồi vật: ${k('J+L')}.</li><li>Dụ địch giữ lâu, thấy thanh thủ viền cam hay viền đỏ thì tung chiêu nặng.</li><li>S+J của KhoaX, S+J và W+I của Nguyên Nguyễn xuyên được thế thủ đã giữ hơn ${giay(K.li)} giây.</li></ul></section></div>
    <div class="cot"><section><h3>Đang bị đánh dồn</h3><ul><li>${k('O')} để phá combo, tốn 1 vạch.</li><li>Đang nằm sân thì không ai đánh được mình. Đứng dậy được bất tử 0,3 giây.</li></ul></section></div>
    <section><h3>Chiêu phản đòn</h3><p>Vài tướng có thêm chiêu riêng: bật đúng lúc bị đánh thì chặn trọn đòn rồi tự đánh trả. ${Object.keys(TUONG).filter(i => TUONG[i].phan).map(i => `<b>${ten(i)}</b> (${chu(TUONG[i].phan.replace(/\.$/, '').replace(/^[DC]/, c => c.toLowerCase()))})`).join(', ')}.</p></section>`;
  }
  function bien() {
    return `<div class="cot"><section><h3>Năng lượng</h3><ul><li>Đánh trúng là được năng lượng, đòn càng đau được càng nhiều. Mất máu cũng được một ít.</li><li>Đầy là 3 vạch. ${k('I')} và các tuyệt kỹ tốn 1 đến 3 vạch, xem số chấm vàng ở trang <b>Từng tướng</b>.</li></ul></section>
    <section><h3>Lên dạng 2: ${k('J+K')}</h3><ul><li>Hầu hết tướng cần đủ 3 vạch.</li><li>Dạng 2 đổi cả bộ chiêu và có ulti ${k('S+I')}, tốn 3 vạch.</li><li><b>Qua hiệp mới vẫn giữ dạng và năng lượng</b>, chỉ hồi đầy máu và thanh thủ.</li></ul></section></div>
    <section><h3>Ai lên dạng 2 theo cách riêng</h3><table class="p">${Object.keys(TUONG).filter(i => TUONG[i].bien).map(i => `<tr><td><b>${ten(i)}</b></td><td>${chu(TUONG[i].bien)}</td></tr>`).join('')}</table></section>
    <div class="cot"><section><h3>Hồi chiêu</h3><ul><li>Chiêu nào vừa dùng xong thì chờ 2 giây mới dùng lại được chính chiêu đó.</li><li>Trong lúc chờ, cứ dùng chiêu khác để nối.</li></ul></section>
    <section><h3>Hỗ trợ: ${k('O')}</h3><ul><li>Chọn một người hỗ trợ trước trận, bấm ${k('O')} thì người đó nhảy vào đánh một chiêu.</li><li>Gọi xong chờ 12 giây.</li></ul></section></div>`;
  }
  const ten = id => typeof CHARS === 'undefined' ? id : CHARS[id].name;
  function cacTuong() {
    const T = TUONG[tuong], R = (window.TENCHIEU || {})[tuong] || [], hang = i => T.hang ? T.hang[i] : 'Dạng ' + (i + 1), o = s => { if (!s) return '<td class="mo">như J</td>'; const [n, v] = s.split('|'); return `<td>${n}${vach(+v || 0)}</td>`; };
    return `<div class="chon">${Object.keys(TUONG).map(i => `<button data-tuong="${i}" aria-pressed="${i === tuong}"><span style="background-image:url(assets/vs-${i}.png)"></span>${ten(i)}</button>`).join('')}</div>
    <div class="tuong"><h2>${ten(tuong)}</h2><dl><dt>Mạnh</dt><dd>${chu(T.manh)}</dd><dt>Yếu</dt><dd>${chu(T.yeu)}</dd><dt>Lên dạng 2</dt><dd>${chu(T.bien || 'Đủ 3 vạch.')} Bấm ${k('J+K')}.</dd>${T.phan ? `<dt>Phản đòn</dt><dd>${chu(T.phan)}</dd>` : ''}</dl></div>
    <h3>Combo dễ, đã bấm thử</h3><table class="p cb">${R.map((r, i) => r.c.length ? `<tr><td>${hang(i)}</td><td>${r.c.map(c => `<span class="c">${c.split(' ').map(k).join('<em></em>')}</span>`).join('')}</td></tr>` : '').join('')}</table>
    <h3>Bảng chiêu <small>mỗi chấm vàng là 1 vạch năng lượng</small></h3>
    <div class="cuon"><table class="ch"><tr><th></th>${R.map((r, i) => `<th>${hang(i)}</th>`).join('')}</tr>${PHIM.map((p, i) => R.some(r => r.t[i]) ? `<tr${/I$/.test(p) ? ' class="tk"' : ''}><th>${phimK(p)}</th>${R.map((r, j) => r.t[i] || p === 'W+J' ? o(r.t[i]) : '<td class="mo">không có</td>').join('')}</tr>` : '').join('')}</table></div>`;
  }
  const BAI = [
    ['LUYỆN TẬP', 'Bấm J liên tục khi đứng sát mộc nhân.', 'Ra một chuỗi đòn khác nhau, mộc nhân khựng và mất máu.'],
    ['LUYỆN TẬP', 'Bấm U, rồi bấm lại U ngay.', 'Lần hai không ra. Chờ 2 giây sau khi chiêu xong mới ra lại.'],
    ['LUYỆN TẬP', 'Bấm 3 cho đầy năng lượng, rồi thử I, W+I, S+I.', 'Mỗi chiêu trừ đúng số vạch ghi ở trang Từng tướng.'],
    ['LUYỆN TẬP', 'Bấm 3 rồi bấm J+K. Sau đó bấm 3 lần nữa rồi S+I.', 'Lên dạng 2, bộ chiêu đổi. S+I ra ulti.'],
    ['ĐẤU VỚI MÁY', 'Bấm S vừa kịp trước khi máy đánh, xong buông ngay.', 'Không mất máu, thanh thủ chỉ tụt một chút.'],
    ['ĐẤU VỚI MÁY', 'Giữ S mãi không buông.', 'Thanh thủ viền cam, rồi đỏ, tụt càng lúc càng nhanh. Cạn thì hiện BỂ THỦ và choáng nửa giây.'],
    ['HAI NGƯỜI', 'Một bên đánh, bên kia bấm S đúng lúc đòn chạm người.', 'Không mất máu, bên đánh khựng lại.'],
    ['HAI NGƯỜI', 'Một bên giữ thủ, bên kia đứng sát bấm J+L.', 'Bên thủ bị vật ngã.'],
    ['HAI NGƯỜI', 'Một bên ra ulti. Bên kia thử giữ S, lần sau thử bấm S đúng lúc.', 'Giữ thì mất một nửa. Đúng lúc thì cảnh ulti bị huỷ.'],
    ['HAI NGƯỜI', 'Chọn tướng có chiêu phản đòn, bật chiêu đó khi bị đánh.', 'Mất 0 máu, bên đánh bị đánh trả.'],
    ['HAI NGƯỜI', 'Đánh ngã rồi đánh tiếp khi người kia còn nằm.', 'Người đang nằm không mất máu.'],
    ['ĐẤU VỚI MÁY', 'Đang bị đánh dồn mà có 1 vạch thì bấm O.', 'Thoát ra ngay, mất 1 vạch.'],
    ['ĐẤU VỚI MÁY', 'Biến hình ở hiệp 1 rồi đánh sang hiệp 2.', 'Cả hai giữ nguyên dạng và năng lượng, máu đầy lại.']
  ];
  function baiThu() {
    const n = BAI.filter((b, i) => ghi[i]).length;
    return `<p class="to">Làm từng bước. Đúng như dòng chữ vàng thì bấm Đúng, khác thì bấm Sai.</p><ol class="bai">${BAI.map(([c, a, b], i) => `<li class="${ghi[i] || ''}"><div><small>${c}</small><p>${chu(a)}</p><p class="kq">${chu(b)}</p></div><span><button data-bai="${i}" data-kq="dung" aria-pressed="${ghi[i] === 'dung'}">Đúng</button><button data-bai="${i}" data-kq="sai" aria-pressed="${ghi[i] === 'sai'}">Sai</button></span></li>`).join('')}</ol>
    <p class="cuoi"><span>Đã thử ${n}/${BAI.length} bước.</span><button data-chep>Chép kết quả để gửi</button><button data-xoa>Làm lại từ đầu</button></p><textarea readonly hidden></textarea>`;
  }
  const baoCao = () => `Võ đường CTTT, bản ${window.VER || '?'}\n` + BAI.map(([c, a], i) => `${ghi[i] === 'dung' ? 'ĐÚNG' : ghi[i] === 'sai' ? 'SAI ' : 'chưa'}  ${i + 1}. [${c}] ${a}`).join('\n');
  const VE = [batDau, phim, thu, bien, cacTuong, baiThu];

  /* ---------- khung bảng ---------- */
  const CSS = `
  #hd{position:fixed;inset:0;z-index:20;display:none;align-items:center;justify-content:center;background:rgba(8,5,12,.72);padding:12px}
  #hd.mo{display:flex}
  #hd .khung{display:flex;flex-direction:column;width:min(980px,100%);height:min(660px,100%);background:#2c1118;border:2px solid #c79a3a;outline:3px solid #14090e;color:#fff6e0;font:15px/1.5 "Segoe UI",system-ui,sans-serif}
  #hd h2,#hd h3,#hd nav button,#hd .ba b{font-family:AntonVD,Impact,"Arial Narrow",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.03em}
  #hd nav{display:flex;flex-wrap:wrap;background:#1c0a10;border-bottom:2px solid #7a5418}
  #hd nav button{flex:0 0 auto;background:none;border:0;border-radius:0;color:#e8d8c0;font-size:17px;line-height:1.3;padding:10px 15px;opacity:1;cursor:pointer}
  #hd nav button:hover{color:#ffe04a}#hd nav button[aria-pressed=true]{background:#2c1118;color:#ffe04a;box-shadow:inset 0 3px 0 #ffe04a}
  #hd nav .dong{margin-left:auto;color:#ffb36a}
  #hd .noi{flex:1;overflow:auto;padding:16px 22px 20px;scrollbar-color:#c79a3a #1c0a10;outline:none}
  #hd .bao{margin:0;padding:7px 22px;background:#5e1c20;color:#ffe9a0;font-size:14px}
  #hd h3{color:#ffd23e;font-size:18px;line-height:1.35;margin:16px 0 6px}#hd h3 small{font:13px "Segoe UI",system-ui,sans-serif;text-transform:none;letter-spacing:0;color:#d9c4a6;margin-left:8px}
  #hd h2{color:#fff;font-size:30px;line-height:1.3;margin:0 0 4px}
  #hd p{margin:8px 0;color:#f3e6cd;max-width:112ch}#hd p.to{font-size:17px;color:#fff6e0}#hd p.nho{font-size:13px;color:#d9c4a6}
  #hd ul,#hd ol{margin:4px 0;padding-left:20px}#hd li{margin:5px 0}#hd li::marker{color:#ffb36a}
  #hd .cot{display:grid;grid-template-columns:1fr 1fr;gap:0 34px}#hd section{min-width:0}
  #hd kbd{display:inline-block;min-width:1.75em;padding:0 .42em;text-align:center;font:700 .86em/1.6 "Segoe UI",system-ui,sans-serif;color:#241a08;background:#f2e4c8;border-radius:3px;box-shadow:0 2px 0 #a07a3a;white-space:nowrap}
  #hd .k{white-space:nowrap}#hd .k kbd{margin:0 1px}
  #hd i{font-style:normal;color:#d9c4a6;margin:0 .18em;font-size:.9em}
  #hd table{border-collapse:collapse}#hd td,#hd th{padding:6px 14px 6px 0;text-align:left;vertical-align:top;font-weight:400;border-bottom:1px solid #4d2229}#hd tr:last-child>*{border-bottom:0}
  #hd .p{width:100%}#hd .p th{color:#d9c4a6;font-size:13px}#hd .p td:first-child{white-space:nowrap}#hd .cot .p td:first-child{white-space:normal}#hd .cot section+section .p td:first-child{width:8.6em}#hd .cb td:first-child{width:5.5em;color:#d9c4a6}
  #hd .thanh div{display:flex;align-items:center;gap:10px;margin:9px 0}#hd .thanh .t{flex:0 0 84px;height:11px;border:2px solid #14090e;background:#f2952a}#hd .thanh .thu{height:7px;background:#a9d3ee}#hd .thanh .nl{flex-basis:54px;background:linear-gradient(90deg,#58a6f0 55%,#3a1a20 55%)}#hd .thanh .rieng{height:7px;background:linear-gradient(90deg,#e8a24a 60%,#3a1a20 60%)}#hd .thanh .o{flex:0 0 20px;height:20px;background:#14090e;color:#ffe04a;font-weight:700;text-align:center;line-height:20px}
  #hd .ba{display:flex;align-items:stretch;gap:0;margin:2px 0 6px}#hd .ba div{flex:1;background:#421a20;padding:10px 14px 10px 30px;clip-path:polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%,16px 50%);display:flex;flex-direction:column}#hd .ba b{font-size:19px;color:#fff}#hd .ba span{color:#ffd23e}
  #hd .chon{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px;margin-bottom:14px}
  #hd .chon button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 2px 5px;background:#1c0a10;border:2px solid #5a3018;border-radius:0;color:#e8d8c0;font-size:12px;line-height:1.2;opacity:1}#hd .chon button[aria-pressed=true]{border-color:#ffe04a;color:#ffe04a;background:#421a20}#hd .chon span{width:48px;height:42px;background:center 12%/78px auto no-repeat;image-rendering:pixelated}
  #hd dl{display:grid;grid-template-columns:auto 1fr;gap:5px 16px;margin:0}#hd dt{color:#ffb36a}#hd dd{margin:0}
  #hd .cuon{overflow-x:auto}#hd .ch{width:100%;min-width:560px}#hd .ch tr>th:first-child{white-space:nowrap;width:8.5em}#hd .ch tr:first-child th{color:#ffb36a}#hd .ch .mo{color:#a98f7c}#hd .tk{background:#371620}#hd .tk th:first-child{padding-left:0}
  #hd .v{display:inline-flex;gap:3px;margin-left:8px;vertical-align:middle}#hd .v b{width:8px;height:8px;background:#ffd23e;transform:rotate(45deg)}
  #hd .c{display:inline-block;margin:2px 26px 2px 0;white-space:nowrap}#hd .c em{display:inline-block;width:0;height:0;margin:0 7px;border:4px solid transparent;border-left-color:#ffb36a;border-right:0}
  #hd .bai{list-style-position:outside;padding-left:26px}#hd .bai li{border-bottom:1px solid #4d2229;padding:5px 0 7px}#hd .bai li>div{display:inline-block;width:calc(100% - 150px);vertical-align:middle}#hd .bai li>span{display:inline-flex;gap:6px;vertical-align:middle;width:140px;justify-content:flex-end}#hd .bai p{margin:0}#hd .bai .kq{color:#ffd23e}#hd .bai small{color:#d9c4a6;font-size:12px;letter-spacing:.04em}
  #hd .bai button,#hd .cuoi button{background:#1c0a10;color:#fff6e0;border:1px solid #8a6030;border-radius:3px;padding:6px 12px;font-size:14px;opacity:1}#hd .bai button[data-kq=dung][aria-pressed=true]{background:#2f7a3f;border-color:#7cff9a;color:#fff}#hd .bai button[data-kq=sai][aria-pressed=true]{background:#a82a22;border-color:#ff8a6a;color:#fff}
  #hd .cuoi{display:flex;flex-wrap:wrap;align-items:center;gap:10px}#hd textarea{width:100%;height:150px;background:#14090e;color:#fff6e0;border:1px solid #8a6030;font:13px/1.5 Consolas,monospace}
  #hd button:focus-visible,#nutH:focus-visible{outline:2px solid #ffe04a;outline-offset:-2px}
  #nutH{position:absolute;z-index:4;left:50%;bottom:.7%;transform:translateX(-50%);padding:1px 10px;background:rgba(20,9,14,.82);color:#ffe9a0;border:1px solid #c79a3a;border-radius:0;font:600 clamp(10px,1.35vw,14px)/1.5 "Segoe UI",system-ui,sans-serif;opacity:.9}#nutH:hover{opacity:1;color:#ffe04a}
  #nutH:not(.menu):not(.select){background:#140a12;border-color:#140a12;opacity:1}#nutH.menu{left:auto;right:1.2%;bottom:auto;top:2%;transform:none;padding:3px 12px}#nutH.select{left:auto;right:1.2%;bottom:.5%;transform:none}
  @media (max-width:720px){#hd{padding:0}#hd .khung{height:100%;border-width:0;outline:0}#hd nav button{font-size:15px;padding:8px 10px}#hd .noi{padding:12px 14px 18px}#hd .cot{grid-template-columns:1fr}#hd .ba{flex-direction:column;gap:4px}#hd .ba div{clip-path:none;padding:7px 12px;flex-direction:row;gap:10px;align-items:center}#hd .bai li>div{width:100%}#hd .bai li>span{width:auto;margin-top:6px}#hd .c{white-space:normal}#hd dl{grid-template-columns:1fr;gap:0}#hd dt{margin-top:6px}}`;
  function dung_() {
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); hop = document.createElement('div'); hop.id = 'hd'; hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-label', 'Hướng dẫn');
    hop.innerHTML = `<div class="khung"><nav>${TRANG.map((t, i) => `<button data-trang="${i}">${t.replace('&', '&amp;')}</button>`).join('')}<button class="dong" data-dong>Đóng (H)</button></nav><p class="bao" hidden>Đang đấu online: trận vẫn chạy trong lúc bạn đọc.</p><div class="noi" tabindex="-1"></div></div>`;
    hop.addEventListener('click', bam); document.body.appendChild(hop);
  }
  function bam(e) {
    if (e.target === hop) return dong(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset, noi = hop.querySelector('.noi');
    if ('dong' in d) return dong(); if (d.trang) return mo(+d.trang);
    if (d.tuong) { tuong = d.tuong; const y = noi.scrollTop; ve(); noi.scrollTop = y; }
    if (d.bai) { ghi[d.bai] = ghi[d.bai] === d.kq ? '' : d.kq; giu(); const y = noi.scrollTop; ve(); noi.scrollTop = y; }
    if ('xoa' in d) { ghi = {}; giu(); ve(); }
    if ('chep' in d) { const o = noi.querySelector('textarea'), hien = () => { o.hidden = false; o.value = baoCao(); o.select(); b.textContent = 'Bôi đen sẵn rồi, bấm Ctrl+C'; }; try { navigator.clipboard.writeText(baoCao()).then(() => { b.textContent = 'Đã chép, dán vào tin nhắn là xong'; }, hien); } catch (x) { hien(); } }
  }
  function ve() { hop.querySelectorAll('nav [data-trang]').forEach((b, i) => b.setAttribute('aria-pressed', i === trang)); hop.querySelector('.noi').innerHTML = VE[trang](); hop.querySelector('.bao').hidden = !online(); }
  const online = () => typeof NET !== 'undefined' && !!NET.role, dangMo = () => !!hop && hop.classList.contains('mo');
  function mo(t) {
    if (!hop) dung_(); const moi = !dangMo(); if (moi) { nhaPhim(); if (scene === 'fight' && SIDES[0]) tuong = (NET.role === 'guest' ? SIDES[1] : SIDES[0]).id; if (!TUONG[tuong]) tuong = 'nhiem'; }
    if (t !== undefined) trang = t; hop.classList.add('mo'); ve(); const n = hop.querySelector('.noi'); n.scrollTop = 0; n.focus({ preventScroll: true });
  }
  function dong() { if (!dangMo()) return; hop.classList.remove('mo'); if (overlay === 'keys') overlay = null; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
  /* true: phím này của bảng, trận và menu đừng dùng. Tab, Enter, cách để nguyên cho trình duyệt bấm nút */
  function phimBam(e) {
    if (!dangMo()) { if (e.code !== 'KeyH' || e.repeat || scene === 'load' || overlay && NET.role !== 'guest') return false; e.preventDefault(); mo(); return true; }
    const c = e.code, n = hop.querySelector('.noi'); if (['Tab', 'Enter', 'Space', 'ShiftLeft', 'ShiftRight'].includes(c)) return true; e.preventDefault();
    if (['KeyH', 'Escape', 'KeyK', 'Backspace'].includes(c)) { if (!e.repeat) dong(); } else if (['ArrowRight', 'KeyD'].includes(c)) mo((trang + 1) % TRANG.length); else if (['ArrowLeft', 'KeyA'].includes(c)) mo((trang + TRANG.length - 1) % TRANG.length);
    else if (['ArrowDown', 'KeyS'].includes(c)) n.scrollTop += 60; else if (['ArrowUp', 'KeyW'].includes(c)) n.scrollTop -= 60; else if (c === 'PageDown') n.scrollTop += n.clientHeight * .9; else if (c === 'PageUp') n.scrollTop -= n.clientHeight * .9; else if (/^Digit[1-6]$/.test(c)) mo(+c[5] - 1); return true;
  }
  function nut(canh) { // nút mở bảng: trong trận nằm giữa mép dưới, ở menu nằm góc trên, ở màn chọn tướng nằm góc dưới
    if (!nutMo) { nutMo = document.createElement('button'); nutMo.id = 'nutH'; nutMo.textContent = 'H: Hướng dẫn'; nutMo.tabIndex = -1; nutMo.onclick = () => { nutMo.blur(); mo(); }; if (!hop) dung_(); document.getElementById('stage').appendChild(nutMo); }
    const c = canh === 'fight' ? '' : canh === 'select' ? 'select' : 'menu', an = dangMo() || canh === 'load' || canh !== 'fight' && !!overlay; if (nutMo.className !== c) nutMo.className = c; if (nutMo.hidden !== an) nutMo.hidden = an;
  }
  return { TRANG, PHIM, TUONG, mo, dong, dangMo, phim: phimBam, nut, dung: () => dangMo() && !online() };
})();
