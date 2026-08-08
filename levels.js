// Level data: 0=air, 1=ground, 2=gift, 3=cake, 4=portal, 5=floating platform
// Each level has a tile map, player start, and theme colors

const TILE = 40;
const LEVELS = [
    {
        name: "Gift Garden 🌸",
        bg1: "#1a0533", bg2: "#2d1b69",
        platformColor: "#7c3aed", platformTop: "#a78bfa",
        map: [
            "                              ",
            "                              ",
            "                              ",
            "        2                     ",
            "      11111      3            ",
            "                1111     2    ",
            "   2                   1111   ",
            "  111       2                 ",
            "          11111    5555       4",
            "                         11111",
            " 3     5555                   ",
            "111                 2   3     ",
            "        2      555  111111    ",
            "       111                    ",
            "1111111111111111111111111111111",
        ],
        playerStart: [1, 12],
    },
    {
        name: "Candy Clouds ☁️",
        bg1: "#0c1445", bg2: "#1e3a7b",
        platformColor: "#0891b2", platformTop: "#67e8f9",
        map: [
            "                              ",
            "   2              3           ",
            "  1111       555555           ",
            "                        2    ",
            "        3              1111   ",
            "       111                    ",
            "                   2          ",
            "  2           5555555    3    ",
            " 1111                   111  4",
            "                         11111",
            "         2    3               ",
            "        111  111    555       ",
            "   3                     2    ",
            "  111    5555          1111   ",
            "1111111111111111111111111111111",
        ],
        playerStart: [1, 12],
    },
    {
        name: "Birthday Bash 🎉",
        bg1: "#1a0a2e", bg2: "#4a1942",
        platformColor: "#db2777", platformTop: "#f472b6",
        map: [
            "                              ",
            "                         3    ",
            "    2    3           555555   ",
            "   111  111                   ",
            "                  2           ",
            "           555  1111     2    ",
            "                        111   ",
            "  3                           ",
            " 111     2   3        555    4",
            "        111 111         11111 ",
            "   2                          ",
            "  1111       555    2    3    ",
            "                  111  111    ",
            "     3    2                   ",
            "1111111111111111111111111111111",
        ],
        playerStart: [1, 12],
    },
];

// Parse maps into tile arrays
LEVELS.forEach(level => {
    const rows = level.map.length;
    const cols = level.map[0].length;
    level.tiles = [];
    level.collectibles = [];
    level.portal = null;
    level.rows = rows;
    level.cols = cols;

    for (let r = 0; r < rows; r++) {
        level.tiles[r] = [];
        for (let c = 0; c < cols; c++) {
            const ch = level.map[r][c] || ' ';
            if (ch === '1' || ch === '5') {
                level.tiles[r][c] = ch === '5' ? 5 : 1;
            } else {
                level.tiles[r][c] = 0;
                if (ch === '2') level.collectibles.push({ type: 'gift', x: c * TILE, y: r * TILE, collected: false });
                if (ch === '3') level.collectibles.push({ type: 'cake', x: c * TILE, y: r * TILE, collected: false });
                if (ch === '4') level.portal = { x: c * TILE, y: r * TILE };
            }
        }
    }
});
