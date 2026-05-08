import React, { useState, useMemo } from 'react';

// ============ DATA: Card definitions with reward multipliers ============
// Multipliers expressed as points/cash-back per dollar (best public-rate approximations as of 2026)
const CARDS = [
  {
    id: 'csp',
    name: 'Chase Sapphire Preferred',
    issuer: 'Chase',
    network: 'Visa',
    annualFee: 95,
    pointType: 'UR',
    pointValue: 0.0205, // cents per point (CPP) for travel via portal/transfer
    accent: '#1e4d8b',
    multipliers: {
      dining: 3,
      travel: 2,
      groceries: 1,
      gas: 1,
      streaming: 3,
      online_shopping: 1,
      transit: 2,
      hotels: 5, // via Chase Travel
      other: 1,
    },
    credits: [
      { id: 'csp_hotel', label: '$50 Annual Chase Travel Hotel', value: 50, ease: 'easy' },
    ],
  },
  {
    id: 'csr',
    name: 'Chase Sapphire Reserve',
    issuer: 'Chase',
    network: 'Visa',
    annualFee: 795,
    pointType: 'UR',
    pointValue: 0.0205,
    accent: '#0a2540',
    multipliers: {
      dining: 3,
      travel: 4, // direct bookings (post-2025 refresh)
      groceries: 1,
      gas: 1,
      streaming: 1,
      online_shopping: 1,
      transit: 3,
      hotels: 8, // via Chase Travel (replaced 10x)
      other: 1,
    },
    credits: [
      { id: 'csr_travel', label: '$300 Annual Travel Credit', value: 300, ease: 'easy' },
      { id: 'csr_edit', label: '$500 The Edit Hotel Credit (2x $250)', value: 500, ease: 'medium' },
      { id: 'csr_dining', label: '$300 Sapphire Exclusive Tables (OpenTable)', value: 300, ease: 'medium' },
      { id: 'csr_stubhub', label: '$300 StubHub / viagogo Credit', value: 300, ease: 'medium' },
      { id: 'csr_apple', label: '$288 Apple TV+ & Apple Music', value: 288, ease: 'easy' },
      { id: 'csr_doordash', label: '$420 DoorDash ($35/mo + DashPass)', value: 420, ease: 'medium' },
      { id: 'csr_lyft', label: '$120 Lyft Credit', value: 120, ease: 'easy' },
      { id: 'csr_peloton', label: '$120 Peloton Credit', value: 120, ease: 'hard' },
    ],
  },
  {
    id: 'amex_gold',
    name: 'Amex Gold',
    issuer: 'American Express',
    network: 'Amex',
    annualFee: 325,
    pointType: 'MR',
    pointValue: 0.02,
    accent: '#c9a961',
    multipliers: {
      dining: 4,
      travel: 1,
      groceries: 4, // U.S. supermarkets, capped $25k/yr
      gas: 1,
      streaming: 1,
      online_shopping: 1,
      transit: 1,
      hotels: 5, // prepaid via Amex Travel (raised from 2x in 2026)
      other: 1,
    },
    credits: [
      { id: 'gold_uber', label: '$120 Uber Cash ($10/mo)', value: 120, ease: 'easy' },
      { id: 'gold_dining', label: '$120 Dining Credit (Grubhub, BWW, etc.)', value: 120, ease: 'medium' },
      { id: 'gold_resy', label: '$100 Resy Credit', value: 100, ease: 'easy' },
      { id: 'gold_dunkin', label: '$84 Dunkin\' Credit ($7/mo)', value: 84, ease: 'medium' },
    ],
  },
  {
    id: 'amex_plat',
    name: 'Amex Platinum',
    issuer: 'American Express',
    network: 'Amex',
    annualFee: 895,
    pointType: 'MR',
    pointValue: 0.02,
    accent: '#7a8082',
    multipliers: {
      dining: 1,
      travel: 5, // flights & hotels via Amex Travel
      groceries: 1,
      gas: 1,
      streaming: 1,
      online_shopping: 1,
      transit: 1,
      hotels: 5,
      other: 1,
    },
    credits: [
      { id: 'plat_hotel', label: '$600 Hotel Credit (FHR / Hotel Collection)', value: 600, ease: 'medium' },
      { id: 'plat_airline', label: '$200 Airline Fee Credit', value: 200, ease: 'medium' },
      { id: 'plat_uber', label: '$200 Uber Cash', value: 200, ease: 'easy' },
      { id: 'plat_uberone', label: '$120 Uber One Membership', value: 120, ease: 'easy' },
      { id: 'plat_digital', label: '$300 Digital Entertainment ($25/mo)', value: 300, ease: 'medium' },
      { id: 'plat_resy', label: '$400 Resy Credit', value: 400, ease: 'easy' },
      { id: 'plat_lulu', label: '$300 Lululemon Credit', value: 300, ease: 'medium' },
      { id: 'plat_oura', label: '$200 Oura Ring Credit', value: 200, ease: 'hard' },
      { id: 'plat_walmart', label: '$155 Walmart+ Membership', value: 155, ease: 'easy' },
      { id: 'plat_clear', label: '$209 CLEAR Plus', value: 209, ease: 'medium' },
      { id: 'plat_saks', label: '$100 Saks Fifth Avenue', value: 100, ease: 'hard' },
      { id: 'plat_global', label: '$120 Global Entry / TSA PreCheck', value: 120, ease: 'easy' },
    ],
  },
  {
    id: 'venture_x',
    name: 'Capital One Venture X',
    issuer: 'Capital One',
    network: 'Visa',
    annualFee: 395,
    pointType: 'C1',
    pointValue: 0.018,
    accent: '#7c2128',
    multipliers: {
      dining: 2,
      travel: 5, // flights via Capital One Travel
      groceries: 2,
      gas: 2,
      streaming: 2,
      online_shopping: 2,
      transit: 2,
      hotels: 10, // hotels via Capital One Travel
      other: 2,
    },
    credits: [
      { id: 'vx_travel', label: '$300 Capital One Travel Credit', value: 300, ease: 'easy' },
      { id: 'vx_anniv', label: '10K Anniversary Bonus (~$180)', value: 180, ease: 'easy' },
      { id: 'vx_global', label: '$120 Global Entry / TSA PreCheck', value: 120, ease: 'easy' },
    ],
  },
  {
    id: 'citi_premier',
    name: 'Citi Strata Premier',
    issuer: 'Citi',
    network: 'Mastercard',
    annualFee: 95,
    pointType: 'TYP',
    pointValue: 0.018,
    accent: '#003b70',
    multipliers: {
      dining: 3,
      travel: 3,
      groceries: 3,
      gas: 3,
      streaming: 1,
      online_shopping: 1,
      transit: 1,
      hotels: 10, // via Citi Travel
      other: 1,
    },
    credits: [
      { id: 'citi_hotel', label: '$100 Annual Hotel Credit', value: 100, ease: 'medium' },
    ],
  },
  {
    id: 'bilt',
    name: 'Bilt Mastercard',
    issuer: 'Wells Fargo',
    network: 'Mastercard',
    annualFee: 0,
    pointType: 'Bilt',
    pointValue: 0.0185,
    accent: '#2a2a2a',
    multipliers: {
      dining: 3,
      travel: 2,
      groceries: 1,
      gas: 1,
      streaming: 1,
      online_shopping: 1,
      transit: 1,
      hotels: 2,
      rent: 1, // Bilt's signature category
      other: 1,
    },
    credits: [],
  },
];

