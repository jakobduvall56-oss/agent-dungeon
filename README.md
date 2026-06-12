# Agent Dungeon // Sector-7

An interactive pixel art simulation of an orbital station with four specialized agent rooms operating in real-time.

## Features

- **Four Agent Rooms**: Research, Command, Analytics, and Fulfiller
- **Animated Characters**: Each agent performs unique tasks at different workstations
- **Conveyor Belt System**: Packages cycle clockwise around the station
- **Unit Counter**: Track completed units as packages finish the circuit
- **Interactive**: Click any room to boost that agent's work speed
- **Retro Aesthetic**: 8-bit pixel art with CRT effects and atmospheric lighting

## Rooms

### Research (Cyan) 🧪
- Agent types, inspects, and stirs at workstations
- Manages scientific data and analysis

### Command (Red) 🎮
- Agent presses buttons and watches monitors
- Controls station operations and systems

### Analytics (Blue) 📊
- Agent points at data and types reports
- Processes statistics and metrics

### Fulfiller (Orange) 📦
- Agent picks up and loads crates
- Manages package assembly and dispatch

## How to Play

1. **Observe** the four agents working simultaneously in their specialized rooms
2. **Click a room** to rush that agent's current task (40-frame boost)
3. **Watch the belt** as packages cycle through all four rooms
4. **Track units** as they complete the full circuit

## Technical Details

- Pure canvas-based pixel art rendering
- 400×270 canvas resolution with responsive scaling
- 60 FPS animation with optional reduced motion support
- Hand-crafted character animations and room details
- ~3.5KB minified JavaScript game logic

## Files

- `index.html` - Main page structure and styling
- `script.js` - Game logic, rendering, and animation
- `README.md` - This file

## Deployment

This project is ready for GitHub Pages. The live demo is available at:
```
https://jakobduvall56-oss.github.io/agent-dungeon/
```

## License

Created as a creative coding showcase.
