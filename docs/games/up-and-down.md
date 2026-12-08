# Up and Down the River

A trick-taking game where you bid the exact number of tricks you will win. Taking too many is as bad as taking too few.

## Setup

- **Players:** 3 to 7 (best with 4 to 6).
- **Deck:** one standard 52-card deck. Aces are high, 2s are low.
- **Going up:** round 1 deals 1 card to each player, round 2 deals 2, and so on up to the peak hand size.
- **Going down:** after the peak round, the hand size drops by 1 card each round until the final round deals 1 card.

### Peak hand size

With *P* players, the peak is `floor(51 / P)` cards, and the game lasts `peak * 2 - 1` rounds. For example, 6 players peak at 8 cards over 15 rounds. Cardz suggests a peak of 10 cards, or the deck limit when it is lower. When you start a game, you can set any peak from 1 up to the deck limit. The New game page shows that limit next to the field.

## Each round

> [!NOTE]
> Deal cards -> flip trump -> players bid -> play tricks -> score the round.

### Deal cards

The dealer deals the round's number of cards to each player, one at a time. You pick the **First dealer** when you start, and the deal passes to the next player each round. The dealer's card shows a solid **D**, and the round line names them.

### Flip trump

The dealer places the remaining deck in the center and flips the top card face up. Its suit is trump for the round. If the cards run out on the peak round, play that round with no trump.

### Bid

Starting at the dealer's left, each player bids the exact number of tricks they think they will win. The scorekeeper records the bids.

### The hook rule

The dealer may not bid a number that makes the total of all bids equal the number of tricks available, so at least one player must miss. Some tables treat this as optional; Cardz always enforces it and won't accept a round whose bids add up to the hand size.

### Play tricks

- The player at the dealer's left leads the first trick.
- Players must follow suit if they can.
- A player who cannot follow suit may play a trump to try to win, or discard any other card.
- The highest trump wins the trick; if no trump was played, the highest card of the led suit wins.
- The winner of a trick leads the next one.

## Scoring

Scoring rewards precision, not just winning tricks.

- **Make your bid:** win exactly the number of tricks you bid to score 10 points plus 1 per trick. Bidding 3 and winning 3 scores 13; bidding 0 and winning 0 scores 10.
- **Miss your bid:** win more or fewer tricks than you bid and you score 0 for the round.

When scoring a round, Cardz checks the results are possible: at least one player must miss (the hook rule guarantees it), the bids of the players marked as made can't add up to more than the round's tricks, since each of them won exactly their bid, and the tricks left over must be shareable among the players who missed so that none of them won exactly their bid. For example, a player who bid 0 and missed won at least one trick, so one must be left for them.

The highest total after the whole up-and-down cycle wins.

## Strategy

### Bidding zero

Low cards (2s, 3s and 4s) make a zero bid safer. Lead them early to shed them before other players run out of a suit.

### The power of the lead

Winning a trick gives you the lead, which forces you to choose the next suit. Once you have made your bid, avoid winning more tricks by playing your lowest legal cards.

### Watch the trump count

Keep track of how many trumps have been played. An average trump can become the highest one left once the top trumps are gone.
