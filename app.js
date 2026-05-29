// ============================================================
// SalaireExact - Moteur de calcul brut/net 2026
// ============================================================

// ===== CONSTANTES 2026 =====
const PMSS_DEFAULT = 4005;
const PLAFOND_CSG_ABAT = 4 * PMSS_DEFAULT;
const PLAFOND_APEC = 8 * PMSS_DEFAULT;

const TAUX = {
  vieillessePlaf: 0.0690, vieillesseDeplaf: 0.0040,
  csgDed: 0.0680, csgNonDed: 0.0240, crds: 0.0050,
  agircT1: 0.0315, agircT2: 0.0864,
  cegT1: 0.0086, cegT2: 0.0108,
  cet: 0.0014, apec: 0.00024,
};

// Notes par convention (informationnelles, calculs spécifiques limités)
const CONVENTIONS = {
  '1486': {
    nom: 'Syntec (Conseil, IT, ingénierie)',
    notes: 'Prévoyance cadre 1,50% T1 (100% patronal). Prime de vacances ≈ 10% des cotisations conventionnelles, versée en juin/août. Mutuelle obligatoire ≥ 50% patronal.'
  },
  '86': {
    nom: 'Publicité',
    notes: 'Prévoyance et santé selon accords de branche. 13ème mois fréquent. Indemnité de licenciement majorée.'
  },
  '3248': {
    nom: 'Métallurgie',
    notes: 'Nouvelle convention unique depuis 2024. Prime d\'ancienneté à partir de 3 ans. Prévoyance avec parts salariales possibles.'
  },
  '2614': {
    nom: 'Bâtiment ETAM',
    notes: 'Indemnité petit déplacement (panier, transport, trajet). Régime PRO BTP pour santé/prévoyance.'
  },
  '2609': {
    nom: 'Bâtiment ouvriers (+10 salariés)',
    notes: 'Indemnités déplacement spécifiques. PRO BTP. Congés payés gérés par caisse.'
  },
  '573': {
    nom: 'Commerce de gros',
    notes: 'Régime de prévoyance et frais de santé conventionnel. Possibles primes de fin d\'année.'
  },
  '1517': {
    nom: 'Commerces de détail non alimentaires',
    notes: 'Prévoyance et santé selon accords. Horaires souvent variables.'
  },
  '1505': {
    nom: 'Commerces détail alimentaires',
    notes: 'Majoration dimanche/jours fériés selon accord. Prime de fin d\'année possible.'
  },
  '1979': {
    nom: 'HCR (Hôtels Cafés Restaurants)',
    notes: 'Nourriture estimée à 2× MG/jour ouvré (avantage en nature). Pourboires. Heures sup fréquentes.'
  },
  '16': {
    nom: 'Transport routier',
    notes: 'Indemnités repas et grand déplacement spécifiques. Temps de service ≠ temps de travail.'
  },
  '2120': {
    nom: 'Banque',
    notes: 'Prévoyance avec parts salariales notables. 13ème mois généralement intégré. Intéressement/PEE.'
  },
  '1672': {
    nom: 'Assurance',
    notes: 'Prévoyance importante. Primes de bilan fréquentes. Mutuelle généralement très avantageuse.'
  },
  '2378': {
    nom: 'Travail temporaire (intérim)',
    notes: 'Convention des permanents d\'agence. Pour les intérimaires en mission, utilisez le mode "Intérim" ci-dessus.'
  },
  '2264': {
    nom: 'Hospitalisation privée (FHP)',
    notes: 'Prime décentralisée 5% versée 2× par an (juin/décembre). Majoration nuit/dimanche/fériés.'
  },
  '1996': {
    nom: 'Pharmacie d\'officine',
    notes: 'Prime conventionnelle d\'ancienneté. Régime prévoyance/santé spécifique CCPMA.'
  },
  'general': {
    nom: 'Régime général',
    notes: 'Pas de convention collective applicable ou inconnue. Calcul URSSAF standard.'
  },
  'autre': {
    nom: 'Autre convention',
    notes: 'Précisez votre convention dans le champ "Réintégration fiscale" et "Mutuelle/Prévoyance" selon vos accords.'
  }
};

