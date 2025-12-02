export interface Coin {
    id: string;
    symbol: string;
    name: string;
    image: string;
    current_price: number;
    market_cap: number;
    market_cap_rank: number;
    fully_diluted_valuation: number | null;
    total_volume: number;
    high_24h: number;
    low_24h: number;
    price_change_24h: number;
    price_change_percentage_24h: number;
    price_change_percentage_1h_in_currency?: number;
    price_change_percentage_7d_in_currency?: number;
    market_cap_change_24h: number;
    market_cap_change_percentage_24h: number;
    circulating_supply: number;
    total_supply: number | null;
    max_supply: number | null;
    ath: number;
    ath_change_percentage: number;
    ath_date: string;
    atl: number;
    atl_change_percentage: number;
    atl_date: string;
    last_updated: string;
    sparkline_in_7d?: {
        price: number[];
    };
}

export interface ChartDataPoint {
    date: number;
    price: number;
}

export interface CoinDetail extends Coin {
    description?: {
        en: string;
    };
}

export interface NewsArticle {
    id: string;
    published_on: number;
    imageurl: string;
    title: string;
    url: string;
    body: string;
    tags: string;
    source_info: {
        name: string;
        img: string;
    };
}

export interface PortfolioItem {
    id: string;
    coinId: string;
    amount: number;
    avgBuyPrice: number;
}

export const ViewState = {
    DASHBOARD: 'DASHBOARD',
    WATCHLIST: 'WATCHLIST',
    DETAILS: 'DETAILS',
    PORTFOLIO: 'PORTFOLIO',
} as const;

export type ViewState = (typeof ViewState)[keyof typeof ViewState];