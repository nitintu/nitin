// Made by tools/build.mjs from styles.mjs, styles.more.mjs, styles.craft.mjs and cards.mjs. Edit those files instead.
const STYLES = [
  {
    "id": "pixel",
    "name": "Pixel Art",
    "note": "Retro games, visible pixels",
    "group": "Retro",
    "layout": "grid",
    "card": "own",
    "mode": "dark"
  },
  {
    "id": "minimalism",
    "name": "Minimalism",
    "note": "Clean, spacious, simple",
    "group": "Clean",
    "layout": "stagger",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#d6d6d6"
      ]
    }
  },
  {
    "id": "glassmorphism",
    "name": "Glassmorphism",
    "note": "Frosted transparent glass",
    "group": "Depth",
    "layout": "spotlight",
    "card": "soft",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ff7ac6",
        "#ffb36b"
      ]
    }
  },
  {
    "id": "neumorphism",
    "name": "Neumorphism",
    "note": "Soft embossed surfaces",
    "group": "Depth",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#5b7cfa"
      ]
    }
  },
  {
    "id": "brutalism",
    "name": "Brutalism",
    "note": "Bold borders, raw typography",
    "group": "Bold",
    "layout": "rows",
    "card": "sharp",
    "mode": "light",
    "sun": {
      "ink": [
        "#ff0000"
      ]
    }
  },
  {
    "id": "neo-brutalism",
    "name": "Neo-Brutalism",
    "note": "Bright colors, thick borders",
    "group": "Bold",
    "layout": "stagger",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffd23f"
      ],
      "whole": true
    }
  },
  {
    "id": "skeuomorphism",
    "name": "Skeuomorphism",
    "note": "Real-world textures and objects",
    "group": "Depth",
    "layout": "shelf",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffb347"
      ]
    }
  },
  {
    "id": "flat",
    "name": "Flat Design",
    "note": "Simple solid colors",
    "group": "Clean",
    "layout": "grid",
    "card": "wave",
    "mode": "light",
    "sun": {
      "ink": [
        "#f1c40f"
      ]
    }
  },
  {
    "id": "material",
    "name": "Material Design",
    "note": "Layered surfaces, motion",
    "group": "Clean",
    "layout": "spotlight",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffd8a8"
      ]
    }
  },
  {
    "id": "claymorphism",
    "name": "Claymorphism",
    "note": "Puffy, clay-like elements",
    "group": "Depth",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffd36e"
      ]
    }
  },
  {
    "id": "soft-ui",
    "name": "Soft UI",
    "note": "Gentle shadows and rounded surfaces",
    "group": "Depth",
    "layout": "stagger",
    "card": "soft",
    "mode": "light",
    "sun": {
      "ink": [
        "#f3cf9a"
      ]
    }
  },
  {
    "id": "cyberpunk",
    "name": "Cyberpunk",
    "note": "Neon, futuristic interfaces",
    "group": "Future",
    "layout": "shelf",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#fcee0a"
      ]
    }
  },
  {
    "id": "retro-futurism",
    "name": "Retro Futurism",
    "note": "Vintage visions of the future",
    "group": "Retro",
    "layout": "spotlight",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffb703"
      ]
    }
  },
  {
    "id": "synthwave",
    "name": "Synthwave",
    "note": "Neon sunsets, grids",
    "group": "Retro",
    "layout": "grid",
    "card": "frame",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffd166",
        "#ff5fd8",
        "#a02bd6"
      ],
      "whole": true,
      "smooth": true,
      "moonInk": [
        "#ffffff",
        "#d9ccff",
        "#2de2ff"
      ]
    }
  },
  {
    "id": "vaporwave",
    "name": "Vaporwave",
    "note": "Pastel nostalgia",
    "group": "Retro",
    "layout": "stagger",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ff9ad5",
        "#ffd9a0"
      ]
    }
  },
  {
    "id": "terminal",
    "name": "Terminal UI",
    "note": "Monospace, command-line aesthetics",
    "group": "Technical",
    "layout": "rows",
    "card": "window",
    "mode": "dark",
    "sun": {
      "ink": [
        "#39ff14"
      ]
    }
  },
  {
    "id": "hud",
    "name": "HUD / Sci-Fi",
    "note": "Technical overlays, glowing indicators",
    "group": "Future",
    "layout": "compact",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffb454"
      ]
    }
  },
  {
    "id": "bento",
    "name": "Bento Grid",
    "note": "Modular cards in varied sizes",
    "group": "Clean",
    "layout": "bento",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ff9f45"
      ]
    }
  },
  {
    "id": "editorial",
    "name": "Editorial",
    "note": "Magazine-like typography and layout",
    "group": "Type",
    "layout": "magazine",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#e8b89c"
      ],
      "shape": "disc"
    }
  },
  {
    "id": "swiss",
    "name": "Swiss Style",
    "note": "Strong grids, clean typography",
    "group": "Type",
    "layout": "index",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffffff"
      ],
      "shape": "disc"
    }
  },
  {
    "id": "bauhaus",
    "name": "Bauhaus",
    "note": "Geometric shapes, primary colors",
    "group": "Bold",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#d62718"
      ],
      "shape": "disc"
    }
  },
  {
    "id": "memphis",
    "name": "Memphis",
    "note": "Playful patterns and shapes",
    "group": "Bold",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ff5d8f"
      ]
    }
  },
  {
    "id": "luxury",
    "name": "Luxury / Elegant",
    "note": "Refined fonts, restrained colors",
    "group": "Type",
    "layout": "magazine",
    "card": "arch",
    "mode": "dark",
    "sun": {
      "ink": [
        "#c9a86a"
      ]
    }
  },
  {
    "id": "dark",
    "name": "Dark Mode",
    "note": "Dark surfaces and contrast",
    "group": "Clean",
    "layout": "grid",
    "card": "stack",
    "mode": "dark",
    "sun": {
      "ink": [
        "#fff1b8"
      ]
    }
  },
  {
    "id": "gradient",
    "name": "Gradient UI",
    "note": "Color transitions and glow",
    "group": "Future",
    "layout": "spotlight",
    "card": "shard",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffd9a0"
      ]
    }
  },
  {
    "id": "monochrome",
    "name": "Monochrome",
    "note": "Single-color palette",
    "group": "Clean",
    "layout": "rows",
    "card": "stack",
    "mode": "light",
    "sun": {
      "ink": [
        "#bed0e3"
      ]
    }
  },
  {
    "id": "3d",
    "name": "3D UI",
    "note": "Rendered objects and depth",
    "group": "Depth",
    "layout": "shelf",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#7c8cff"
      ]
    }
  },
  {
    "id": "isometric",
    "name": "Isometric",
    "note": "Angled 3D-style illustrations",
    "group": "Depth",
    "layout": "grid",
    "card": "shard",
    "mode": "light",
    "sun": {
      "ink": [
        "#ff8a5c"
      ]
    }
  },
  {
    "id": "organic",
    "name": "Organic Design",
    "note": "Curves, natural shapes",
    "group": "Craft",
    "layout": "stagger",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#d9a93f"
      ]
    }
  },
  {
    "id": "hand-drawn",
    "name": "Hand-drawn",
    "note": "Sketches and imperfect lines",
    "group": "Craft",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#d1495b"
      ]
    }
  },
  {
    "id": "arcade",
    "name": "Retro Arcade",
    "note": "Arcade screens, scoreboards",
    "group": "Retro",
    "layout": "shelf",
    "card": "ticket",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffe600"
      ]
    }
  },
  {
    "id": "y2k",
    "name": "Y2K",
    "note": "Chrome, glossy surfaces",
    "group": "Retro",
    "layout": "spotlight",
    "card": "porthole",
    "mode": "light",
    "sun": {
      "ink": [
        "#ff8fdc"
      ]
    }
  },
  {
    "id": "swiss-neo-brutalism",
    "name": "Swiss Neo-Brutalism",
    "note": "Structured grids, bold accents",
    "group": "Bold",
    "layout": "bento",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#0038ff"
      ],
      "shape": "disc"
    }
  },
  {
    "id": "art-deco",
    "name": "Art Deco",
    "note": "Decorative geometry, gold accents",
    "group": "Craft",
    "layout": "grid",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#f0d684"
      ]
    }
  },
  {
    "id": "game-ui",
    "name": "Game UI",
    "note": "Inventory panels, quests, stats",
    "group": "Future",
    "layout": "compact",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#f0c04a"
      ]
    }
  },
  {
    "id": "crt",
    "name": "CRT",
    "note": "Scanlines, vintage monitor glow",
    "group": "Digital",
    "layout": "grid",
    "card": "window",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffb000"
      ]
    }
  },
  {
    "id": "8-bit",
    "name": "8-bit",
    "note": "Chunky retro game graphics",
    "group": "Digital",
    "layout": "grid",
    "card": "sharp",
    "mode": "light",
    "sun": {
      "ink": [
        "#f8b800"
      ]
    }
  },
  {
    "id": "16-bit",
    "name": "16-bit",
    "note": "Richer classic game graphics",
    "group": "Digital",
    "layout": "rows",
    "card": "frame",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffe9a8",
        "#ff9a6b"
      ]
    }
  },
  {
    "id": "ascii-art",
    "name": "ASCII Art",
    "note": "Graphics made from text characters",
    "group": "Digital",
    "layout": "compact",
    "card": "own",
    "mode": "dark",
    "live": "ascii",
    "sun": {
      "ink": [
        "#ffd479"
      ]
    }
  },
  {
    "id": "frutiger-aero",
    "name": "Frutiger Aero",
    "note": "Glossy buttons, blue skies, nature",
    "group": "Digital",
    "layout": "grid",
    "card": "porthole",
    "mode": "light",
    "sun": {
      "ink": [
        "#fff7c2",
        "#ffd34d"
      ]
    }
  },
  {
    "id": "y2k-cyber",
    "name": "Y2K Cyber",
    "note": "Metallic chrome, early internet",
    "group": "Digital",
    "layout": "shelf",
    "card": "soft",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffffff",
        "#a8b8ff",
        "#59639c"
      ],
      "whole": true,
      "smooth": true
    }
  },
  {
    "id": "windows-95",
    "name": "Windows 95",
    "note": "Classic gray desktop windows",
    "group": "Digital",
    "layout": "stagger",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffe14d"
      ]
    }
  },
  {
    "id": "low-poly",
    "name": "Low Poly",
    "note": "Angular polygon illustrations",
    "group": "Digital",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffd08a",
        "#ef7f4d"
      ]
    }
  },
  {
    "id": "vector-arcade",
    "name": "Vector Arcade",
    "note": "Neon line-based game graphics",
    "group": "Digital",
    "layout": "compact",
    "card": "cut",
    "mode": "dark",
    "live": "vectors",
    "sun": {
      "ink": [
        "#ffe14d"
      ]
    }
  },
  {
    "id": "digital-grunge",
    "name": "Digital Grunge",
    "note": "Distorted textures, layered glitches",
    "group": "Digital",
    "layout": "grid",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#d3f04a"
      ],
      "shape": "burst"
    }
  },
  {
    "id": "aurora",
    "name": "Aurora",
    "note": "Flowing multicolor ambient light",
    "group": "Premium",
    "layout": "timeline",
    "card": "soft",
    "mode": "dark",
    "live": "aurora",
    "sun": {
      "ink": [
        "#f4f8ff",
        "#b9c5e6"
      ],
      "whole": true,
      "moonInk": [
        "#f4f8ff",
        "#d9d3ff"
      ]
    }
  },
  {
    "id": "liquid-glass",
    "name": "Liquid Glass",
    "note": "Refracted, fluid glass surfaces",
    "group": "Premium",
    "layout": "shelf",
    "card": "own",
    "mode": "light",
    "live": "glass",
    "sun": {
      "ink": [
        "#fff3c4",
        "#ffb35c"
      ]
    }
  },
  {
    "id": "swiss-international",
    "name": "Swiss International",
    "note": "Precise typography and grids",
    "group": "Premium",
    "layout": "timeline",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#c4161c"
      ],
      "shape": "disc",
      "moonInk": [
        "#ffffff",
        "#ffe3e0"
      ]
    }
  },
  {
    "id": "scandinavian",
    "name": "Scandinavian",
    "note": "Airy, warm, functional simplicity",
    "group": "Premium",
    "layout": "stagger",
    "card": "arch",
    "mode": "light",
    "sun": {
      "ink": [
        "#f0b98a"
      ]
    }
  },
  {
    "id": "japanese-minimalism",
    "name": "Japanese Minimalism",
    "note": "Quiet, balanced, deliberate composition",
    "group": "Premium",
    "layout": "rows",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#b8322a"
      ]
    }
  },
  {
    "id": "luxury-dark",
    "name": "Luxury Dark",
    "note": "Black, gold, elegant typography",
    "group": "Premium",
    "layout": "magazine",
    "card": "frame",
    "mode": "dark",
    "sun": {
      "ink": [
        "#f8ecc4",
        "#d9b65d",
        "#8a6f35"
      ],
      "whole": true,
      "smooth": true
    }
  },
  {
    "id": "modernist",
    "name": "Modernist",
    "note": "Functional geometric design",
    "group": "Premium",
    "layout": "rows",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#d9632b"
      ]
    }
  },
  {
    "id": "monochrome-editorial",
    "name": "Monochrome Editorial",
    "note": "Black-and-white magazine styling",
    "group": "Premium",
    "layout": "magazine",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#b9b9b6"
      ]
    }
  },
  {
    "id": "corporate",
    "name": "Contemporary Corporate",
    "note": "Restrained, professional visual system",
    "group": "Premium",
    "layout": "grid",
    "card": "folder",
    "mode": "light",
    "sun": {
      "ink": [
        "#f2b45f"
      ]
    }
  },
  {
    "id": "digital-swiss",
    "name": "Digital Swiss",
    "note": "Modern grid-based digital typography",
    "group": "Premium",
    "layout": "bento",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ff4b2b"
      ]
    }
  },
  {
    "id": "glitch",
    "name": "Glitch",
    "note": "Digital distortions and interruptions",
    "group": "Experimental",
    "layout": "stagger",
    "card": "cut",
    "mode": "dark",
    "sun": {
      "ink": [
        "#f5f749"
      ],
      "shape": "stripes",
      "smooth": true
    }
  },
  {
    "id": "maximalism",
    "name": "Maximalism",
    "note": "Dense, colorful, unapologetically expressive",
    "group": "Experimental",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffd94a"
      ],
      "shape": "burst",
      "whole": true
    }
  },
  {
    "id": "collage",
    "name": "Collage",
    "note": "Layered cutouts and mixed imagery",
    "group": "Experimental",
    "layout": "stagger",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#d99a1c"
      ],
      "shape": "disc"
    }
  },
  {
    "id": "risograph",
    "name": "Risograph",
    "note": "Textured, slightly misaligned print appearance",
    "group": "Experimental",
    "layout": "shelf",
    "card": "stamp",
    "mode": "light",
    "sun": {
      "ink": [
        "#f2b705"
      ],
      "shape": "disc",
      "whole": true
    }
  },
  {
    "id": "doodle",
    "name": "Doodle",
    "note": "Handwritten, playful illustrations",
    "group": "Experimental",
    "layout": "timeline",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffd34d"
      ],
      "shape": "burst"
    }
  },
  {
    "id": "psychedelic",
    "name": "Psychedelic",
    "note": "Warped shapes and vivid colors",
    "group": "Experimental",
    "layout": "grid",
    "card": "own",
    "mode": "dark",
    "live": "waves",
    "sun": {
      "ink": [
        "#ffb703"
      ],
      "shape": "burst",
      "whole": true
    }
  },
  {
    "id": "constructivism",
    "name": "Constructivism",
    "note": "Strong diagonals and geometric composition",
    "group": "Experimental",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#171412"
      ],
      "shape": "disc",
      "whole": true
    }
  },
  {
    "id": "optical-art",
    "name": "Optical Art",
    "note": "Illusion-based black-and-white patterns",
    "group": "Experimental",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "live": "optical",
    "sun": {
      "ink": [
        "#d40000"
      ],
      "whole": true
    }
  },
  {
    "id": "kinetic-typography",
    "name": "Kinetic Typography",
    "note": "Animated and constantly moving text",
    "group": "Experimental",
    "layout": "index",
    "card": "own",
    "mode": "light",
    "live": "letters",
    "sun": {
      "ink": [
        "#4430ff"
      ],
      "whole": true
    }
  },
  {
    "id": "generative-art",
    "name": "Generative Art",
    "note": "Algorithmically created visuals",
    "group": "Experimental",
    "layout": "stagger",
    "card": "plaque",
    "mode": "light",
    "live": "flow",
    "sun": {
      "ink": [
        "#d1442f"
      ],
      "whole": true
    }
  },
  {
    "id": "holographic",
    "name": "Holographic",
    "note": "Iridescent reflections and spectral highlights",
    "group": "Interactive",
    "layout": "shelf",
    "card": "own",
    "mode": "light",
    "live": "holo",
    "sun": {
      "ink": [
        "#ffe98a",
        "#ff9ecb",
        "#8ad8ff"
      ]
    }
  },
  {
    "id": "spatial-ui",
    "name": "Spatial UI",
    "note": "Floating elements in 3D space",
    "group": "Interactive",
    "layout": "spotlight",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffffff",
        "#ffc48a"
      ],
      "whole": true,
      "smooth": true,
      "moonInk": [
        "#ffffff",
        "#9ad1ff"
      ]
    }
  },
  {
    "id": "particle-ui",
    "name": "Particle UI",
    "note": "Interactive particle fields",
    "group": "Interactive",
    "layout": "stagger",
    "card": "porthole",
    "mode": "dark",
    "live": "particles",
    "sun": {
      "ink": [
        "#ff8fb8"
      ]
    }
  },
  {
    "id": "wireframe-3d",
    "name": "Wireframe 3D",
    "note": "Visible mesh geometry",
    "group": "Interactive",
    "layout": "grid",
    "card": "cut",
    "mode": "dark",
    "live": "mesh",
    "sun": {
      "ink": [
        "#ff9a3c"
      ],
      "smooth": true
    }
  },
  {
    "id": "volumetric",
    "name": "Volumetric",
    "note": "Atmospheric light and depth",
    "group": "Interactive",
    "layout": "timeline",
    "card": "arch",
    "mode": "dark",
    "live": "volume",
    "sun": {
      "ink": [
        "#fff3e4",
        "#ffb469"
      ]
    }
  },
  {
    "id": "liquid-metal",
    "name": "Liquid Metal",
    "note": "Reflective, flowing chrome",
    "group": "Interactive",
    "layout": "rows",
    "card": "plaque",
    "mode": "light",
    "live": "metal",
    "sun": {
      "ink": [
        "#ffffff",
        "#aeb6c2",
        "#4a5362"
      ],
      "smooth": true,
      "moonInk": [
        "#ffffff",
        "#aeb6c2",
        "#4a5362"
      ]
    }
  },
  {
    "id": "data-visualization",
    "name": "Data Visualization UI",
    "note": "Charts, heatmaps, live metrics",
    "group": "Interactive",
    "layout": "bento",
    "card": "own",
    "mode": "light",
    "live": "charts",
    "sun": {
      "ink": [
        "#e07b1a"
      ],
      "whole": true
    }
  },
  {
    "id": "modular-dashboard",
    "name": "Modular Dashboard",
    "note": "Configurable panels you can drag around",
    "group": "Interactive",
    "layout": "bento",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#f5a524"
      ]
    }
  },
  {
    "id": "command-palette",
    "name": "Command Palette",
    "note": "Keyboard-first interactions",
    "group": "Interactive",
    "layout": "index",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ff6363"
      ],
      "smooth": true
    }
  },
  {
    "id": "immersive-webgl",
    "name": "Immersive WebGL",
    "note": "Real-time 3D environments",
    "group": "Interactive",
    "layout": "spotlight",
    "card": "cut",
    "mode": "dark",
    "live": "space",
    "sun": {
      "ink": [
        "#ffd166"
      ]
    }
  },
  {
    "id": "cottagecore",
    "name": "Cottagecore",
    "note": "Cozy, earthy, handmade aesthetic",
    "group": "Nature",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#e9b75f"
      ]
    }
  },
  {
    "id": "solarpunk",
    "name": "Solarpunk",
    "note": "Optimistic green technology and sunlight",
    "group": "Nature",
    "layout": "grid",
    "card": "leaf",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffdf6b",
        "#e8a013"
      ]
    }
  },
  {
    "id": "biophilic",
    "name": "Biophilic",
    "note": "Natural textures and organic forms",
    "group": "Nature",
    "layout": "stagger",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#e2b48c"
      ]
    }
  },
  {
    "id": "fantasy-rpg",
    "name": "Fantasy RPG",
    "note": "Scrolls, ornate panels, inventory layouts",
    "group": "Nature",
    "layout": "compact",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#e0a93b"
      ]
    }
  },
  {
    "id": "wuxia",
    "name": "Wuxia",
    "note": "Ink textures, traditional Chinese motifs",
    "group": "Nature",
    "layout": "timeline",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#c2483a"
      ]
    }
  },
  {
    "id": "gothic",
    "name": "Gothic",
    "note": "Dark ornamentation and pointed forms",
    "group": "Nature",
    "layout": "grid",
    "card": "own",
    "mode": "dark",
    "sun": {
      "ink": [
        "#c2293f"
      ],
      "shape": "ring"
    }
  },
  {
    "id": "art-nouveau",
    "name": "Art Nouveau",
    "note": "Flowing botanical decoration",
    "group": "Nature",
    "layout": "grid",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#f0c46c"
      ],
      "shape": "disc",
      "whole": true
    }
  },
  {
    "id": "celestial",
    "name": "Celestial",
    "note": "Stars, moons, and cosmic gradients",
    "group": "Nature",
    "layout": "shelf",
    "card": "own",
    "mode": "dark",
    "live": "stars",
    "sun": {
      "ink": [
        "#fff3cf",
        "#f2cf7c"
      ],
      "shape": "burst",
      "moonInk": [
        "#fffaf0",
        "#c4c1e2"
      ]
    }
  },
  {
    "id": "oceanic",
    "name": "Oceanic",
    "note": "Aquatic colors and flowing shapes",
    "group": "Nature",
    "layout": "stagger",
    "card": "wave",
    "mode": "dark",
    "sun": {
      "ink": [
        "#fff6d8",
        "#ffd97a"
      ]
    }
  },
  {
    "id": "botanical",
    "name": "Botanical",
    "note": "Leaf patterns and natural palettes",
    "group": "Nature",
    "layout": "magazine",
    "card": "own",
    "mode": "light",
    "sun": {
      "ink": [
        "#e3b84c"
      ]
    }
  },
  {
    "id": "stained-glass",
    "name": "Stained Glass",
    "note": "Jewel-coloured panes, lead lines, light",
    "group": "Craft",
    "layout": "grid",
    "card": "arch",
    "mode": "dark",
    "live": "panes",
    "sun": {
      "ink": [
        "#ffe9a8",
        "#ffb938"
      ],
      "shape": "disc"
    }
  },
  {
    "id": "ukiyo-e",
    "name": "Ukiyo-e",
    "note": "Woodblock waves on textured paper",
    "group": "Craft",
    "layout": "rows",
    "card": "wave",
    "mode": "light",
    "sun": {
      "ink": [
        "#c8452f"
      ]
    }
  },
  {
    "id": "blueprint",
    "name": "Blueprint",
    "note": "Engineering grid, fine lines, annotations",
    "group": "Craft",
    "layout": "rows",
    "card": "cut",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffd75e"
      ],
      "shape": "ring"
    }
  },
  {
    "id": "cyanotype",
    "name": "Cyanotype",
    "note": "Sun-printed blue with white silhouettes",
    "group": "Craft",
    "layout": "stagger",
    "card": "polaroid",
    "mode": "dark",
    "sun": {
      "ink": [
        "#f6fbff"
      ]
    }
  },
  {
    "id": "topographic",
    "name": "Topographic",
    "note": "Contour lines and elevation layers",
    "group": "Craft",
    "layout": "grid",
    "card": "plaque",
    "mode": "light",
    "live": "contours",
    "sun": {
      "ink": [
        "#f0b23c"
      ]
    }
  },
  {
    "id": "paper-quilling",
    "name": "Paper Quilling",
    "note": "Rolled strips, layered curves, soft shadows",
    "group": "Craft",
    "layout": "stagger",
    "card": "leaf",
    "mode": "light",
    "sun": {
      "ink": [
        "#f2b84b",
        "#e89a2c"
      ]
    }
  },
  {
    "id": "embroidery",
    "name": "Embroidery",
    "note": "Stitched borders, linen and thread",
    "group": "Craft",
    "layout": "grid",
    "card": "stitched",
    "mode": "light",
    "sun": {
      "ink": [
        "#e8b23c",
        "#d49a2a"
      ]
    }
  },
  {
    "id": "illuminated-manuscript",
    "name": "Illuminated Manuscript",
    "note": "Medieval lettering, parchment and gold",
    "group": "Craft",
    "layout": "timeline",
    "card": "plaque",
    "mode": "light",
    "sun": {
      "ink": [
        "#e9bd4e",
        "#b8862b"
      ],
      "shape": "burst"
    }
  },
  {
    "id": "cubist",
    "name": "Cubist",
    "note": "Fragmented planes and hard angles",
    "group": "Craft",
    "layout": "stagger",
    "card": "shard",
    "mode": "light",
    "sun": {
      "ink": [
        "#d9a441"
      ],
      "shape": "disc"
    }
  },
  {
    "id": "surrealist",
    "name": "Surrealist",
    "note": "Impossible spaces and floating objects",
    "group": "Craft",
    "layout": "timeline",
    "card": "porthole",
    "mode": "light",
    "sun": {
      "ink": [
        "#ffe6a8",
        "#f2a65a"
      ]
    }
  },
  {
    "id": "pointillism",
    "name": "Pointillism",
    "note": "Pictures made of tiny coloured dots",
    "group": "Craft",
    "layout": "shelf",
    "card": "porthole",
    "mode": "light",
    "live": "dots",
    "sun": {
      "ink": [
        "#ffd34d",
        "#f28c38"
      ]
    }
  },
  {
    "id": "linocut",
    "name": "Linocut",
    "note": "Carved lines and bold ink",
    "group": "Craft",
    "layout": "grid",
    "card": "torn",
    "mode": "light",
    "sun": {
      "ink": [
        "#c23b22"
      ]
    }
  },
  {
    "id": "scientific-atlas",
    "name": "Scientific Atlas",
    "note": "Specimen plates, labels, fine linework",
    "group": "Craft",
    "layout": "rows",
    "card": "folder",
    "mode": "light",
    "sun": {
      "ink": [
        "#d9a441"
      ]
    }
  },
  {
    "id": "trading-cards",
    "name": "Holographic Trading Cards",
    "note": "Foil, rarity borders and tilt",
    "group": "Craft",
    "layout": "shelf",
    "card": "trading",
    "mode": "dark",
    "sun": {
      "ink": [
        "#ffe9a3",
        "#ffd257"
      ]
    }
  },
  {
    "id": "kintsugi",
    "name": "Kintsugi",
    "note": "Broken ceramic mended with gold",
    "group": "Craft",
    "layout": "spotlight",
    "card": "plaque",
    "mode": "dark",
    "sun": {
      "ink": [
        "#f0cd7c",
        "#dcb35c"
      ]
    }
  }
];
const SHAPES = [
  [
    "soft",
    "Soft",
    "Big round corners"
  ],
  [
    "sharp",
    "Sharp",
    "Hard edges, heavy line"
  ],
  [
    "cut",
    "Cut corners",
    "Two corners sliced off"
  ],
  [
    "ticket",
    "Ticket",
    "Punched at the fold"
  ],
  [
    "arch",
    "Arch",
    "A rounded doorway"
  ],
  [
    "leaf",
    "Leaf",
    "Two corners curl away"
  ],
  [
    "polaroid",
    "Polaroid",
    "A tilted snapshot"
  ],
  [
    "folder",
    "Folder",
    "A tab along the top"
  ],
  [
    "stamp",
    "Stamp",
    "Perforated all round"
  ],
  [
    "stack",
    "Paper stack",
    "More sheets underneath"
  ],
  [
    "frame",
    "Frame",
    "Hung like a painting"
  ],
  [
    "torn",
    "Torn paper",
    "Ripped along the bottom"
  ],
  [
    "window",
    "Window",
    "A title bar with buttons"
  ],
  [
    "shard",
    "Shard",
    "Sliced on a slant"
  ],
  [
    "trading",
    "Trading card",
    "Foil edge, by rarity"
  ],
  [
    "porthole",
    "Porthole",
    "A round picture"
  ],
  [
    "wave",
    "Wave",
    "The picture laps the text"
  ],
  [
    "plaque",
    "Plaque",
    "Corners scooped out"
  ],
  [
    "gable",
    "Gable",
    "A pointed roof"
  ],
  [
    "stitched",
    "Stitched",
    "A running stitch inside"
  ]
];