// Mapping simplifié code APE/NAF → IDCC le plus probable
const APE_TO_IDCC = {
  // Conseil / IT (Syntec)
  '62.01Z': '1486', '62.02A': '1486', '62.02B': '1486', '62.03Z': '1486',
  '62.09Z': '1486', '63.11Z': '1486', '70.22Z': '1486', '71.12B': '1486',
  '71.20A': '1486', '71.20B': '1486', '73.20Z': '1486', '74.90B': '1486',
  // Publicité
  '70.21Z': '86', '73.11Z': '86', '73.12Z': '86', '74.10Z': '86',
  // Métallurgie
  '24.10Z': '3248', '24.20Z': '3248', '25.11Z': '3248', '25.50A': '3248',
  '25.50B': '3248', '25.62A': '3248', '25.62B': '3248', '28.11Z': '3248',
  '28.13Z': '3248', '28.41Z': '3248', '29.10Z': '3248',
  // Bâtiment
  '41.10A': '2614', '41.10B': '2614', '41.20A': '2609', '41.20B': '2609',
  '43.11Z': '2609', '43.21A': '2609', '43.22A': '2609', '43.29A': '2609',
  '43.31Z': '2609', '43.32A': '2609', '43.33Z': '2609', '43.34Z': '2609',
  // Commerce de gros
  '46.11Z': '573', '46.12A': '573', '46.21Z': '573', '46.31Z': '573',
  '46.41Z': '573', '46.49Z': '573', '46.69A': '573', '46.71Z': '573',
  // Commerce détail
  '47.11A': '1505', '47.11B': '1505', '47.11C': '1505', '47.11D': '1505',
  '47.11F': '1505', '47.21Z': '1505', '47.22Z': '1505',
  '47.41Z': '1517', '47.42Z': '1517', '47.43Z': '1517', '47.51Z': '1517',
  '47.71Z': '1517', '47.72A': '1517', '47.74Z': '1517', '47.91A': '1517',
  '47.91B': '1517',
  // HCR
  '55.10Z': '1979', '55.20Z': '1979', '55.30Z': '1979',
  '56.10A': '1979', '56.10B': '1979', '56.10C': '1979',
  '56.21Z': '1979', '56.29A': '1979', '56.29B': '1979', '56.30Z': '1979',
  // Transport
  '49.41A': '16', '49.41B': '16', '49.42Z': '16', '53.20Z': '16',
  // Banque / Assurance
  '64.19Z': '2120', '64.30Z': '2120', '64.92Z': '2120', '66.12Z': '2120',
  '65.11Z': '1672', '65.12Z': '1672', '65.20Z': '1672', '66.21Z': '1672',
  '66.22Z': '1672', '66.29Z': '1672',
  // Intérim
  '78.20Z': '2378',
  // Santé
  '86.10Z': '2264', '86.21Z': '2264', '86.22A': '2264', '86.22B': '2264',
  '86.22C': '2264', '86.90F': '2264',
  // Pharmacie
  '47.73Z': '1996',
};

// ===== HELPERS =====
const $ = id => document.getElementById(id);
const val = id => parseFloat($(id).value) || 0;
const fmt = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const fmt0 = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' €';

let currentMode = 'salarie';

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// ===== MODE SWITCH =====
document.querySelectorAll('.mode-switch button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-switch button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMode = btn.dataset.mode;
    document.querySelectorAll('.mode-block').forEach(b => b.classList.remove('active'));
    $('block-' + currentMode).classList.add('active');
    if (currentMode === 'interim') {
      if ($('statut').value !== 'interim-cadre' && $('statut').value !== 'interim-non-cadre') {
        $('statut').value = 'interim-non-cadre';
      }
    } else {
      if ($('statut').value.startsWith('interim')) {
        $('statut').value = 'cadre';
      }
    }
    calc();
  });
});

// ===== TYPE DE MOIS =====
$('typeMois').addEventListener('change', () => {
  $('prorataSection').classList.toggle('shown', $('typeMois').value === 'entree-sortie');
  calc();
});

