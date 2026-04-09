import CommonTypes "common";

module {
  public type Timestamp = CommonTypes.Timestamp;
  public type Result<T, E> = CommonTypes.Result<T, E>;

  /// Selectable external market data source
  public type DataSource = {
    #CoinGecko;
    #Binance;
    #OKX;
  };

  /// Normalized market data record for a single coin
  public type CoinData = {
    symbol     : Text;   // "BTC" | "ETH" | "AVAX" | "SOL"
    price      : Float;  // USD price
    change24h  : Float;  // 24-hour percent change
    lastUpdated : Timestamp; // nanoseconds timestamp
  };
};
