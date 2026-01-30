# Rush Hour Puzzle Game

**Powered by Pixcodream**

A classic sliding block puzzle game built with vanilla JavaScript. Slide the cars to clear a path and escape the traffic jam!

---

## English

### About the Game

Rush Hour is a brain-teasing puzzle game where you must slide blocking vehicles out of the way to guide the white car to the exit. The game features procedurally generated puzzles that are always solvable.

### Features

- **3 Difficulty Levels**: Easy, Medium, and Hard
- **Procedural Puzzle Generation**: Every puzzle is unique and guaranteed to be solvable
- **Touch & Mouse Support**: Works on desktop and mobile devices
- **Score Tracking**: Your best scores are saved locally
- **Social Sharing**: Share your achievements on Twitter, WhatsApp, LinkedIn, and Instagram
- **Downloadable Score Cards**: Generate beautiful score images to share

### How to Play

1. Select a difficulty level
2. Drag cars horizontally or vertically (depending on their orientation)
3. Clear the path for the **white car** to reach the green exit on the right
4. Try to solve the puzzle in as few moves as possible!

### Technical Details

| Feature | Description |
|---------|-------------|
| Grid Size | 7x7 cells |
| Algorithm | Reverse-solve puzzle generation |
| Validation | BFS (Breadth-First Search) for solvability check |
| Storage | LocalStorage for best score persistence |
| Rendering | DOM-based with CSS transitions |
| Touch | Full touch support with drag gestures |

### Tech Stack

- **HTML5** - Semantic markup with SEO optimization
- **CSS3** - Responsive design with CSS Grid and Flexbox
- **Vanilla JavaScript** - No frameworks or dependencies
- **Canvas API** - For generating shareable score cards

### Project Structure

```
rush-hour/
├── index.html      # Main game page
├── game.js         # Core game logic & puzzle generation
├── share.js        # Social sharing & score card generation
├── images/         # Car sprites and assets
│   ├── car-*.png   # Car images (various colors & orientations)
│   ├── favicon.png
│   └── rush-hour.png
└── README.md
```

### Algorithm Overview

The puzzle generation uses a **reverse-solve** approach:

1. Start with the player car at the exit (solved state)
2. Add vertical blocking cars across the exit row
3. Add random cars to fill the grid
4. Shuffle by making random valid moves
5. Verify solvability using BFS
6. Repeat if puzzle is invalid

This ensures every generated puzzle has a valid solution.

---

## Türkçe

### Oyun Hakkında

Rush Hour, engelleyen araçları kaydırarak beyaz aracın çıkışa ulaşmasını sağlamanız gereken beyin yakan bir bulmaca oyunudur. Oyun, her zaman çözülebilir olan prosedürel olarak üretilmiş bulmacalar sunar.

### Özellikler

- **3 Zorluk Seviyesi**: Kolay, Orta ve Zor
- **Prosedürel Bulmaca Üretimi**: Her bulmaca benzersiz ve çözülebilir garantili
- **Dokunmatik & Fare Desteği**: Masaüstü ve mobil cihazlarda çalışır
- **Skor Takibi**: En iyi skorlarınız yerel olarak kaydedilir
- **Sosyal Paylaşım**: Başarılarınızı Twitter, WhatsApp, LinkedIn ve Instagram'da paylaşın
- **İndirilebilir Skor Kartları**: Paylaşmak için güzel skor görselleri oluşturun

### Nasıl Oynanır

1. Bir zorluk seviyesi seçin
2. Araçları yatay veya dikey olarak sürükleyin (yönlerine bağlı olarak)
3. **Beyaz aracın** sağdaki yeşil çıkışa ulaşması için yolu açın
4. Bulmacayı mümkün olduğunca az hamlede çözmeye çalışın!

### Teknik Detaylar

| Özellik | Açıklama |
|---------|----------|
| Izgara Boyutu | 7x7 hücre |
| Algoritma | Ters-çözüm bulmaca üretimi |
| Doğrulama | Çözülebilirlik kontrolü için BFS (Genişlik Öncelikli Arama) |
| Depolama | En iyi skor kalıcılığı için LocalStorage |
| Render | CSS geçişleri ile DOM tabanlı |
| Dokunmatik | Sürükleme hareketleri ile tam dokunmatik destek |

### Teknoloji Yığını

- **HTML5** - SEO optimizasyonu ile semantik işaretleme
- **CSS3** - CSS Grid ve Flexbox ile responsive tasarım
- **Vanilla JavaScript** - Framework veya bağımlılık yok
- **Canvas API** - Paylaşılabilir skor kartları oluşturmak için

### Proje Yapısı

```
rush-hour/
├── index.html      # Ana oyun sayfası
├── game.js         # Temel oyun mantığı & bulmaca üretimi
├── share.js        # Sosyal paylaşım & skor kartı oluşturma
├── images/         # Araba görselleri ve varlıklar
│   ├── car-*.png   # Araba görselleri (çeşitli renk & yönler)
│   ├── favicon.png
│   └── rush-hour.png
└── README.md
```

### Algoritma Genel Bakış

Bulmaca üretimi **ters-çözüm** yaklaşımını kullanır:

1. Oyuncu aracı çıkışta başlar (çözülmüş durum)
2. Çıkış satırına dikey engelleyici araçlar eklenir
3. Izgarayı doldurmak için rastgele araçlar eklenir
4. Rastgele geçerli hamleler yapılarak karıştırılır
5. BFS kullanılarak çözülebilirlik doğrulanır
6. Bulmaca geçersizse tekrarlanır

Bu, üretilen her bulmacanın geçerli bir çözüme sahip olmasını garanti eder.

---

## License

This project is open source. Feel free to use, modify, and distribute.

## Credits

Developed by **Pixcodream**

---

*Enjoy the game!* 🚗🧩
