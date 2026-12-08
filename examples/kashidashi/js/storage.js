// 貸し出しの記録を保存する・読み出す係
// いまはブラウザの中（localStorage）に保存している。
// みんなで共有したくなったら、このファイルだけをデータベースにつなぐ形に変える。
const KEY = 'kashidashi-loans';

export function loadLoans() {
  return JSON.parse(localStorage.getItem(KEY) ?? '[]');
}

export function saveLoans(loans) {
  localStorage.setItem(KEY, JSON.stringify(loans));
}
