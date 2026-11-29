// Ícones do LupaOS (traço, currentColor).
const s = (d: string, vb = '0 0 24 24') =>
  `<svg viewBox="${vb}" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const ICONES = {
  lupa: s('<circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/><path d="M7 9.5c.4-1.6 1.6-2.6 3.2-2.8" />'),
  navegador: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>'),
  cebola: s('<path d="M12 3c0 2-1 3-1 3"/><path d="M12 6c4 2 7 5 7 9a7 7 0 0 1-14 0c0-4 3-7 7-9z"/><path d="M12 9c2.4 1.5 4 3.6 4 6a4 4 0 0 1-8 0c0-2.4 1.6-4.5 4-6z"/><path d="M12 12c1 .8 1.6 1.8 1.6 3a1.6 1.6 0 0 1-3.2 0c0-1.2.6-2.2 1.6-3z"/>'),
  ferramentas: s('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.6 17.2a1.6 1.6 0 0 0 2.3 2.3l5.7-5.7a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.1-.5-.5-2.1z"/>'),
  caderno: s('<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 3v18M12 8h4M12 12h4"/>'),
  quadro: s('<rect x="3" y="4" width="18" height="15" rx="1"/><circle cx="8" cy="9" r="1.2"/><circle cx="16" cy="8" r="1.2"/><circle cx="12" cy="15" r="1.2"/><path d="M8 9l8-1M16 8l-4 7M8 9l4 6"/>'),
  mensagens: s('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  arquivos: s('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  relatorio: s('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 15h7M9 18h4"/>'),
  manual: s('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6"/>'),
  som: s('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
  mudo: s('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'),
  escudo: s('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>'),
  mascara: s('<path d="M3 8c3-2 15-2 18 0 0 6-3 9-6 9-1.5 0-2-2-3-2s-1.5 2-3 2c-3 0-6-3-6-9z"/><path d="M7.5 11h2.5M14 11h2.5"/>'),
  pessoa: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.4-7 8-7s7 2.5 8 7"/>'),
  relogio: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  alfinete: s('<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>'),
  sair: s('<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>'),
};