// ============ DATA: Spend categories ============
const CATEGORIES = [
  { id: 'dining', label: 'Dining & Restaurants', icon: '🍽' },
  { id: 'groceries', label: 'Groceries', icon: '🛒' },
  { id: 'travel', label: 'Travel (Airfare)', icon: '✈' },
  { id: 'hotels', label: 'Hotels', icon: '🏨' },
  { id: 'gas', label: 'Gas', icon: '⛽' },
  { id: 'transit', label: 'Transit & Rideshare', icon: '🚇' },
  { id: 'streaming', label: 'Streaming', icon: '📺' },
  { id: 'online_shopping', label: 'Online Shopping', icon: '🛍' },
  { id: 'other', label: 'Everything Else', icon: '◇' },
];

const DEFAULT_SPEND = {
  dining: 400,
  groceries: 600,
  travel: 200,
  hotels: 150,
  gas: 150,
  transit: 100,
  streaming: 50,
  online_shopping: 300,
  other: 500,
};

// ============ HELPER: Calculate rewards ============
function calculateRewards(spend, selectedCredits) {
  // For each category, find best card and rewards in dollars
  const breakdown = {};
  let totalAnnual = 0;

  for (const cat of CATEGORIES) {
    const monthlySpend = spend[cat.id] || 0;
    let bestCard = null;
    let bestValue = 0;

    for (const card of CARDS) {
      const mult = card.multipliers[cat.id] ?? card.multipliers.other ?? 1;
      const dollarValue = monthlySpend * mult * card.pointValue * 12;
      if (dollarValue > bestValue) {
        bestValue = dollarValue;
        bestCard = card;
      }
    }

    breakdown[cat.id] = {
      monthlySpend,
      bestCard,
      annualValue: bestValue,
      multiplier: bestCard ? (bestCard.multipliers[cat.id] ?? 1) : 1,
    };
    totalAnnual += bestValue;
  }

  // Per-card totals — gross rewards + credits
  const perCardTotals = {};
  const perCardCredits = {};
  for (const card of CARDS) {
    let cardTotal = 0;
    for (const cat of CATEGORIES) {
      const monthlySpend = spend[cat.id] || 0;
      const mult = card.multipliers[cat.id] ?? card.multipliers.other ?? 1;
      cardTotal += monthlySpend * mult * card.pointValue * 12;
    }
    perCardTotals[card.id] = cardTotal;

    // Sum selected credits for this card
    const cardCredits = (card.credits || []).reduce((sum, c) => {
      return selectedCredits[c.id] ? sum + c.value : sum;
    }, 0);
    perCardCredits[card.id] = cardCredits;
  }

  // Best single card — now factoring credits and fee (true net value)
  const perCardNet = {};
  for (const card of CARDS) {
    perCardNet[card.id] = perCardTotals[card.id] + perCardCredits[card.id] - card.annualFee;
  }
  const bestSingleCardId = Object.keys(perCardNet).reduce((a, b) =>
    perCardNet[a] > perCardNet[b] ? a : b
  );
  const bestSingleCard = CARDS.find((c) => c.id === bestSingleCardId);
  const bestSingleValue = perCardNet[bestSingleCardId];

  return {
    breakdown,
    totalAnnual,
    perCardTotals,
    perCardCredits,
    perCardNet,
    bestSingleCard,
    bestSingleValue,
  };
}