// ===== SAUVEGARDE PROFIL =====
const PROFIL_FIELDS = [
  'statut', 'convention', 'pas',
  'cotSante', 'cotPrev',
  'trNb', 'trFaciale', 'trPart',
  'primeExo', 'reintegration',
  'brutFixe', 'tauxHoraire', 'heuresNormales'
];

function saveProfil() {
  const data = { mode: currentMode };
  PROFIL_FIELDS.forEach(id => { data[id] = $(id).value; });
  try {
    localStorage.setItem('salaireExactProfil', JSON.stringify(data));
    showToast('✓ Profil sauvegardé');
  } catch(e) {
    showToast('Sauvegarde impossible');
  }
}

function loadProfil(silent) {
  try {
    const raw = localStorage.getItem('salaireExactProfil');
    if (!raw) { if (!silent) showToast('Aucun profil sauvegardé'); return; }
    const data = JSON.parse(raw);
    if (data.mode) {
      const btn = document.querySelector(`.mode-switch button[data-mode="${data.mode}"]`);
      if (btn) btn.click();
    }
    PROFIL_FIELDS.forEach(id => {
      if (data[id] !== undefined && $(id)) $(id).value = data[id];
    });
    calc();
    if (!silent) showToast('✓ Profil rechargé');
  } catch(e) {
    if (!silent) showToast('Erreur lecture profil');
  }
}

function resetProfil() {
  if (!confirm('Effacer le profil sauvegardé ?')) return;
  try {
    localStorage.removeItem('salaireExactProfil');
    showToast('✓ Profil effacé');
  } catch(e) {}
}

$('btnSave').addEventListener('click', saveProfil);
$('btnLoad').addEventListener('click', loadProfil);
$('btnReset').addEventListener('click', resetProfil);

// ===== RECHERCHE ENTREPRISE (API SIRENE) =====
async function searchSiren() {
  const q = $('sirenInput').value.trim();
  if (q.length < 3) { showToast('Saisissez au moins 3 caractères'); return; }
  const resultsBox = $('sirenResults');
  resultsBox.innerHTML = '<div style="padding:10px;color:var(--text-dim);font-size:13px;"><span class="spinner"></span> Recherche…</div>';
  resultsBox.classList.add('show');
  try {
    const url = `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(q)}&page=1&per_page=5`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('API ' + r.status);
    const data = await r.json();
    if (!data.results || data.results.length === 0) {
      resultsBox.innerHTML = '<div style="padding:10px;color:var(--text-dim);font-size:13px;">Aucun résultat</div>';
      return;
    }
    resultsBox.innerHTML = '';
    data.results.forEach(e => {
      const ape = e.activite_principale || '';
      const idcc = APE_TO_IDCC[ape] || null;
      const idccLabel = idcc ? CONVENTIONS[idcc].nom : 'Convention à déterminer';
      const div = document.createElement('div');
      div.className = 'siren-result';
      div.innerHTML = `
        <div class="name">${e.nom_complet || e.nom_raison_sociale || '(sans nom)'}</div>
        <div class="meta">SIREN ${e.siren} · APE ${ape || '?'} · ${e.tranche_effectif_salarie || ''}</div>
        <div class="meta" style="color:var(--accent);margin-top:4px;">→ Convention suggérée : ${idccLabel}${idcc ? ' (IDCC ' + idcc + ')' : ''}</div>
      `;
      div.addEventListener('click', () => {
        if (idcc) {
          $('convention').value = idcc;
          showToast(`✓ Convention ${idccLabel} appliquée`);
          calc();
        } else {
          showToast('Convention à choisir manuellement (APE ' + ape + ')');
        }
        resultsBox.classList.remove('show');
      });
      resultsBox.appendChild(div);
    });
  } catch(err) {
    resultsBox.innerHTML = `<div style="padding:10px;color:var(--danger);font-size:13px;">Erreur API : ${err.message}. Réessayez ou choisissez manuellement.</div>`;
  }
}
$('btnSiren').addEventListener('click', searchSiren);
$('sirenInput').addEventListener('keydown', e => { if (e.key === 'Enter') searchSiren(); });

