/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./frontend/**/*.{html,js}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#f0f9ff',
                    100: '#e0f2fe',
                    200: '#bae6fd',
                    300: '#7dd3fc',
                    400: '#38bdf8',
                    500: '#0ea5e9',
                    600: '#0284c7',
                    700: '#0369a1',
                    800: '#075985',
                    900: '#0c4a6e',
                },
                success: {
                    500: '#10b981',
                    600: '#059669',
                },
                danger: {
                    500: '#ef4444',
                    600: '#dc2626',
                },
                warning: {
                    500: '#f59e0b',
                    600: '#d97706',
                }
            },
            fontFamily: {
                'thai': ['Sarabun', 'sans-serif'],
            },
            backgroundImage: {
                'gradient-primary': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                'gradient-success': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                'gradient-danger': 'linear-gradient(135deg, #f43f5e 0%, #dc2626 100%)',
            }
        },
    },
    plugins: [],
}
