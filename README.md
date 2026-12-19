# Beach Ball

A mini game for the time your servers are down. I once shipped one like it behind a feature flag during a backend migration; this is a fresh remake with today's Expo stack.

Tap the ball to keep it in the air. Hit it off center and it flies to the other side. The run ends when it touches the sand.

<img src="docs/demo.gif" width="300" alt="A 14-tap run: the ball bounces around, confetti falls at 10 taps, and the score panel shows at the end">

## Stack

- Expo SDK 58, React Native 0.88
- Reanimated 4: runs the game loop on the UI thread
- Skia: draws the ball
- Gesture Handler 3: takes the taps
- react-native-fast-confetti: confetti at 10, 25 and 50 taps

## Run it

You need Node 22.13 or later, and Xcode or Android Studio. It doesn't run in Expo Go, because it uses native code that isn't included there.

```bash
npm install
npm run ios      # or: npm run android
```

## How the game loop works

`useFrameCallback` moves the ball on the UI thread before every frame, and Skia draws it straight from a shared value. React only hears about a tap that counted or the end of a run, so it never renders during a frame.

The physics is in `src/game/physics.ts`, with the values to tune at the top. Set `maintenance` to `false` in `src/config/flags.json` to hide the game.

## License

MIT
