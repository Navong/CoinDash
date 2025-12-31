# useStore.ts Fill-In Guide

This guide helps you fill in the skeleton code. **Try to implement each section yourself first**, then check the hints below if you get stuck.

---

## 🎯 Sections to Fill In (In Order)

### 1. Clerk Sync Setup (Module-level variables)
**Location:** Top of file, after imports

**What you need:**
```typescript
let clerkSyncEnabled = false;
let syncFunctions: {
  saveWatchlist?: (watchlist: string[]) => Promise<boolean>;
  savePortfolio?: (portfolio: PortfolioItem[]) => Promise<boolean>;
} = {};
```

**Why:** These module-level variables allow the store to sync with Clerk when enabled.

---

### 2. Initial State
**Location:** Inside the store creation, at the top of the returned object

**What you need:**
```typescript
theme: 'dark',
watchlist: [],
currentView: ViewState.DASHBOARD,
selectedCoinId: null,
portfolio: [],
livePrices: {},
```

**Why:** These are the default values when the app first loads.

---

### 3. toggleTheme
**What it does:** Switches between light and dark mode

**Implementation:**
```typescript
toggleTheme: () => {
  const currentTheme = get().theme;
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  set({ theme: newTheme });
  
  // Update DOM for Tailwind dark mode
  if (newTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
},
```

**Key concepts:**
- `get()` - Gets current state
- `set()` - Updates state
- DOM manipulation needed for Tailwind dark mode

---

### 4. addToWatchlist
**What it does:** Adds a coin ID to the user's watchlist

**Implementation:**
```typescript
addToWatchlist: (id) => {
  const currentWatchlist = get().watchlist;
  // Optional: prevent duplicates
  if (currentWatchlist.includes(id)) {
    return; // Already in watchlist
  }
  
  const newWatchlist = [...currentWatchlist, id];
  set({ watchlist: newWatchlist });
  
  // Sync with Clerk if enabled
  if (clerkSyncEnabled && syncFunctions.saveWatchlist) {
    syncFunctions.saveWatchlist(newWatchlist).catch(console.error);
  }
},
```

**Key concepts:**
- Spread operator `[...array, newItem]` creates new array (immutability)
- Clerk sync happens asynchronously, so we use `.catch()` to handle errors

---

### 5. removeFromWatchlist
**What it does:** Removes a coin ID from the watchlist

**Implementation:**
```typescript
removeFromWatchlist: (id) => {
  const currentWatchlist = get().watchlist;
  const newWatchlist = currentWatchlist.filter((w) => w !== id);
  set({ watchlist: newWatchlist });
  
  // Sync with Clerk if enabled
  if (clerkSyncEnabled && syncFunctions.saveWatchlist) {
    syncFunctions.saveWatchlist(newWatchlist).catch(console.error);
  }
},
```

**Key concepts:**
- `filter()` creates new array with items that don't match
- Same Clerk sync pattern as addToWatchlist

---

### 6. setView
**What it does:** Changes the current view (Dashboard, Watchlist, etc.)

**Implementation:**
```typescript
setView: (view) => {
  set({ currentView: view });
},
```

**Why it's simple:** Just updates one state property.

---

### 7. selectCoin
**What it does:** Selects a coin and navigates to its details page

**Implementation:**
```typescript
selectCoin: (id) => {
  set({
    selectedCoinId: id,
    currentView: ViewState.DETAILS
  });
},
```

**Key concepts:**
- Can update multiple state properties in one `set()` call
- Sets both the selected coin AND changes view to DETAILS

---

### 8. addToPortfolio ⭐ (MOST IMPORTANT)
**What it does:** Adds or updates a portfolio item with weighted average price calculation

**This is the most complex function - it proves you understand business logic!**

**Implementation:**
```typescript
addToPortfolio: (newItem) => {
  const state = get();
  const existingIndex = state.portfolio.findIndex(p => p.coinId === newItem.coinId);
  let newPortfolio: PortfolioItem[];

  if (existingIndex >= 0) {
    // Coin already in portfolio - calculate weighted average
    const existing = state.portfolio[existingIndex];
    
    // Weighted average formula:
    // totalValue = (oldAmount * oldPrice) + (newAmount * newPrice)
    // newAmount = oldAmount + newAmount
    // newAvgPrice = totalValue / newAmount
    const totalValue = (existing.amount * existing.avgBuyPrice) + (newItem.amount * newItem.avgBuyPrice);
    const newAmount = existing.amount + newItem.amount;
    const newAvgPrice = totalValue / newAmount;

    // Create new array and update the item
    newPortfolio = [...state.portfolio];
    newPortfolio[existingIndex] = {
      ...existing,
      amount: newAmount,
      avgBuyPrice: newAvgPrice
    };
  } else {
    // New coin - add to portfolio with unique ID
    newPortfolio = [...state.portfolio, {
      ...newItem,
      id: crypto.randomUUID()
    }];
  }

  set({ portfolio: newPortfolio });
  
  // Sync with Clerk if enabled
  if (clerkSyncEnabled && syncFunctions.savePortfolio) {
    syncFunctions.savePortfolio(newPortfolio).catch(console.error);
  }
},
```