// ============ HELPER: Wallet (multi-card) calculation ============
// For a given subset of cards, compute the optimal per-category split,
// then add credits and subtract annual fees.
function calculateWallet(cardIds, spend, selectedCredits) {
  const cards = cardIds.map((id) => CARDS.find((c) => c.id === id)).filter(Boolean);
  if (cards.length === 0) {
    return { rewards: 0, credits: 0, fees: 0, net: 0, categoryAssignments: {} };
  }

  let rewards = 0;
  const categoryAssignments = {};

  // For each category, pick the best card *within this wallet only*
  for (const cat of CATEGORIES) {
    const monthlySpend = spend[cat.id] || 0;
    let bestCard = null;
    let bestValue = 0;

    for (const card of cards) {
      const mult = card.multipliers[cat.id] ?? card.multipliers.other ?? 1;
      const dollarValue = monthlySpend * mult * card.pointValue * 12;
      if (dollarValue > bestValue) {
        bestValue = dollarValue;
        bestCard = card;
      }
    }

    categoryAssignments[cat.id] = {
      card: bestCard,
      value: bestValue,
      multiplier: bestCard ? bestCard.multipliers[cat.id] ?? 1 : 1,
    };
    rewards += bestValue;
  }

  // Credits and fees from each card in the wallet
  let credits = 0;
  let fees = 0;
  for (const card of cards) {
    fees += card.annualFee;
    for (const credit of card.credits || []) {
      if (selectedCredits[credit.id]) credits += credit.value;
    }
  }

  return {
    cards,
    rewards,
    credits,
    fees,
    net: rewards + credits - fees,
    categoryAssignments,
  };
}

// Generate all combinations of size k from an array
function combinations(arr, k) {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [first, ...rest] = arr;
  const withFirst = combinations(rest, k - 1).map((c) => [first, ...c]);
  const withoutFirst = combinations(rest, k);
  return [...withFirst, ...withoutFirst];
}

// Find best wallet of given size by exhaustive search
function findBestWallet(size, spend, selectedCredits) {
  const allCardIds = CARDS.map((c) => c.id);
  const combos = combinations(allCardIds, size);
  let best = null;
  let bestNet = -Infinity;
  for (const combo of combos) {
    const result = calculateWallet(combo, spend, selectedCredits);
    if (result.net > bestNet) {
      bestNet = result.net;
      best = { cardIds: combo, ...result };
    }
  }
  return best;
}

// Default: pre-select "easy" credits (auto-applied or near-effortless to use)
const DEFAULT_SELECTED_CREDITS = (() => {
  const sel = {};
  for (const card of CARDS) {
    for (const credit of card.credits || []) {
      if (credit.ease === 'easy') sel[credit.id] = true;
    }
  }
  return sel;
})();

