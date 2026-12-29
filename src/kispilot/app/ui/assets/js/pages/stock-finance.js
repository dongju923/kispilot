/* 종목 분석 — 기업정보 탭 */
window.renderPage = async function () {
  const { esc, fmt, unit, load, $ } = UI;
  const { n, dotDate } = KIS;
  const code = await API.currentCode('005930');

  load('#stockHead', () => API.loadStock(code), (el, s) => {
    document.title = `${s.name} · 기업정보 · KISPilot`;
    UI.stockHeader(el, s, { compact: true });
  });

  // ── 기업 기본정보 ──
  const MARKET = { STK: '유가증권시장', KSQ: '코스닥', KNX: '코넥스' };
  const yn = (v, yes, no) => (v === 'Y' ? yes : v === 'N' ? no : '—');
  load('#companyInfo', () => API.get('info/search_stock_info', { code }), (el, d) => {
    const o = d.output || {};
    const listed = o.scts_mket_lstg_dt || o.kosdaq_mket_lstg_dt || o.frbd_mket_lstg_dt;
    const rows = [
      ['종목명', o.prdt_abrv_name || o.prdt_name],
      ['영문명', o.prdt_eng_name],
      ['시장', MARKET[o.mket_id_cd] || o.mket_id_cd],
      ['업종', o.idx_bztp_scls_cd_name || o.idx_bztp_mcls_cd_name],
      ['표준산업분류', o.std_idst_clsf_cd_name],
      ['상장일', dotDate(listed)],
      ['결산월', o.setl_mmdd ? `${Number(o.setl_mmdd.slice(0, 2))}월` : '—'],
      ['액면가', n(o.papr) ? `${fmt(n(o.papr))}원` : '—'],
      ['상장주식수', n(o.lstg_stqt) ? `${fmt(n(o.lstg_stqt))}주` : '—'],
      ['자본금', unit(n(o.cpta))],
      ['KOSPI200', yn(o.kospi200_item_yn, '편입', '미편입')],
      ['거래정지', yn(o.tr_stop_yn, '정지', '정상')],
      ['관리종목', yn(o.admn_item_yn, '지정', '해당 없음')],
    ];
    el.innerHTML = `<dl class="kv-list">${rows.map(([k, v]) => `<div class="kv" style="min-height:40px"><dt>${esc(k)}</dt><dd>${esc(v || '—')}</dd></div>`).join('')}</dl>`;
  });
};
