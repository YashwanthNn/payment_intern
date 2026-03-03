/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'invoice-bg': '#F8F9FB',
                'invoice-primary': '#1A1D1F',
                'invoice-secondary': '#6F767E',
                'invoice-accent': '#2752E7',
                'invoice-border': '#EFEFEF',
                'status-paid-bg': '#EBFBF3',
                'status-paid-text': '#2ECC71',
                'status-draft-bg': '#FFFAEB',
                'status-draft-text': '#F39C12',
            }
        },
    },
    plugins: [],
}
