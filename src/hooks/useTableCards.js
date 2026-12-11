import { useEffect } from 'react';

// On phones, tables inside the content area are shown as stacked cards
// (see `.table[data-cards]` in index.css). Each cell gets its column name in
// data-label so the card can show "Column: value" rows. A MutationObserver
// keeps labels in sync when tables re-render (paging, filters, sorting).
export default function useTableCards(rootSelector = '.content') {
  useEffect(() => {
    const root = document.querySelector(rootSelector);
    if (!root) return undefined;
    const label = () => {
      root.querySelectorAll('table.table').forEach((table) => {
        const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
        if (!heads.length) return;
        table.querySelectorAll('tbody tr').forEach((tr) => {
          [...tr.children].forEach((td, i) => {
            const text = heads[i] ?? '';
            if (td.getAttribute('data-label') !== text) td.setAttribute('data-label', text);
          });
        });
        if (!table.hasAttribute('data-cards')) table.setAttribute('data-cards', '');
      });
    };
    label();
    const obs = new MutationObserver(label);
    obs.observe(root, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [rootSelector]);
}
