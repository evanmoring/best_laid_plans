Overview:

Read the design document and make the gaame

High level overview:
* Should be in typescript
* All logic should be in the browser
* When you start you should add a game name code to start or join a game
* When priority is passed, state should be serialized as json and should be submitted to a php endpoint that just saves state to a file named after the game name code on the server
* Trust the player to not cheat
* The player waiting for priority should periodically try to get the state json (unless there is a better way to do this)
* There should be a way to submit a deck as a json of {card_name (str): count (int)}

TODO:
Basics:
* TS build system
* Tests should be built to confirm behavior
* Tests should use the example games
* It should be possible to play the game locally by passing the computer
* Documentation should be maintained in a readme
* Git maintenance (.gitignore)
* Minimal module usage

Game field:
* UI of game grid, can be very simple, just dummy slots for pngs, but they can be squares of color with css now
* Simple system for a few frames of animation and layering.
