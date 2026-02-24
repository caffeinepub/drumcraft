import Time "mo:core/Time";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Migration "migration";

(with migration = Migration.run)
actor {
  type PatternId = Nat;
  type InstrumentIndex = Nat;
  type StepIndex = Nat;

  type Step = {
    instrumentIndex : InstrumentIndex;
    stepIndex : StepIndex;
    isActive : Bool;
  };

  type DrumPattern = {
    id : PatternId;
    name : Text;
    bpm : Nat;
    genre : Text;
    steps : [Step];
    timestamp : Int;
  };

  module DrumPattern {
    public func compare(a : DrumPattern, b : DrumPattern) : Order.Order {
      Nat.compare(b.id, a.id);
    };

    public func compareByTimestamp(a : DrumPattern, b : DrumPattern) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  let idCounter = Set.empty<Nat>();
  let drumPatterns = Map.empty<PatternId, DrumPattern>();

  func generateId() : PatternId {
    let idCounterArray = idCounter.toArray();
    if (idCounterArray.size() == 0) { return 1 };
    idCounterArray[idCounterArray.size() - 1] + 1;
  };

  public shared ({ caller }) func savePattern(name : Text, bpm : Nat, genre : Text, steps : [Step]) : async PatternId {
    let id = generateId();
    idCounter.add(id);

    let pattern : DrumPattern = {
      id;
      name;
      bpm;
      genre;
      steps;
      timestamp = Time.now();
    };

    drumPatterns.add(id, pattern);
    id;
  };

  public query ({ caller }) func loadPatternById(id : PatternId) : async DrumPattern {
    switch (drumPatterns.get(id)) {
      case (null) { Runtime.trap("Pattern not found") };
      case (?pattern) { pattern };
    };
  };

  public query ({ caller }) func listAllPatterns() : async [DrumPattern] {
    drumPatterns.values().toArray().sort();
  };

  public query ({ caller }) func listPatternsByTimestamp() : async [DrumPattern] {
    drumPatterns.values().toArray().sort(DrumPattern.compareByTimestamp);
  };

  public query ({ caller }) func listPatternsByGenre(genre : Text) : async [DrumPattern] {
    drumPatterns.values().toArray().filter(
      func(pattern) { Text.equal(pattern.genre, genre) }
    );
  };

  public shared ({ caller }) func deletePattern(id : PatternId) : async () {
    if (not drumPatterns.containsKey(id)) {
      Runtime.trap("Pattern not found");
    };
    drumPatterns.remove(id);
    idCounter.remove(id);
  };
};
