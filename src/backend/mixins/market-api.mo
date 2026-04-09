import Types "../types/market";
import MarketLib "../lib/market";
import Runtime "mo:core/Runtime";

/// Public API mixin: exposes market data methods to the frontend
mixin () {

  /// Persisted active data source — defaults to CoinGecko
  var activeSource : Types.DataSource = #CoinGecko;

  /// Returns the currently active data source
  public func getActiveDataSource() : async Types.DataSource {
    Runtime.trap("not implemented");
  };

  /// Persists the active data source selection
  public func setActiveDataSource(source : Types.DataSource) : async () {
    Runtime.trap("not implemented");
  };

  /// Fetch market data using the active data source
  public func fetchMarketData() : async Types.Result<[Types.CoinData], Text> {
    Runtime.trap("not implemented");
  };

  /// Fetch market data from a specific data source
  public func fetchMarketDataFromSource(source : Types.DataSource) : async Types.Result<[Types.CoinData], Text> {
    Runtime.trap("not implemented");
  };
};
