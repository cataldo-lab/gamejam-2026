const PIG_SPRITE = [
  '............RRRRRR............',
  '.........RRPPPPPPPRRR.........',
  '........RPPPPPPPPPPPPR........',
  '.......RPPPPPPPPPPPPPPR.......',
  '......RPPPPPPPPPPPPPPPPR......',
  '......RPPWWPPPPPPWWPPPRR......',
  '.....RPPWPPPPPPPPPPWPPPPPR....',
  '.....RPPPPPPPPPPPPPPPPPPPR....',
  '.....RPPPPPPPPPPPPPPPPPPPPR...',
  '....RPPPPPPPPPPPPPPPPPPPPPR...',
  '....RPPPPPPPPPPPPPPPPPPPPPR...',
  '....RPPPPNPPPPNPPPPPPPPPPPR...',
  '....RPPPPPPPPPPPPPPPPPPPPPR...',
  '.....RPPPPPPPPPPPPPPPPPPPR....',
  '.....RRPPPPPPPPPPPPPPPPPRR....',
  '......RRPPPPPPPPPPPPPPPRR.....',
  '......RRRPPPPPPPPPPPPPRRR.....',
  '.....RFFFRRRR......RRRFFFR....',
  '....RFFRRRR........RRRRFFR....',
  '....RFFFR..........RFFFR.....',
  '.....RRRR...........RRRR......',
  '................................',
];

const COLORS = {
  R: '#8b4513', P: '#ffb6c1', W: '#ffffff',
  N: '#000000', F: '#654321', '.': null,
};

const PIXEL_SIZE = 5;

export class PigSprite {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.frame = 0;
    this.lastFrameTime = 0;
    this.mood = 'happy';
  }

  render(mood = this.mood) {
    this.mood = mood;
    const { ctx } = this;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const rows = PIG_SPRITE.length;
    const cols = PIG_SPRITE[0].length;
    const offsetX = (this.canvas.width  - cols * PIXEL_SIZE) / 2;
    const offsetY = (this.canvas.height - rows * PIXEL_SIZE) / 2 + (mood === 'sleeping' ? 4 : 0);

    ctx.fillStyle = '#7cb342';
    ctx.fillRect(0, this.canvas.height - 10, this.canvas.width, 10);

    PIG_SPRITE.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const color = COLORS[ch];
        if (!color) return;
        ctx.fillStyle = this._tint(color, mood);
        ctx.fillRect(
          offsetX + x * PIXEL_SIZE,
          offsetY + y * PIXEL_SIZE,
          PIXEL_SIZE,
          PIXEL_SIZE
        );
      });
    });

    this._drawOverlay(mood);
  }

  update(mood) {
    if (mood === 'happy' || mood === 'sleeping') {
      const now = Date.now();
      if (now - this.lastFrameTime > 600) {
        this.frame = (this.frame + 1) % 2;
        this.lastFrameTime = now;
      }
    } else {
      this.frame = 0;
    }
    this.render(mood);
  }

  _tint(base, mood) {
    if (mood === 'sick')  return base === '#ffb6c1' ? '#d4a5b0' : base;
    if (mood === 'sad' || mood === 'angry') return base === '#ffb6c1' ? '#c99099' : base;
    return base;
  }

  _drawOverlay(mood) {
    const { ctx } = this;
    if (mood === 'sleeping') {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('Z', this.canvas.width - 30, 30);
      ctx.fillText('z', this.canvas.width - 20, 45);
      return;
    }
    if (mood === 'happy') {
      ctx.fillStyle = '#ff0000';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('♥', this.canvas.width - 25, 25);
      return;
    }
    if (mood === 'sick') {
      ctx.fillStyle = '#7fff00';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('+', this.canvas.width - 25, 25);
      ctx.fillText('+', this.canvas.width - 15, 35);
    }
  }
}
