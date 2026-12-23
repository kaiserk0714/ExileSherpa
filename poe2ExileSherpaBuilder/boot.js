// 고른 언어에 맞는 화면 코드를 불러온다
(() => { let l = 'ko'; try { l = JSON.parse(localStorage.getItem('poe2gen') || '{}').lang || 'ko'; } catch (e) {} if (/^#(en|ko)$/.test(location.hash)) l = location.hash.slice(1); window.LG = l; document.documentElement.lang = l; const s = document.createElement('script'); s.src = l === 'en' ? 'app.en.js?v=98dd3fd0' : 'app.js?v=1d76ba41'; document.body.append(s); })();
