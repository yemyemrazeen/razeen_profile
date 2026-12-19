/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        "cream": {
                "DEFAULT": "#FFF9F2",
                "50": "#FFFDF9",
                "100": "#FFF9F2",
                "200": "#FBF1E4"
        },
        "lavender": {
                "50": "#F7F4FF",
                "100": "#EFE9FF",
                "200": "#DED3FF",
                "300": "#C8B7FB",
                "400": "#A88FF0",
                "500": "#8C6FE0"
        },
        "pink": {
                "50": "#FFF5F9",
                "100": "#FFE8F1",
                "200": "#FFD4E5",
                "300": "#F9B5D0"
        },
        "peach": {
                "50": "#FFF8F3",
                "100": "#FFEEE3",
                "200": "#FFDCC8",
                "300": "#F9C1A0"
        },
        "mint": {
                "50": "#F3FCF8",
                "100": "#E2F7EE",
                "200": "#C8EFDD",
                "300": "#9FE0C4"
        },
        "sky": {
                "50": "#F4F9FF",
                "100": "#E5F1FF",
                "200": "#CCE4FF",
                "300": "#A6CFF8"
        },
        "aqua": {
                "50": "#F1FBFB",
                "100": "#DFF6F7",
                "200": "#C1ECEE",
                "300": "#93DCE1"
        },
        "ink": {
                "DEFAULT": "#272340",
                "soft": "#4F4A6A",
                "mute": "#6A6585"
        },
        "fresh": {
                "100": "#E3F8E6",
                "300": "#8EDB9C",
                "500": "#2FA84F"
        },
        "brand": {
                "navy": "#1E5A8C",
                "green": "#1B7A48",
                "violet": "#6347C9",
                "rose": "#B83A72",
                "teal": "#0F6E73"
        }
},
      fontFamily: {
        "display": ["Josefin Sans", "system-ui", "sans-serif"],
        "sans": ["Josefin Sans", "system-ui", "sans-serif"]
},
      maxWidth: { site: '80rem' },
    },
  },
  plugins: [],
};
