import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CoinData {
    change24h: number;
    lastUpdated: Timestamp;
    price: number;
    symbol: string;
}
export type Timestamp = bigint;
export type Result = {
    __kind__: "ok";
    ok: Array<CoinData>;
} | {
    __kind__: "err";
    err: string;
};
export enum DataSource {
    OKX = "OKX",
    CoinGecko = "CoinGecko",
    Binance = "Binance"
}
export interface backendInterface {
    fetchMarketData(): Promise<Result>;
    fetchMarketDataFromSource(source: DataSource): Promise<Result>;
    getActiveDataSource(): Promise<DataSource>;
    setActiveDataSource(source: DataSource): Promise<void>;
}
