// 起動して、画面の操作と各係をつなぐ係
import { loadLoans, saveLoans } from './storage.js';
import { renderLoans } from './render.js';

const form = document.querySelector('#loan-form');
const list = document.querySelector('#loan-list');

let loans = loadLoans();
renderLoans(list, loans);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const loan = {
    item: data.get('item').trim(),
    person: data.get('person').trim(),
    borrowedAt: new Date().toISOString().slice(0, 10),
  };
  loans = [loan, ...loans];
  saveLoans(loans);
  renderLoans(list, loans);
  form.reset();
});
