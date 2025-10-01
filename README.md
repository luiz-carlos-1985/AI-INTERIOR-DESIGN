# AI Interior Designer

An intelligent interior design application that transforms your space photos into professional design proposals using AI technology.

## Features

✨ **Smart Design Generation**
- Upload photos via drag & drop or click
- AI-powered design variations
- Real-time preview with professional layouts

🎨 **Design Styles**
- **Modern**: Clean lines, contemporary materials, LED lighting
- **Minimalist**: Open spaces, functional furniture, monochromatic palette
- **Rustic**: Natural wood, stone elements, earthy tones
- **Vintage**: Antique furniture, retro colors, classic patterns

🎨 **Color Palettes**
- **Neutral**: Grays, beiges, whites
- **Cool**: Blues, cyans, cold tones
- **Warm**: Oranges, reds, yellows

💰 **Budget Options**
- Low: Up to $5,000
- Medium: $5,000 - $15,000
- High: $15,000 - $50,000
- Premium: Above $50,000

🌙 **Dark/Light Theme**
- Toggle between themes
- Persistent theme preference
- Smooth transitions

## How to Run

### Option 1: Direct Browser
```bash
# Simply open index.html in your browser
open index.html
```

### Option 2: Local Server
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or start with Python
python server.py

# Or use batch file (Windows)
start.bat
```

### Option 3: Node.js Server
```bash
# Start Express server
npm run server
```

The application will be available at `http://localhost:3000`

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Styling**: Tailwind CSS
- **Graphics**: Canvas API
- **Server**: Express.js / Python HTTP Server
- **AI Integration**: Ready for Stability AI, DALL-E APIs

## Project Structure

```
ai-interior-designer/
├── index.html          # Main application
├── script.js           # Core functionality
├── server.js           # Express server
├── server.py           # Python server
├── start.bat           # Windows launcher
├── package.json        # Dependencies
├── nodemon.json        # Dev server config
└── README.md           # Documentation
```

## Usage

1. **Upload Photo**: Drag & drop or click to upload your room photo
2. **Select Style**: Choose from Modern, Minimalist, Rustic, or Vintage
3. **Pick Palette**: Select Neutral, Cool, or Warm color scheme
4. **Set Budget**: Choose your investment range
5. **Generate**: Click "Generate Design with AI" button
6. **Review**: Browse 3 unique design variations
7. **Contact**: Use "Hire" button to connect via WhatsApp

## AI Integration

The application is ready for integration with:
- **Stability AI** (Stable Diffusion)
- **OpenAI DALL-E**
- **Midjourney API**

Replace `YOUR_API_KEY` in `script.js` with your actual API key.

## Development

```bash
# Install nodemon for auto-reload
npm install

# Start development server
npm run dev

# The server will restart automatically on file changes
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.