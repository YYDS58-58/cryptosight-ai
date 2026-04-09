module {
  /// Nanosecond timestamp from Time.now()
  public type Timestamp = Int;

  /// Unified result type used across domains
  public type Result<T, E> = { #ok : T; #err : E };
};
