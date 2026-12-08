// 貸し出しの一覧を画面に表示する係
export function renderLoans(listEl, loans) {
  listEl.innerHTML = '';
  for (const loan of loans) {
    const li = document.createElement('li');
    li.textContent = `${loan.item}（${loan.person}）`;
    listEl.append(li);
  }
}