// ===== CALCUL AUTO PMSS PRORATA =====
function autoPmssProrata() {
  const jt = val('joursTravailles');
  const jf = val('joursForfaitMois');
  if (jt > 0 && jf > 0) {
    $('pmssProrate').value = Math.round(PMSS_DEFAULT * (jt / jf) * 100) / 100;
    calc();
  }
}
$('joursTravailles').addEventListener('input', autoPmssProrata);
$('joursForfaitMois').addEventListener('input', autoPmssProrata);

// ===== CALCUL DU BRUT SELON MODE =====
function calculerBrut() {
  if (currentMode === 'interim') {
    const th = val('tauxHoraire');
    const hn = val('heuresNormales');
    const hs25 = val('hs25');
    const hs50 = val('hs50');
    const brutBase = th * hn + th * 1.25 * hs25 + th * 1.50 * hs50;
    const ifm = $('incIFM').checked ? brutBase * 0.10 : 0;
    const iccp = $('incICCP').checked ? (brutBase + ifm) * 0.10 : 0;
    return { brut: brutBase + ifm + iccp, brutBase, ifm, iccp };
  } else {
    const brutFixe = val('brutFixe');
    const brutVar = val('brutVariable');
    return { brut: brutFixe + brutVar, brutBase: null, ifm: 0, iccp: 0 };
  }
}