**Key concepts:**
- **Weighted average:** When you buy more of the same coin at different prices, you need to calculate the new average price
- **Example:** 
  - First buy: 1 BTC at $30,000 → avgBuyPrice = $30,000
  - Second buy: 1 BTC at $40,000 → avgBuyPrice = ($30,000 + $40,000) / 2 = $35,000
- `findIndex()` - Finds position of item in array
- `crypto.randomUUID()` - Generates unique ID for new items
- Immutability: Always create new arrays, never mutate existing ones

---

### 9. removeFromPortfolio
**What it does:** Removes a coin from the portfolio

**Implementation:**
```typescript
removeFromPortfolio: (coinId) => {
  const currentPortfolio = get().portfolio;
  const newPortfolio = currentPortfolio.filter(p => p.coinId !== coinId);
  set({ portfolio: newPortfolio });
  
  // Sync with Clerk if enabled
  if (clerkSyncEnabled && syncFunctions.savePortfolio) {
    syncFunctions.savePortfolio(newPortfolio).catch(console.error);
  }
},
```

**Key concepts:**
- Same pattern as `removeFromWatchlist`
- Filters out items matching the coinId

---

### 10. updateLivePrices
**What it does:** Updates live prices from Binance WebSocket

**Implementation:**
```typescript
updateLivePrices: (newPrices) => {
  set((state) => ({
    livePrices: { ...state.livePrices, ...newPrices }
  }));
},
```

**Key concepts:**
- Uses function form of `set()` to access current state
- Spread operator merges new prices into existing ones
- New prices override old ones for the same keys

---

### 11. _setWatchlist (Internal)
**What it does:** Sets watchlist directly (used when loading from Clerk)

**Implementation:**
```typescript
_setWatchlist: (watchlist) => {
  set({ watchlist });
},
```

**Why:** This is called by `useClerkDataSync` hook to load data from Clerk on app start.

---

### 12. _setPortfolio (Internal)
**What it does:** Sets portfolio directly (used when loading from Clerk)

**Implementation:**
```typescript
_setPortfolio: (portfolio) => {
  set({ portfolio });
},
```

**Why:** Same as `_setWatchlist` - used for initial data load from Clerk.

---

### 13. _enableClerkSync (Internal)
**What it does:** Enables Clerk sync and stores the sync functions

**Implementation:**
```typescript
_enableClerkSync: (functions) => {
  clerkSyncEnabled = true;
  syncFunctions = functions;
},
```

**Why:** Called by `useClerkDataSync` hook when user signs in.

---

### 14. _disableClerkSync (Internal)
**What it does:** Disables Clerk sync

**Implementation:**
```typescript
_disableClerkSync: () => {
  clerkSyncEnabled = false;
  syncFunctions = {};
},
```

**Why:** Called by `useClerkDataSync` hook when user signs out.

---

## 🧪 Testing Your Implementation

After filling in the code:

1. **Run the app:** `npm run dev` or `pnpm dev`
2. **Test each action:**
   - Toggle theme (should switch dark/light mode)
   - Add coin to watchlist (should appear in watchlist)
   - Remove coin from watchlist
   - Add coin to portfolio (should appear)
   - Add same coin again with different price (should calculate weighted average)
   - Remove coin from portfolio
   - Navigate to coin details (should work)

3. **Check console:** Should see no errors

4. **Test Clerk sync:** Sign in/out and verify watchlist/portfolio persists

---

## 💡 Key Concepts to Understand

### Immutability
Always create new arrays/objects, never mutate:
```typescript
// ✅ GOOD
const newArray = [...oldArray, newItem];

// ❌ BAD
oldArray.push(newItem);
```

### Zustand Patterns
- `get()` - Read current state
- `set({ property: value })` - Update state
- `set((state) => ({ ... }))` - Update based on current state

### Weighted Average
When combining two purchases:
```
totalValue = (amount1 * price1) + (amount2 * price2)
newAmount = amount1 + amount2
newAvgPrice = totalValue / newAmount
```

---

## ✅ Completion Checklist

- [ ] All TODO sections filled in
- [ ] Code compiles without errors
- [ ] Theme toggle works
- [ ] Watchlist add/remove works
- [ ] Portfolio add/remove works
- [ ] Weighted average calculation works correctly
- [ ] Live prices update (from WebSocket)
- [ ] Clerk sync works (if signed in)

---

## 🎯 Interview Prep

After completing this, you should be able to answer:

1. **"How does your state management work?"**
   - "I use Zustand for global state. It's simpler than Redux and perfect for this use case. The store manages theme, watchlist, portfolio, and live prices from WebSocket."

2. **"How do you handle portfolio updates?"**
   - "When adding the same coin twice, I calculate a weighted average price. If you buy 1 BTC at $30k and 1 BTC at $40k, your average is $35k."

3. **"How does Clerk sync work?"**
   - "I have module-level variables that store sync functions. When actions modify watchlist/portfolio, they check if sync is enabled and call the appropriate Clerk function."

4. **"Why Zustand over Redux?"**
   - "Zustand is simpler, has less boilerplate, and works great with TypeScript. For this project, we don't need Redux's complexity."

---

Good luck! 🚀