// ============ COMPONENT ============
export default function PointsGuru() {
  const [spend, setSpend] = useState(DEFAULT_SPEND);
  const [selectedCredits, setSelectedCredits] = useState(DEFAULT_SELECTED_CREDITS);
  const [view, setView] = useState('leaderboard'); // 'leaderboard' | 'wallet'
  const [walletSize, setWalletSize] = useState(2); // 2 or 3
  const [walletCardIds, setWalletCardIds] = useState(null); // null = use auto recommendation
  const [walletMode, setWalletMode] = useState('auto'); // 'auto' | 'custom'

  const results = useMemo(
    () => calculateRewards(spend, selectedCredits),
    [spend, selectedCredits]
  );

  // Auto-recommended best wallets at size 2 and 3
  const bestWallet2 = useMemo(
    () => findBestWallet(2, spend, selectedCredits),
    [spend, selectedCredits]
  );
  const bestWallet3 = useMemo(
    () => findBestWallet(3, spend, selectedCredits),
    [spend, selectedCredits]
  );

  // Resolve which cards are currently in the wallet view
  const currentWalletCardIds = useMemo(() => {
    if (walletMode === 'custom' && walletCardIds) return walletCardIds;
    return walletSize === 2 ? bestWallet2.cardIds : bestWallet3.cardIds;
  }, [walletMode, walletCardIds, walletSize, bestWallet2, bestWallet3]);

  const currentWallet = useMemo(
    () => calculateWallet(currentWalletCardIds, spend, selectedCredits),
    [currentWalletCardIds, spend, selectedCredits]
  );

  const totalMonthlySpend = Object.values(spend).reduce((a, b) => a + (b || 0), 0);
  const annualSpend = totalMonthlySpend * 12;
  const effectiveReturn = annualSpend > 0 ? (results.totalAnnual / annualSpend) * 100 : 0;

  const handleSpendChange = (catId, value) => {
    const num = parseFloat(value) || 0;
    setSpend((prev) => ({ ...prev, [catId]: Math.max(0, num) }));
  };

  const toggleCredit = (creditId) => {
    setSelectedCredits((prev) => ({ ...prev, [creditId]: !prev[creditId] }));
  };

  const toggleAllCardCredits = (card, value) => {
    setSelectedCredits((prev) => {
      const next = { ...prev };
      for (const c of card.credits || []) next[c.id] = value;
      return next;
    });
  };

  // Wallet handlers
  const toggleWalletCard = (cardId) => {
    // Switch to custom mode and toggle the card in/out of the wallet
    const baseIds = walletMode === 'custom' && walletCardIds
      ? walletCardIds
      : (walletSize === 2 ? bestWallet2.cardIds : bestWallet3.cardIds);
    let nextIds;
    if (baseIds.includes(cardId)) {
      nextIds = baseIds.filter((id) => id !== cardId);
    } else {
      nextIds = [...baseIds, cardId];
    }
    setWalletMode('custom');
    setWalletCardIds(nextIds);
    // Auto-update walletSize to match
    if (nextIds.length >= 1 && nextIds.length <= 7) {
      setWalletSize(nextIds.length);
    }
  };

  const resetWalletToAuto = () => {
    setWalletMode('auto');
    setWalletCardIds(null);
  };

  return (
    <div style={styles.root}>
      <style>{globalCSS}</style>

      <div style={styles.bgGradient} />
      <div style={styles.bgGrain} />

      <div style={styles.container}>
        {/* === HEADER === */}
        <header style={styles.header}>
          <div style={styles.brandRow}>
            <div style={styles.brandMark}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 2 L22 8 V16 L12 22 L2 16 V8 Z" stroke="currentColor" strokeWidth="1.2" fill="none" />
                <path d="M12 7 L17 10 V14 L12 17 L7 14 V10 Z" stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.6" />
              </svg>
            </div>
            <div>
              <div style={styles.brandName}>POINTS GURU</div>
              <div style={styles.brandTag}>Rewards Optimization</div>
            </div>
          </div>
          <div style={styles.brandSubtle}>v2.0 · 7 cards · wallet mode</div>
        </header>

        {/* === HERO STATS === */}
        <section style={styles.heroSection}>
          <div style={styles.heroLeft}>
            <div style={styles.heroLabel}>Estimated Annual Rewards</div>
            <div style={styles.heroValue}>
              <span style={styles.heroDollar}>$</span>
              {results.totalAnnual.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </div>
            <div style={styles.heroSubtext}>
              Optimal card per category · {effectiveReturn.toFixed(2)}% effective return
            </div>
          </div>
          <div style={styles.heroDivider} />
          <div style={styles.heroRight}>
            <div style={styles.heroSmallLabel}>Best single card · net of fees & credits</div>
            <div style={styles.heroSmallCard}>
              <div style={{ ...styles.cardChip, background: results.bestSingleCard.accent }} />
              <div>
                <div style={styles.heroCardName}>{results.bestSingleCard.name}</div>
                <div style={styles.heroCardValue}>
                  {results.bestSingleValue >= 0 ? '+' : ''}
                  ${results.bestSingleValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}/yr
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* === LAYOUT: SPEND INPUT + RECOMMENDATIONS === */}
        <div style={styles.mainGrid}>
          {/* LEFT: Spend Inputs */}
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <span style={styles.panelLabel}>01</span>
              <span style={styles.panelTitle}>Monthly Spend</span>
            </div>
            <div style={styles.inputList}>
              {CATEGORIES.map((cat) => (
                <div key={cat.id} style={styles.inputRow}>
                  <label style={styles.inputLabel}>
                    <span style={styles.inputIcon}>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </label>
                  <div style={styles.inputWrap}>
                    <span style={styles.inputDollar}>$</span>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      value={spend[cat.id] || ''}
                      onChange={(e) => handleSpendChange(cat.id, e.target.value)}
                      style={styles.input}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div style={styles.totalRow}>
              <span style={styles.totalLabel}>Total Monthly</span>
              <span style={styles.totalValue}>${totalMonthlySpend.toLocaleString()}</span>
            </div>
          </section>

          {/* RIGHT: Per-Category Recommendations */}
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <span style={styles.panelLabel}>02</span>
              <span style={styles.panelTitle}>Best Card by Category</span>
            </div>
            <div style={styles.recList}>
              {CATEGORIES.map((cat) => {
                const rec = results.breakdown[cat.id];
                if (!rec.bestCard || rec.monthlySpend === 0) {
                  return (
                    <div key={cat.id} style={{ ...styles.recRow, opacity: 0.35 }}>
                      <div style={styles.recCat}>
                        <span style={styles.inputIcon}>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </div>
                      <div style={styles.recRight}>
                        <span style={styles.recCard}>—</span>
                        <span style={styles.recValue}>$0</span>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={cat.id} style={styles.recRow}>
                    <div style={styles.recCat}>
                      <span style={styles.inputIcon}>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </div>
                    <div style={styles.recRight}>
                      <div style={styles.recCardWrap}>
                        <div
                          style={{ ...styles.recDot, background: rec.bestCard.accent }}
                        />
                        <span style={styles.recCard}>{rec.bestCard.name}</span>
                        <span style={styles.recMult}>{rec.multiplier}x</span>
                      </div>
                      <span style={styles.recValue}>
                        ${rec.annualValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}/yr
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* === CREDITS PANEL === */}
        <section style={styles.creditsSection}>
          <div style={styles.panelHeader}>
            <span style={styles.panelLabel}>03</span>
            <span style={styles.panelTitle}>Credits You'd Actually Use</span>
            <span style={styles.panelHint}>
              Toggle credits you'll realistically redeem · Easy = auto / near-effortless
            </span>
          </div>
          <div style={styles.creditsGrid}>
            {CARDS.filter((card) => card.credits && card.credits.length > 0).map((card) => {
              const allOn = card.credits.every((c) => selectedCredits[c.id]);
              const totalSelected = card.credits.reduce(
                (s, c) => s + (selectedCredits[c.id] ? c.value : 0),
                0
              );
              const totalAvailable = card.credits.reduce((s, c) => s + c.value, 0);
              return (
                <div key={card.id} style={styles.creditCardBlock}>
                  <div style={styles.creditCardHeader}>
                    <div style={styles.creditCardHeaderLeft}>
                      <div style={{ ...styles.cardChip, ...styles.creditChipSm, background: card.accent }} />
                      <div>
                        <div style={styles.creditCardName}>{card.name}</div>
                        <div style={styles.creditCardSub}>
                          ${totalSelected} of ${totalAvailable} selected
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAllCardCredits(card, !allOn)}
                      style={styles.creditToggleAll}
                    >
                      {allOn ? 'None' : 'All'}
                    </button>
                  </div>
                  <div style={styles.creditList}>
                    {card.credits.map((credit) => {
                      const isOn = !!selectedCredits[credit.id];
                      return (
                        <label key={credit.id} style={styles.creditRow}>
                          <input
                            type="checkbox"
                            checked={isOn}
                            onChange={() => toggleCredit(credit.id)}
                            style={styles.creditCheck}
                          />
                          <span style={{ ...styles.creditLabel, opacity: isOn ? 1 : 0.55 }}>
                            {credit.label}
                          </span>
                          <span style={{ ...styles.creditEase, ...styles[`ease_${credit.ease}`] }}>
                            {credit.ease}
                          </span>
                          <span style={{ ...styles.creditValue, opacity: isOn ? 1 : 0.4 }}>
                            ${credit.value}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* === STRATEGY: LEADERBOARD or WALLET === */}
        <section style={styles.leaderboard}>
          <div style={styles.tabHeader}>
            <div style={styles.tabHeaderLeft}>
              <span style={styles.panelLabel}>04</span>
              <span style={styles.panelTitle}>
                {view === 'leaderboard' ? 'Single-Card Rankings' : 'Wallet Strategy'}
              </span>
            </div>
            <div style={styles.tabSwitcher}>
              <button
                type="button"
                onClick={() => setView('leaderboard')}
                style={{
                  ...styles.tabButton,
                  ...(view === 'leaderboard' ? styles.tabButtonActive : {}),
                }}
              >
                One Card
              </button>
              <button
                type="button"
                onClick={() => setView('wallet')}
                style={{
                  ...styles.tabButton,
                  ...(view === 'wallet' ? styles.tabButtonActive : {}),
                }}
              >
                Wallet
              </button>
            </div>
          </div>

          {view === 'leaderboard' && (
            <>
              <div style={styles.tabSubhead}>Net of fees & selected credits</div>
              <div style={styles.cardGrid}>
                {[...CARDS]
                  .sort((a, b) => results.perCardNet[b.id] - results.perCardNet[a.id])
                  .map((card, idx) => {
                    const total = results.perCardTotals[card.id];
                    const credits = results.perCardCredits[card.id];
                    const netOfFee = results.perCardNet[card.id];
                    const isTop = idx === 0;
                    return (
                      <div
                        key={card.id}
                        style={{
                          ...styles.cardItem,
                          ...(isTop ? styles.cardItemTop : {}),
                        }}
                      >
                        <div style={{ ...styles.cardStripe, background: card.accent }} />
                        <div style={styles.cardItemBody}>
                          <div style={styles.cardItemRank}>#{idx + 1}</div>
                          <div style={styles.cardItemName}>{card.name}</div>
                          <div style={styles.cardItemIssuer}>{card.issuer} · {card.network}</div>
                          <div style={styles.cardItemDivider} />
                          <div style={styles.cardItemRow}>
                            <span style={styles.cardItemLabel}>Rewards</span>
                            <span style={styles.cardItemValue}>
                              +${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                            </span>
                          </div>
                          <div style={styles.cardItemRow}>
                            <span style={styles.cardItemLabel}>Credits</span>
                            <span style={{ ...styles.cardItemValue, color: credits > 0 ? '#d4af6a' : '#5a5650' }}>
                              {credits > 0 ? `+$${credits.toLocaleString()}` : '$0'}
                            </span>
                          </div>
                          <div style={styles.cardItemRow}>
                            <span style={styles.cardItemLabel}>Annual fee</span>
                            <span style={styles.cardItemValue}>
                              {card.annualFee === 0 ? '$0' : `−$${card.annualFee}`}
                            </span>
                          </div>
                          <div style={{ ...styles.cardItemRow, ...styles.cardItemNet }}>
                            <span style={styles.cardItemLabel}>Net value</span>
                            <span style={{
                              ...styles.cardItemValue,
                              color: netOfFee >= 0 ? '#d4af6a' : '#a85555',
                              fontWeight: 600,
                            }}>
                              {netOfFee >= 0 ? '+' : ''}${netOfFee.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </>
          )}

          {view === 'wallet' && (
            <>
              {/* Wallet size selector + mode indicator */}
              <div style={styles.walletControls}>
                <div style={styles.walletSizeGroup}>
                  <span style={styles.walletControlLabel}>Wallet size</span>
                  <div style={styles.walletSizeButtons}>
                    {[2, 3].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setWalletSize(size);
                          setWalletMode('auto');
                          setWalletCardIds(null);
                        }}
                        style={{
                          ...styles.walletSizeBtn,
                          ...(walletSize === size && walletMode === 'auto' ? styles.walletSizeBtnActive : {}),
                        }}
                      >
                        {size} cards
                      </button>
                    ))}
                  </div>
                </div>
                <div style={styles.walletModeIndicator}>
                  {walletMode === 'auto' ? (
                    <span style={styles.walletModeAuto}>● AUTO-RECOMMENDED</span>
                  ) : (
                    <button
                      type="button"
                      onClick={resetWalletToAuto}
                      style={styles.walletResetBtn}
                    >
                      ↺ Reset to recommended
                    </button>
                  )}
                </div>
              </div>

              {/* Wallet hero summary */}
              <div style={styles.walletSummary}>
                <div style={styles.walletSummaryLeft}>
                  <div style={styles.walletSummaryLabel}>
                    {walletMode === 'auto' ? 'Best ' + currentWalletCardIds.length + '-card combination' : 'Your custom wallet'}
                  </div>
                  <div style={styles.walletSummaryValue}>
                    {currentWallet.net >= 0 ? '+' : ''}
                    ${currentWallet.net.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    <span style={styles.walletSummaryYr}>/yr net</span>
                  </div>
                  <div style={styles.walletSummaryBreakdown}>
                    +${currentWallet.rewards.toLocaleString('en-US', { maximumFractionDigits: 0 })} rewards
                    <span style={styles.walletDot}> · </span>
                    +${currentWallet.credits.toLocaleString()} credits
                    <span style={styles.walletDot}> · </span>
                    −${currentWallet.fees.toLocaleString()} fees
                  </div>
                </div>
                <div style={styles.walletVsSingle}>
                  <div style={styles.walletVsLabel}>vs. best single card</div>
                  <div style={styles.walletVsValue}>
                    {currentWallet.net - results.bestSingleValue >= 0 ? '+' : ''}
                    ${(currentWallet.net - results.bestSingleValue).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </div>
                </div>
              </div>

              {/* Card picker grid — toggleable */}
              <div style={styles.walletPickerLabel}>
                Tap cards to add or remove from your wallet
              </div>
              <div style={styles.walletPickerGrid}>
                {CARDS.map((card) => {
                  const inWallet = currentWalletCardIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => toggleWalletCard(card.id)}
                      style={{
                        ...styles.walletPickerCard,
                        ...(inWallet ? styles.walletPickerCardActive : {}),
                      }}
                    >
                      <div style={{ ...styles.walletPickerStripe, background: card.accent }} />
                      <div style={styles.walletPickerBody}>
                        <div style={styles.walletPickerName}>{card.name}</div>
                        <div style={styles.walletPickerIssuer}>{card.issuer}</div>
                        {inWallet && <div style={styles.walletPickerCheck}>✓</div>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Per-category assignment in this wallet */}
              {currentWalletCardIds.length > 0 && (
                <div style={styles.walletAssignments}>
                  <div style={styles.walletAssignmentsHeader}>
                    Category Strategy
                  </div>
                  <div style={styles.walletAssignmentsList}>
                    {CATEGORIES.map((cat) => {
                      const assign = currentWallet.categoryAssignments[cat.id];
                      if (!assign.card || (spend[cat.id] || 0) === 0) {
                        return (
                          <div key={cat.id} style={{ ...styles.walletAssignRow, opacity: 0.35 }}>
                            <div style={styles.walletAssignCat}>
                              <span style={styles.inputIcon}>{cat.icon}</span>
                              <span>{cat.label}</span>
                            </div>
                            <div style={styles.walletAssignRight}>
                              <span style={styles.walletAssignCard}>—</span>
                              <span style={styles.walletAssignVal}>$0</span>
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div key={cat.id} style={styles.walletAssignRow}>
                          <div style={styles.walletAssignCat}>
                            <span style={styles.inputIcon}>{cat.icon}</span>
                            <span>{cat.label}</span>
                          </div>
                          <div style={styles.walletAssignRight}>
                            <div style={styles.walletAssignCardWrap}>
                              <div style={{ ...styles.recDot, background: assign.card.accent }} />
                              <span style={styles.walletAssignCard}>{assign.card.name}</span>
                              <span style={styles.recMult}>{assign.multiplier}x</span>
                            </div>
                            <span style={styles.walletAssignVal}>
                              ${assign.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}/yr
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* === FOOTER === */}
        <footer style={styles.footer}>
          <span>Built for educational purposes. Reward rates approximate; verify with issuer.</span>
          <span style={styles.footerDot}>·</span>
          <span>Point valuations based on TPG / WSJ averages.</span>
        </footer>
      </div>
    </div>
  );
}

// ============ STYLES ============
const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=JetBrains+Mono:wght@300;400;500&family=Inter:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; }

  input[type="number"]::-webkit-outer-spin-button,
  input[type="number"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type="number"] { -moz-appearance: textfield; }

  input:focus {
    outline: none;
    border-color: rgba(212, 175, 106, 0.6) !important;
    background: rgba(212, 175, 106, 0.04) !important;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
`;

const styles = {
  root: {
    minHeight: '100vh',
    background: '#0a0a0c',
    color: '#e8e6e1',
    fontFamily: "'Inter', -apple-system, sans-serif",
    position: 'relative',
    overflow: 'hidden',
  },
  bgGradient: {
    position: 'fixed',
    inset: 0,
    background:
      'radial-gradient(ellipse 800px 600px at 20% 0%, rgba(212, 175, 106, 0.06), transparent), radial-gradient(ellipse 600px 400px at 100% 100%, rgba(122, 60, 65, 0.05), transparent)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  bgGrain: {
    position: 'fixed',
    inset: 0,
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
    opacity: 0.03,
    pointerEvents: 'none',
    zIndex: 1,
    mixBlendMode: 'overlay',
  },
  container: {
    maxWidth: 1240,
    margin: '0 auto',
    padding: '40px 32px 60px',
    position: 'relative',
    zIndex: 2,
    animation: 'fadeUp 0.8s ease-out',
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 32,
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
  },
  brandRow: { display: 'flex', alignItems: 'center', gap: 14 },
  brandMark: {
    color: '#d4af6a',
    width: 36,
    height: 36,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(212, 175, 106, 0.25)',
    borderRadius: 6,
  },
  brandName: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 22,
    fontWeight: 500,
    letterSpacing: '0.18em',
    color: '#e8e6e1',
    lineHeight: 1,
  },
  brandTag: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#6e6a62',
    marginTop: 4,
  },
  brandSubtle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.15em',
    color: '#5a5650',
  },

  heroSection: {
    margin: '48px 0 56px',
    padding: '40px 0',
    display: 'grid',
    gridTemplateColumns: '1.4fr auto 1fr',
    gap: 40,
    alignItems: 'center',
  },
  heroLeft: { display: 'flex', flexDirection: 'column', gap: 8 },
  heroLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.25em',
    textTransform: 'uppercase',
    color: '#8a8378',
  },
  heroValue: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 96,
    fontWeight: 300,
    lineHeight: 0.95,
    color: '#f5f1e8',
    letterSpacing: '-0.02em',
    background: 'linear-gradient(180deg, #f5f1e8 0%, #d4af6a 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  heroDollar: {
    fontSize: 56,
    verticalAlign: 'super',
    color: '#d4af6a',
    WebkitTextFillColor: '#d4af6a',
    marginRight: 4,
  },
  heroSubtext: {
    fontSize: 13,
    color: '#8a8378',
    marginTop: 4,
  },
  heroDivider: {
    width: 1,
    height: 80,
    background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.1), transparent)',
  },
  heroRight: { display: 'flex', flexDirection: 'column', gap: 12 },
  heroSmallLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#8a8378',
  },
  heroSmallCard: { display: 'flex', alignItems: 'center', gap: 14 },
  cardChip: {
    width: 36,
    height: 28,
    borderRadius: 4,
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), 0 4px 12px rgba(0,0,0,0.3)',
  },
  heroCardName: {
    fontSize: 15,
    fontWeight: 500,
    color: '#e8e6e1',
  },
  heroCardValue: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 12,
    color: '#d4af6a',
    marginTop: 2,
  },

  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.1fr',
    gap: 24,
    marginBottom: 32,
  },
  panel: {
    background: 'rgba(20, 20, 22, 0.6)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 28,
    backdropFilter: 'blur(10px)',
  },
  panelHeader: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 12,
    marginBottom: 24,
    paddingBottom: 16,
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  panelLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    color: '#d4af6a',
  },
  panelTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 22,
    fontWeight: 400,
    color: '#f5f1e8',
    letterSpacing: '0.01em',
  },
  panelHint: {
    marginLeft: 'auto',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: '#5a5650',
    letterSpacing: '0.1em',
  },

  inputList: { display: 'flex', flexDirection: 'column', gap: 10 },
  inputRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 130px',
    alignItems: 'center',
    gap: 16,
  },
  inputLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    fontSize: 14,
    color: '#c4c0b8',
  },
  inputIcon: {
    fontSize: 14,
    width: 20,
    display: 'inline-block',
    textAlign: 'center',
    opacity: 0.7,
  },
  inputWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputDollar: {
    position: 'absolute',
    left: 12,
    color: '#6e6a62',
    fontSize: 13,
    fontFamily: "'JetBrains Mono', monospace",
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: 6,
    padding: '10px 12px 10px 26px',
    color: '#f5f1e8',
    fontSize: 14,
    fontFamily: "'JetBrains Mono', monospace",
    transition: 'all 0.2s ease',
    textAlign: 'right',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    paddingTop: 20,
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
  },
  totalLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#8a8378',
  },
  totalValue: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 24,
    color: '#d4af6a',
    fontWeight: 500,
  },

  recList: { display: 'flex', flexDirection: 'column', gap: 14 },
  recRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    alignItems: 'center',
    gap: 16,
    paddingBottom: 14,
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
  },
  recCat: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    fontSize: 13,
    color: '#c4c0b8',
  },
  recRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 4,
  },
  recCardWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  recDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    boxShadow: '0 0 8px currentColor',
  },
  recCard: {
    fontSize: 12,
    color: '#e8e6e1',
    fontWeight: 500,
  },
  recMult: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: '#d4af6a',
    background: 'rgba(212, 175, 106, 0.1)',
    padding: '2px 6px',
    borderRadius: 3,
    border: '1px solid rgba(212, 175, 106, 0.2)',
  },
  recValue: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    color: '#8a8378',
  },

  leaderboard: {
    background: 'rgba(20, 20, 22, 0.6)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 28,
    backdropFilter: 'blur(10px)',
  },

  // Tab header (replaces panelHeader for the strategy section)
  tabHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 16,
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  tabHeaderLeft: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 12,
  },
  tabSwitcher: {
    display: 'flex',
    gap: 4,
    padding: 3,
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 6,
  },
  tabButton: {
    background: 'transparent',
    border: 'none',
    color: '#8a8378',
    padding: '6px 14px',
    fontSize: 11,
    fontFamily: "'JetBrains Mono', monospace",
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    borderRadius: 4,
    transition: 'all 0.2s ease',
  },
  tabButtonActive: {
    background: 'rgba(212, 175, 106, 0.12)',
    color: '#d4af6a',
    boxShadow: 'inset 0 0 0 1px rgba(212, 175, 106, 0.2)',
  },
  tabSubhead: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: '#5a5650',
    letterSpacing: '0.1em',
    marginBottom: 20,
  },

  // Wallet controls
  walletControls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 12,
  },
  walletSizeGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  walletControlLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#8a8378',
  },
  walletSizeButtons: {
    display: 'flex',
    gap: 4,
  },
  walletSizeBtn: {
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    color: '#c4c0b8',
    padding: '6px 12px',
    fontSize: 12,
    cursor: 'pointer',
    borderRadius: 4,
    transition: 'all 0.2s ease',
    fontFamily: "'Inter', sans-serif",
  },
  walletSizeBtnActive: {
    background: 'rgba(212, 175, 106, 0.12)',
    color: '#d4af6a',
    borderColor: 'rgba(212, 175, 106, 0.3)',
  },
  walletModeIndicator: {
    display: 'flex',
    alignItems: 'center',
  },
  walletModeAuto: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    color: '#7ab28a',
  },
  walletResetBtn: {
    background: 'transparent',
    border: '1px solid rgba(212, 175, 106, 0.3)',
    color: '#d4af6a',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.1em',
    padding: '5px 12px',
    borderRadius: 4,
    cursor: 'pointer',
  },

  // Wallet hero summary
  walletSummary: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: '24px 0',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 20,
  },
  walletSummaryLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  walletSummaryLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#8a8378',
  },
  walletSummaryValue: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 56,
    fontWeight: 300,
    lineHeight: 1,
    background: 'linear-gradient(180deg, #f5f1e8 0%, #d4af6a 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  walletSummaryYr: {
    fontSize: 18,
    color: '#8a8378',
    WebkitTextFillColor: '#8a8378',
    marginLeft: 8,
  },
  walletSummaryBreakdown: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    color: '#8a8378',
    marginTop: 4,
  },
  walletDot: {
    color: '#3a3630',
  },
  walletVsSingle: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 4,
  },
  walletVsLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#8a8378',
  },
  walletVsValue: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 28,
    color: '#d4af6a',
    fontWeight: 500,
  },

  // Wallet picker grid
  walletPickerLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#8a8378',
    marginBottom: 12,
  },
  walletPickerGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: 10,
    marginBottom: 28,
  },
  walletPickerCard: {
    position: 'relative',
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 6,
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    padding: 0,
    textAlign: 'left',
    color: 'inherit',
    fontFamily: 'inherit',
  },
  walletPickerCardActive: {
    border: '1px solid rgba(212, 175, 106, 0.5)',
    background: 'linear-gradient(135deg, rgba(212, 175, 106, 0.08), rgba(0,0,0,0.3))',
    boxShadow: '0 0 20px rgba(212, 175, 106, 0.08)',
  },
  walletPickerStripe: {
    height: 2,
    width: '100%',
  },
  walletPickerBody: {
    padding: '12px 14px',
    position: 'relative',
  },
  walletPickerName: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 14,
    color: '#f5f1e8',
    fontWeight: 500,
    lineHeight: 1.2,
    marginBottom: 2,
    paddingRight: 16,
  },
  walletPickerIssuer: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 9,
    color: '#6e6a62',
    letterSpacing: '0.05em',
  },
  walletPickerCheck: {
    position: 'absolute',
    top: 10,
    right: 10,
    color: '#d4af6a',
    fontSize: 14,
    fontWeight: 600,
  },

  // Wallet category assignments
  walletAssignments: {
    background: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 8,
    padding: 20,
    border: '1px solid rgba(255, 255, 255, 0.04)',
  },
  walletAssignmentsHeader: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#8a8378',
    marginBottom: 16,
  },
  walletAssignmentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  walletAssignRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    alignItems: 'center',
    gap: 16,
    paddingBottom: 12,
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
  },
  walletAssignCat: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    fontSize: 13,
    color: '#c4c0b8',
  },
  walletAssignRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 4,
  },
  walletAssignCardWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  walletAssignCard: {
    fontSize: 12,
    color: '#e8e6e1',
    fontWeight: 500,
  },
  walletAssignVal: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    color: '#8a8378',
  },

  creditsSection: {
    background: 'rgba(20, 20, 22, 0.6)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 28,
    backdropFilter: 'blur(10px)',
    marginBottom: 32,
  },
  creditsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    gap: 18,
  },
  creditCardBlock: {
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 16,
  },
  creditCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  creditCardHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  creditChipSm: {
    width: 28,
    height: 22,
  },
  creditCardName: {
    fontWeight: 500,
    color: '#e8e6e1',
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 16,
  },
  creditCardSub: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: '#8a8378',
    letterSpacing: '0.05em',
    marginTop: 2,
  },
  creditToggleAll: {
    background: 'transparent',
    border: '1px solid rgba(212, 175, 106, 0.3)',
    color: '#d4af6a',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    padding: '4px 10px',
    borderRadius: 4,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  creditList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  creditRow: {
    display: 'grid',
    gridTemplateColumns: '16px 1fr auto auto',
    alignItems: 'center',
    gap: 10,
    padding: '4px 0',
    cursor: 'pointer',
    fontSize: 12,
  },
  creditCheck: {
    accentColor: '#d4af6a',
    cursor: 'pointer',
    width: 14,
    height: 14,
  },
  creditLabel: {
    color: '#c4c0b8',
    fontSize: 12,
    transition: 'opacity 0.15s ease',
  },
  creditEase: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 9,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    padding: '2px 6px',
    borderRadius: 3,
  },
  ease_easy: {
    color: '#7ab28a',
    background: 'rgba(122, 178, 138, 0.1)',
    border: '1px solid rgba(122, 178, 138, 0.2)',
  },
  ease_medium: {
    color: '#d4af6a',
    background: 'rgba(212, 175, 106, 0.1)',
    border: '1px solid rgba(212, 175, 106, 0.2)',
  },
  ease_hard: {
    color: '#a85555',
    background: 'rgba(168, 85, 85, 0.1)',
    border: '1px solid rgba(168, 85, 85, 0.2)',
  },
  creditValue: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    color: '#d4af6a',
    minWidth: 40,
    textAlign: 'right',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 14,
  },
  cardItem: {
    position: 'relative',
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    overflow: 'hidden',
    transition: 'all 0.3s ease',
  },
  cardItemTop: {
    border: '1px solid rgba(212, 175, 106, 0.3)',
    background: 'linear-gradient(135deg, rgba(212, 175, 106, 0.04), rgba(0,0,0,0.3))',
    boxShadow: '0 0 30px rgba(212, 175, 106, 0.06)',
  },
  cardStripe: {
    height: 3,
    width: '100%',
    boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.1)',
  },
  cardItemBody: { padding: '18px 18px 16px' },
  cardItemRank: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: '#6e6a62',
    letterSpacing: '0.2em',
    marginBottom: 10,
  },
  cardItemName: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 18,
    fontWeight: 500,
    color: '#f5f1e8',
    lineHeight: 1.2,
    marginBottom: 4,
  },
  cardItemIssuer: {
    fontSize: 11,
    color: '#6e6a62',
    fontFamily: "'JetBrains Mono', monospace",
    letterSpacing: '0.05em',
  },
  cardItemDivider: {
    height: 1,
    background: 'rgba(255,255,255,0.05)',
    margin: '14px 0',
  },
  cardItemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 6,
  },
  cardItemLabel: { color: '#8a8378' },
  cardItemValue: {
    color: '#e8e6e1',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 12,
  },
  cardItemNet: {
    marginTop: 8,
    paddingTop: 10,
    borderTop: '1px solid rgba(255,255,255,0.05)',
    marginBottom: 0,
  },

  footer: {
    marginTop: 60,
    paddingTop: 24,
    borderTop: '1px solid rgba(255, 255, 255, 0.04)',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: '#5a5650',
    letterSpacing: '0.05em',
    display: 'flex',
    gap: 12,
    flexWrap: 'wrap',
  },
  footerDot: { color: '#3a3630' },
};