// ===== CALCUL PRINCIPAL =====
function calc() {
  const statut = $('statut').value;
  const isCadre = (statut === 'cadre' || statut === 'dirigeant' || statut === 'interim-cadre');

  const { brut, brutBase, ifm, iccp } = calculerBrut();

  const isProrata = $('typeMois').value === 'entree-sortie' && currentMode === 'salarie';
  const pmss = isProrata ? val('pmssProrate') : PMSS_DEFAULT;
  const plafondT2 = 8 * pmss;

  const t1 = Math.min(brut, pmss);
  const t2 = Math.max(0, Math.min(brut, plafondT2) - pmss);
  const baseApec = Math.min(brut, PLAFOND_APEC);

  const cotSante = val('cotSante');
  const cotPrev = val('cotPrev');
  const reintegration = val('reintegration');

  const baseAvAbat = brut + reintegration;
  let baseCsg;
  if (baseAvAbat <= PLAFOND_CSG_ABAT) {
    baseCsg = baseAvAbat * 0.9825;
  } else {
    baseCsg = PLAFOND_CSG_ABAT * 0.9825 + (baseAvAbat - PLAFOND_CSG_ABAT);
  }

  const lignes = [];
  lignes.push({nom: "Sécu vieillesse plafonnée", assiette: "T1", taux: TAUX.vieillessePlaf, base: t1, ded: true});
  lignes.push({nom: "Sécu vieillesse déplafonnée", assiette: "Brut total", taux: TAUX.vieillesseDeplaf, base: brut, ded: true});

  const tauxComplT1 = TAUX.agircT1 + TAUX.cegT1 + (brut > pmss ? TAUX.cet : 0);
  const tauxComplT2 = TAUX.agircT2 + TAUX.cegT2 + (brut > pmss ? TAUX.cet : 0);
  lignes.push({nom: "Retraite complémentaire T1", assiette: "T1", taux: tauxComplT1, base: t1, ded: true});
  if (t2 > 0) lignes.push({nom: "Retraite complémentaire T2", assiette: "T2", taux: tauxComplT2, base: t2, ded: true});

  if (isCadre) lignes.push({nom: "APEC", assiette: "T1+T2", taux: TAUX.apec, base: baseApec, ded: true});

  if (cotSante > 0) lignes.push({nom: "Complémentaire santé", assiette: "Forfait", taux: null, base: cotSante, montantFixe: cotSante, ded: true});
  if (cotPrev > 0) lignes.push({nom: "Prévoyance", assiette: "Forfait", taux: null, base: cotPrev, montantFixe: cotPrev, ded: true});

  lignes.push({nom: "CSG déductible", assiette: "98,25%", taux: TAUX.csgDed, base: baseCsg, ded: true});
  lignes.push({nom: "CSG non déductible", assiette: "98,25%", taux: TAUX.csgNonDed, base: baseCsg, ded: false});
  lignes.push({nom: "CRDS", assiette: "98,25%", taux: TAUX.crds, base: baseCsg, ded: false});

  let totalCotis = 0, totalDeductibles = 0;
  lignes.forEach(l => {
    l.montant = l.montantFixe !== undefined ? l.montantFixe : (l.base * l.taux);
    totalCotis += l.montant;
    if (l.ded) totalDeductibles += l.montant;
  });

  const netSocial = brut - totalCotis;
  const netImposable = brut - totalDeductibles + reintegration;
  const tauxPas = val('pas') / 100;
  const pas = netImposable * tauxPas;

  const trSalarie = val('trNb') * val('trFaciale') * (val('trPart') / 100);
  const primeExo = val('primeExo');

  const netAvImp = netSocial - trSalarie + primeExo;
  const netFinal = netAvImp - pas;

  // ===== AFFICHAGE =====
  const showBase = currentMode === 'interim';
  $('rowBrutBase').style.display = showBase ? 'flex' : 'none';
  $('rowIFM').style.display = showBase && ifm > 0 ? 'flex' : 'none';
  $('rowICCP').style.display = showBase && iccp > 0 ? 'flex' : 'none';

  if (showBase) {
    $('rBrutBase').textContent = fmt(brutBase);
    $('rIFM').textContent = fmt(ifm);
    $('rICCP').textContent = fmt(iccp);
  }

  $('rBrut').textContent = fmt(brut);
  $('rCotis').textContent = fmt(totalCotis);
  $('rNetSocial').textContent = fmt(netSocial);
  $('rNetImp').textContent = fmt(netImposable);
  $('rTr').textContent = '− ' + fmt(trSalarie);
  $('rPrime').textContent = fmt(primeExo);
  $('rNetAvImp').textContent = fmt(netAvImp);
  $('rPas').textContent = fmt(pas);
  $('rNetFinal').textContent = fmt(netFinal);
  $('rRatio').textContent = brut > 0 ? ((netFinal / brut) * 100).toFixed(1) + ' %' : '—';

  $('aBrut').textContent = fmt0(brut * 12);
  $('aNet').textContent = fmt0(netFinal * 12);

  // Note convention
  const conv = $('convention').value;
  const convData = CONVENTIONS[conv];
  if (convData && conv !== 'general') {
    $('conventionNote').style.display = 'block';
    $('conventionTitre').textContent = '⚠ Spécificités ' + convData.nom + ' :';
    $('conventionDesc').innerHTML = ' ' + convData.notes;
  } else {
    $('conventionNote').style.display = 'none';
  }

  // Détail
  const tbody = $('detailBody');
  tbody.innerHTML = '';
  lignes.forEach(l => {
    const tr = document.createElement('tr');
    const tauxAffich = l.taux !== null ? (l.taux * 100).toFixed(3) + ' %' : '—';
    const baseAffich = l.montantFixe !== undefined ? '—' : fmt(l.base);
    tr.innerHTML = `
      <td>${l.nom}${!l.ded ? ' <span style="color:var(--warn);font-size:11px">(non déd.)</span>' : ''}</td>
      <td><span style="color:var(--text-dim);font-size:12px">${l.assiette}</span></td>
      <td class="num">${tauxAffich}</td>
      <td class="num">${baseAffich}</td>
      <td class="num">${fmt(l.montant)}</td>
    `;
    tbody.appendChild(tr);
  });
  $('totalCotis').textContent = fmt(totalCotis);
}

// ===== ÉVÉNEMENTS =====
document.querySelectorAll('input, select').forEach(el => {
  el.addEventListener('input', calc);
  el.addEventListener('change', calc);
});

document.querySelectorAll('#block-salarie .preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $('brutFixe').value = btn.dataset.fixe;
    $('brutVariable').value = btn.dataset.var;
    calc();
  });
});

document.querySelectorAll('#block-interim .preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $('tauxHoraire').value = btn.dataset.th;
    $('heuresNormales').value = btn.dataset.h;
    calc();
  });
});

// ===== INIT =====
loadProfil(true);
calc();
