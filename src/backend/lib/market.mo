import Types "../types/market";
import Runtime "mo:core/Runtime";

/// Domain logic: HTTP outcalls to CoinGecko, Binance, OKX and JSON parsing
module {
  public type DataSource = Types.DataSource;
  public type CoinData   = Types.CoinData;
  public type Result<T, E> = Types.Result<T, E>;

  // ── CoinGecko ───────────────────────────────────────────────────────────────

  /// Build the CoinGecko URL for BTC/ETH/AVAX/SOL
  public func coinGeckoUrl() : Text {
    Runtime.trap("not implemented");
  };

  /// Parse CoinGecko JSON response text into [CoinData]
  public func parseCoinGecko(body : Text, nowNs : Int) : Result<[CoinData], Text> {
    Runtime.trap("not implemented");
  };

  // ── Binance ─────────────────────────────────────────────────────────────────

  /// Build the Binance ticker URL for BTC/ETH/AVAX/SOL
  public func binanceUrl() : Text {
    Runtime.trap("not implemented");
  };

  /// Parse Binance JSON response text into [CoinData]
  public func parseBinance(body : Text, nowNs : Int) : Result<[CoinData], Text> {
    Runtime.trap("not implemented");
  };

  // ── OKX ─────────────────────────────────────────────────────────────────────

  /// Build the OKX tickers URL
  public func okxUrl() : Text {
    Runtime.trap("not implemented");
  };

  /// Parse OKX JSON response text into [CoinData]
  public func parseOKX(body : Text, nowNs : Int) : Result<[CoinData], Text> {
    Runtime.trap("not implemented");
  };

  // ── Text helpers ─────────────────────────────────────────────────────────────

  /// Extract a Float value from a JSON-like text given a key, e.g. "\"usd\":67000.1"
  public func extractFloat(json : Text, key : Text) : ?Float {
    Runtime.trap("not implemented");
  };

  /// Trim surrounding whitespace and quote chars from a token
  public func trimQuotes(s : Text) : Text {
    Runtime.trap("not implemented");
  };

  /// Convert a decimal text like "67000.12" or "-1.5" to Float
  public func textToFloat(s : Text) : ?Float {
    Runtime.trap("not implemented");
  };
};
